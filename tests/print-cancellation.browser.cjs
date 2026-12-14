// Run against npm run build output, with PLAYWRIGHT_MODULE set if Playwright is installed externally.
const assert = require('node:assert/strict')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')

const first = { id: '9223372036854775700', recordNo: 'FC-001', packageId: '9223372036854775500' }
const second = { ...first, id: '9223372036854775701', recordNo: 'FC-002' }
const summary = cards => ({ cards, pieceCount: cards.length * 2, processCount: cards.length * 3 })

async function run() {
  const { preview } = await import('vite')
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  const base = 'http://127.0.0.1:' + server.httpServer.address().port
  let browser
  try {
    browser = await chromium.launch({ channel: 'chrome' })
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    await ctx.addCookies([{ name: 'token', value: 'test', url: base }])
    const page = await ctx.newPage()
    page.setDefaultTimeout(8000)
    let role = 'designer'
    let orderType = 1
    const submitted = []
    const order = () => ({ id: 7, orderType, phase: 20, status: 2030, orderCode: 'TEST-7', needsPhysicalDelivery: 1,
      version: 4, hospitalId: 1, patientName: '测试患者', items: [{ id: 1, projectName: '项目' }] })
    let historicalType = 1
    let legacyStatus = 0
    let drawingAvailable = true
    const historyCalls = []
    const doc = { documentId: 32, revision: 3, fileName: '历史加工申请单.xlsx', previewUrl: base + '/files/application.xlsx' }
    const pkg = () => ({ id: 11, orderId: 7, packageCode: 'P-11', fileName: '历史包.zip', files: [], editable: true,
      productionType: historicalType, printCancellationHistory: true, processingApplication: historicalType === 2 && !legacyStatus ? doc : null })
    const design = () => ({ id: 7, orderType: historicalType, orderCode: 'DESIGN-7', needsPhysicalDelivery: 0, status: legacyStatus || 2020,
      patientName: '测试患者', items: [], printCancellationHistoryTypes: [historicalType], submitCheck: {} })
    let detail, mismatch = false, paused = false, downloadAllowed = false, downloads = 0
    const approvals = [], fileRequests = []
    const modules = ['order', 'manufacture', 'design']
    const record = { id: 41, orderId: 7, recordNo: 'FC-001', status: 2030, patientName: '测试患者',
      dataPackageFile: { fileName: '数据包.zip', fileUrl: base + '/cached.zip' }, products: [] }
    await page.route('**/*.zip', async route => {
      fileRequests.push(new URL(route.request().url()).pathname)
      await route.fulfill({ body: 'synthetic zip fixture' })
    })
    await page.route('**/yi/**', async route => {
      const req = route.request()
      const path = new URL(req.url()).pathname.slice(3)
      let data = []
      if (path === '/system/auth/info') data = {
        user: { id: 1, orgId: 1, roleCode: role, realName: '测试审批人' },
        permissions: ['order:View', 'order:TabOrderList', 'order:ModifyApply', 'order:Modify', 'manufacture:View', 'design:View',
          'design:DocumentPreview', 'design:PrintInfo', 'design:ProcessingApplicationEdit', 'design:ProcessingApplicationView'],
        menus: modules.map(name => ({ path: '/' + name, resourceType: 2, resourceName: name,
          resourceCode: name, component: 'business/' + name, visible: 1, status: 1 })),
      }
      if (path.endsWith('/column-config')) data = { columns: [{ field: 'action', label: '操作', visible: true, width: 160, sort: 1 }] }
      if (['/order/modify/apply/list', '/production/record/list', '/production/product/list'].includes(path)) {
        data = { records: [detail || record], total: 1 }
      }
      if (path === '/order/page') data = { records: [order()], total: 1 }
      if (path === '/order/7') data = { ...order(), packageList: [pkg()] }
      if (path === '/order/modify/7/can-apply') data = true
      if (path === '/order/modify/7/apply') submitted.push(req.postDataJSON())
      if (path === '/design/workorder/list') data = { records: [design()], total: 1 }
      if (path === '/design/workorder/7') data = { ...design(), packageList: [pkg()] }
      if (path === '/design/packages') data = [pkg()]
      if (path.startsWith('/design/workorder/7/package/11/')) {
        historyCalls.push([req.method(), path])
        if (path.endsWith('/processing-application')) data = { id: 31, packageId: 11, revision: 3, status: 'DRAFT',
          editable: true, headerNeedsConfirmation: true, header: {}, items: [], files: [], materialOptions: [], document: doc }
        if (legacyStatus && path.endsWith('/processing-application')) data = { packageId: 11, revision: 0, status: null,
          editable: false, header: null, items: [], files: [], historicalProducts: [{ id: '97', productName: '原始加工产品',
            specName: '标准规格', quantity: 3, modelNames: ['左侧模型.stl', '右侧模型.stl'] }] }
        if (path.endsWith('/documents')) data = [doc]
        if (drawingAvailable && path.endsWith('/drawing/versions')) data = [{ id: 10, version: 'V4', fileId: '4', templateFileUrl: base + '/files/drawing.xlsx' }]
        if (path.endsWith('/document/32/download')) return route.fulfill({ body: 'document fixture', contentType: 'application/octet-stream' })
      }
      if (path === '/order/modify/apply/8') data = detail
      if (path === '/order/modify/apply/8/audit') {
        approvals.push(req.postDataJSON())
        if (mismatch) {
          mismatch = false
          detail.currentPrintCancellation = summary([first, second])
          return route.fulfill({ json: { code: 409, message: '流转卡范围已变化，请刷新确认' } })
        }
      }
      if (path === '/production/record/41') data = { ...record, claimPausedByPrintCancellation: paused }
      if (path === '/production/record/41/download-package') {
        downloads++
        if (!downloadAllowed) return route.fulfill({ json: { code: 409, message: '取消打印待审，暂停认领 FC-001' } })
        data = base + '/fresh.zip'
      }
      await route.fulfill({ json: { code: 200, data } })
    })
    async function openAudit(cards, orderType, original = [], blockingReason) {
      detail = { applyId: 8, orderId: 7, orderType, orderCode: 'TEST-7', status: 1, statusDesc: '待审核',
        applyUserName: '测试申请人', applyTime: '2026-12-14 16:30:52', expireTime: '2026-12-14 16:40:52',
        diff: { printCancellation: { submitted: summary(original) },
          infoFields: [{ fieldLabel: '是否需要实体交付', oldDisplay: '是', newDisplay: '否' }],
          items: { added: [], deleted: [], modified: [] } },
        currentPrintCancellation: { ...summary(cards), blockingReason } }
      await page.goto('about:blank')
      await page.goto(base + '/#/order?tab=modifyApply&detailId=8')
      await page.getByText('当前待审批', { exact: true }).waitFor()
    }
    const approve = async () => {
      await page.getByText('审核通过', { exact: true }).click()
      await page.getByRole('button', { name: '确认通过' }).click()
    }
    for (const type of [1, 2]) {
      orderType = type
      await page.goto('about:blank')
      await page.goto(base + '/#/order')
      await page.locator('.el-table__body tr').first().getByRole('button').last().click()
      await page.getByText('修改订单', { exact: true }).click()
      const form = page.locator('.el-dialog:visible')
      await form.locator('.el-form-item').filter({ hasText: '是否需要实体交付' }).locator('.el-select__wrapper').click()
      await page.getByRole('option', { name: '否（仅设计服务）', exact: true }).click()
      await form.getByText(/审核期间暂停首次认领/).waitFor()
      await form.getByRole('button', { name: '确认修改' }).click()
      await page.locator('.el-message-box:visible').getByRole('button', { name: '确认', exact: true }).click()
      await form.waitFor({ state: 'hidden' })
      assert.equal(submitted.at(-1).orderType, type)
      assert.equal(submitted.at(-1).needsPhysicalDelivery, 0)
    }
    role = 'designer-manager'
    await openAudit([first, second], 1, [second, first])
    const impact = page.getByRole('region', { name: '取消本地打印' })
    assert.equal(await impact.getByRole('row').count(), 3)
    assert.equal(await impact.getByText('FC-001', { exact: true }).count(), 1, '相同流转卡只列一次')
    assert.equal(await impact.getByText('FC-002', { exact: true }).count(), 1)
    await openAudit([second], 2, [first], '流转卡已认领，无法取消')
    await impact.getByText('卡号有变化', { exact: true }).waitFor()
    assert.equal(await impact.getByRole('alert').innerText(), '流转卡已认领，无法取消')
    assert.equal(await page.getByText('审核通过', { exact: true }).count(), 0)
    for (const [type, cards] of [[1, []], [2, [first]]]) {
      await openAudit(cards, type)
      mismatch = !!cards.length
      await approve()
      if (cards.length) {
        await page.getByText(/FC-002/).waitFor()
        assert.deepEqual(approvals.at(-1).confirmedRecordIds, [first.id])
        await approve()
      }
      await page.locator('.modify-apply-detail-dialog:visible').waitFor({ state: 'hidden' })
      assert.equal(approvals.at(-1).result, 1)
      assert.deepEqual(approvals.at(-1).confirmedRecordIds, cards.length ? [first.id, second.id] : [])
    }
    await openAudit([], 2)
    await page.locator('.modify-apply-detail-dialog textarea').fill('退回重核')
    await page.getByText('审核驳回', { exact: true }).click()
    await page.getByRole('button', { name: '确认驳回' }).click()
    await page.locator('.modify-apply-detail-dialog:visible').waitFor({ state: 'hidden' })
    assert.deepEqual(approvals.at(-1), { result: 2, remark: '退回重核' })
    await page.goto('about:blank')
    await page.goto(base + '/#/order?detailId=7')
    await page.getByText('取消打印前资料 · 只读').waitFor()
    const openRecord = async () => {
      await page.goto('about:blank')
      await page.goto(base + '/#/manufacture?detailId=41&action=preview')
      await page.getByText('数据包.zip', { exact: true }).waitFor()
      return page.locator('.dwd-file-card').filter({ hasText: '数据包.zip' }).getByRole('button', { name: '下载' })
    }
    let button = await openRecord()
    await button.click()
    await page.getByText('取消打印待审，暂停认领 FC-001', { exact: true }).waitFor()
    assert.equal(downloads, 1)
    assert.deepEqual(fileRequests, [])
    paused = true
    button = await openRecord()
    assert.ok(await button.isDisabled())
    paused = false
    downloadAllowed = true
    button = await openRecord()
    const downloaded = page.waitForEvent('download')
    await button.click()
    await downloaded
    assert.deepEqual(fileRequests, ['/fresh.zip'])
    for (const [type, hasDrawing, status] of [[1, true, 0], [1, false, 0], [2, false, 0], [2, false, 2030], [2, false, 8010]]) {
      legacyStatus = status
      historicalType = type
      drawingAvailable = hasDrawing
      await page.goto('about:blank')
      await page.goto(base + '/#/design?detailId=7')
      await page.getByText('取消打印前资料 · 只读').waitFor()
      const workOrder = page.locator('.el-dialog:visible')
      if (type === 2 && !legacyStatus) await workOrder.getByRole('button', { name: '预览', exact: true }).waitFor()
      await workOrder.getByTitle('关闭', { exact: true }).click()
      await page.getByRole('button', { name: '工单操作' }).click()
      await page.getByRole('menuitem', { name: '查看生产信息', exact: true }).hover()
      await page.getByRole('menuitem', { name: type === 1 ? '医疗器械' : '非医疗器械', exact: true }).hover()
      await page.getByRole('menuitem', { name: type === 1 ? '指令单和图纸' : '历史加工资料', exact: true }).click()
      if (type === 1) {
        await page.getByText('无历史文件', { exact: true }).waitFor()
        await page.getByRole('tab', { name: /图纸/ }).click()
        if (hasDrawing) await page.getByText('V4', { exact: false }).first().waitFor()
        else await page.locator('.ddpd-drawing-empty').getByText('无历史文件').waitFor()
        assert.equal(await page.getByText('上传修订版', { exact: true }).count(), 0)
      } else if (legacyStatus) {
        const table = page.getByRole('table', { name: '历史产品明细' })
        const row = table.getByRole('row').filter({ hasText: '原始加工产品' })
        await row.getByText('标准规格', { exact: true }).waitFor()
        assert.deepEqual(await row.getByRole('listitem').allTextContents(), ['左侧模型.stl', '右侧模型.stl'])
        assert.equal(await row.getByText('3', { exact: true }).count(), 1)
        assert.equal(await page.getByRole('tab', { name: /加工申请单文件/ }).count(), 0)
        assert.equal(await page.getByRole('button', { name: '保存申请单' }).count(), 0)
      } else {
        await page.getByRole('tab', { name: /加工申请单文件/ }).click()
        const file = page.locator('section.application-files')
        await file.getByText('历史加工申请单.xlsx', { exact: true }).first().waitFor()
        assert.equal(await file.getByText('上传修订版', { exact: true }).count(), 0)
        const download = page.waitForEvent('download')
        await file.getByRole('button', { name: /下载/ }).first().click()
        await download
      }
    }
    assert.ok(historyCalls.some(([, path]) => path.endsWith('/drawing/versions')))
    assert.ok(historyCalls.some(([, path]) => path.endsWith('/document/32/download')))
    assert.ok(historyCalls.every(([method, path]) => method === 'GET' && !path.includes('/preview-url')))
    console.log('PASS PC 两类交付申请审批、卡范围刷新、驳回、旧抽屉暂停与下载地址')
  } finally {
    await browser?.close()
    await server.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
