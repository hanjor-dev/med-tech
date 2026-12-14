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
    const workbook = new (require('exceljs').Workbook)()
    workbook.addWorksheet('生产文档').addRow(['预览测试'])
    const workbookBytes = await workbook.xlsx.writeBuffer()
    const ticketUrl = key => base + '/files/public/order-display/' + key
    const previews = []
    await context.route('**/files/public/order-display/*', async route => {
      previews.push(new URL(route.request().url()).pathname.split('/').pop())
      if (route.request().url() === ticketUrl('pdf')) return route.fulfill({ contentType: 'application/pdf', body: '%PDF-1.4' })
      await route.fulfill({ contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', body: workbookBytes })
    })
    const confirmations = []
    const currentIds = { instruction: 401, drawing: 501 }
    let active = false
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
      if (path === '/design/workorder/list') data = { records: [order, { ...order, id: 8, orderCode: 'D-8', needsPhysicalDelivery: 1, printCancellationHistoryTypes: [], medicalPackageAllowed: true, productionTypes: [1], packageCount: 1 }], total: 2 }
      if (path === '/design/packages') data = active ? [{ id: 11, orderId: 8, productionType: 1, canEditDocuments: true, files: [], latestDrawings: [{ productCategory: '17.1' }] }] : packages
      const doc = path.match(/^\/design\/workorder\/(?:7|8)\/package\/(11|12)\/(.+)$/)
      if (doc) {
        docCalls.push([route.request().method(), doc[2]])
        if (active) {
          const [type, action, id] = doc[2].split('/')
          const currentId = currentIds[type]
          const current = { id: currentId, version: 'A/2', fileId: String(currentId), templateWorkbook: true, templateFileUrl: ticketUrl(String(currentId)) }
          if (action === 'preview-url') data = current
          if (action === 'versions') data = [{ id: currentId - 1, version: 'A/1', templateFileId: 'original',
            revisedFileId: String(currentId - 1), revisedWorkbook: true, revisedFileUrl: ticketUrl(String(currentId - 1)) },
            { id: currentId - 2, version: 'A/0', templateWorkbook: false, templateFileUrl: ticketUrl('pdf') }]
          if (action === 'confirm') confirmations.push([route.request().method(), type, id, url.searchParams.get('expectedFileId'), url.searchParams.get('productCategory')])
        } else if (doc[2] === 'drawing/versions') {
          const category = url.searchParams.get('productCategory')
          data = category ? drawings[doc[1]].filter(item => item.productCategory === category) : drawings[doc[1]]
          if (doc[1] === '11' && waitForOldResponse) await waitForOldResponse
        }
      }
      await route.fulfill({ json: { code: 200, data } })
    })
    await page.goto(base + '/#/design')
    await page.getByRole('button', { name: '工单操作' }).first().click()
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
    active = true
    await page.getByRole('dialog').getByTitle('关闭', { exact: true }).click()
    await page.getByRole('button', { name: '工单操作' }).last().click()
    await page.getByRole('menuitem', { name: '填写生产信息', exact: true }).hover()
    await page.getByRole('menuitem', { name: '医疗器械', exact: true }).hover()
    await page.getByRole('menuitem', { name: '指令单和图纸', exact: true }).click()
    const preview = page.getByRole('dialog').filter({ has: page.locator('.xlsx-preview') })
    for (const [type, label] of [['instruction', '指令单'], ['drawing', '图纸']]) {
      if (type === 'drawing') await tab.click()
      await page.locator('.ddpd-history__toggle').click()
      const pdfTab = page.waitForEvent('popup')
      await page.locator('.ddpd-history-item').filter({ hasText: 'A/0' }).getByTitle('预览').click()
      const pdf = await pdfTab
      assert.equal(pdf.url(), ticketUrl('pdf'))
      await pdf.close()
      await page.locator('.ddpd-history-item').filter({ hasText: 'A/1' }).getByTitle('预览').click()
      await preview.locator('.xlsx-preview__viewer').waitFor()
      assert.equal(await preview.getByRole('button', { name: '确认' + label }).count(), 0)
      await preview.getByTitle('关闭', { exact: true }).click()
      await preview.waitFor({ state: 'hidden' })
      await page.locator('.ddpd-version-card').getByRole('button', { name: /预览/ }).click()
      await preview.locator('.xlsx-preview__viewer').waitFor()
      await preview.getByRole('button', { name: '确认' + label }).click()
      await preview.waitFor({ state: 'hidden' })
      await page.locator('.ddpd-version-card').getByText('A/2', { exact: true }).waitFor()
    }
    assert.deepEqual(previews, ['pdf', '400', '401', 'pdf', '500', '501'])
    assert.deepEqual(confirmations, [['POST', 'instruction', '401', '401', null], ['POST', 'drawing', '501', '501', '17.1']])
    console.log('PASS 当前及历史指令单和图纸的票据预览与版本确认')
    console.log('PASS 医疗历史图纸的空分类、混合分类、停用分类、预览及切包响应隔离')
  } finally {
    await browser?.close()
    await server.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
