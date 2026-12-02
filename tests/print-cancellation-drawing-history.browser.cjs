// Run against npm run build output.
const assert = require('node:assert/strict')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')

async function run() {
  const { preview } = await import('vite')
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  const base = 'http://127.0.0.1:' + server.httpServer.address().port
  let browser
  try {
    browser = await chromium.launch({ channel: 'chrome' })
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    await context.addCookies([{ name: 'token', value: 'test', url: base }])
    const page = await context.newPage()
    page.setDefaultTimeout(5000)
    const version = (id, productCategory) => ({
      id, version: 'V' + id, fileId: String(id), productCategory, templateFileUrl: base + '/archive/' + id + '.pdf',
    })
    const drawings = {
      11: [version(103, null), version(102, ''), version(101, '  ')],
      12: [version(205, '17.1'), version(204, '17.old'), version(203, null), version(202, ''), version(201, '17.old')],
    }
    const packages = [11, 12].map(id => ({ id, orderId: 7, packageCode: 'PK-' + id,
      productionType: 1, printCancellationHistory: true, files: [], latestDrawings: [drawings[id][0]] }))
    const order = { id: 7, orderType: 1, orderCode: 'D-7', needsPhysicalDelivery: 0, status: 2020,
      items: [], printCancellationHistoryTypes: [1], submitCheck: {} }
    const docCalls = []
    let waitForOldResponse
    await page.route('**/yi/**', async route => {
      const url = new URL(route.request().url())
      const path = url.pathname.slice(3)
      let data = []
      if (path === '/system/auth/info') data = { user: { id: 1, orgId: 1, roleCode: 'designer-manager' },
        permissions: ['design:View', 'design:DocumentPreview'], menus: [{ path: '/design', resourceType: 2,
          resourceName: 'design', resourceCode: 'design', component: 'business/design', visible: 1, status: 1 }] }
      if (path.endsWith('/column-config')) data = { columns: [{ field: 'action', label: '操作', visible: true, width: 160, sort: 1 }] }
      if (path === '/system/dict/data/17') data = [
        { dictName: '模型', dictCode: '17.1', sort: 1, status: 1 },
        { dictName: '导板', dictCode: '17.2', sort: 2, status: 1 },
      ]
      if (path === '/design/workorder/list') data = { records: [order], total: 1 }
      if (path === '/design/packages') data = packages
      const doc = path.match(/^\/design\/workorder\/7\/package\/(11|12)\/(.+)$/)
      if (doc) {
        docCalls.push([route.request().method(), doc[2]])
        if (doc[2] === 'drawing/versions') {
          const category = url.searchParams.get('productCategory')
          data = category ? drawings[doc[1]].filter(item => item.productCategory === category) : drawings[doc[1]]
          if (doc[1] === '11' && waitForOldResponse) await waitForOldResponse
        }
      }
      await route.fulfill({ json: { code: 200, data } })
    })
    await page.goto(base + '/#/design')
    await page.getByRole('button', { name: '工单操作' }).click()
    await page.getByRole('menuitem', { name: '查看生产信息', exact: true }).hover()
    await page.getByRole('menuitem', { name: '医疗器械', exact: true }).hover()
    await page.getByRole('menuitem', { name: '指令单和图纸', exact: true }).click()
    const tab = page.getByRole('tab', { name: /图纸/ })
    const buttons = page.locator('.draw-category-btn')
    const current = page.locator('.ddpd-version-card--draw .ddpd-version-card__badge-version')
    async function checkCategory(label, versions) {
      await page.getByRole('button', { name: label, exact: true }).click()
      await current.getByText(versions[0], { exact: true }).waitFor()
      await page.locator('.ddpd-history__toggle').click()
      assert.deepEqual(await page.locator('.ddpd-history-item__ver-text:visible').allTextContents(), versions)
      await page.locator('.ddpd-history__toggle').click()
    }
    await tab.click()
    await checkCategory('未分类', ['V103', 'V102', 'V101'])
    assert.deepEqual(await buttons.allTextContents().then(items => items.map(item => item.trim())), ['未分类'])
    await page.getByText('PK-12', { exact: true }).click()
    await tab.click()
    await checkCategory('模型', ['V205'])
    await checkCategory('17.old', ['V204', 'V201'])
    await checkCategory('未分类', ['V203', 'V202'])
    assert.equal(await page.getByRole('button', { name: '导板', exact: true }).count(), 0)
    const popup = page.waitForEvent('popup')
    await page.locator('.ddpd-version-card--draw').getByRole('button', { name: /预览/ }).click()
    assert.equal((await popup).url(), base + '/archive/203.pdf')
    let releaseOld
    waitForOldResponse = new Promise(resolve => { releaseOld = resolve })
    await page.getByText('PK-11', { exact: true }).click()
    const oldRequest = page.waitForRequest(req => req.url().includes('/11/drawing/versions'))
    await tab.click()
    await oldRequest
    await page.getByText('PK-12', { exact: true }).click()
    await tab.click()
    await checkCategory('17.old', ['V204', 'V201'])
    const oldResponse = page.waitForResponse(res => res.url().includes('/11/drawing/versions'))
    releaseOld()
    await (await oldResponse).finished()
    await page.evaluate(() => new Promise(requestAnimationFrame))
    assert.equal(await current.textContent(), 'V204')
    assert.equal(await page.getByText('上传修订版', { exact: true }).count(), 0)
    assert.ok(docCalls.every(([method, path]) => method === 'GET' && ['instruction/versions', 'drawing/versions'].includes(path)))
    console.log('PASS 医疗历史图纸的空分类、混合分类、停用分类、预览及切包响应隔离')
  } finally {
    await browser?.close()
    await server.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
