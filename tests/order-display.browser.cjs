const assert = require('node:assert/strict')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')

// Compare every QR pixel outside the existing central JOYE watermark to a QR for the expected URL.
async function assertQrTarget(page, png, id, designRemark = false) {
  const kv = Buffer.from(JSON.stringify({ paths: '/api/imaging/v1/stl-list' })).toString('base64')
  const url = 'http://view.yigongbao.com.cn:8080/#/aiView?kv=' + kv + '&orderId=' + id + (designRemark ? '&remark=' : '')
  const qr = await require('qrcode').toDataURL(url, { width: 240, margin: 3, errorCorrectionLevel: 'H' })
  const matches = await page.evaluate(async ([output, expected]) => {
    async function pixels(src) {
      const img = new Image()
      img.src = src
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      return ctx.getImageData(0, 0, img.width, img.height)
    }
    const [composed, reference] = await Promise.all([pixels(output), pixels(expected)])
    const size = reference.width
    const left = (composed.width - size) / 2
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (Math.abs(x - size / 2) <= 45 && Math.abs(y - size / 2) <= 19) continue
        if (composed.data[4 * ((y + 12) * composed.width + left + x)] !== reference.data[4 * (y * size + x)]) return false
      }
    }
    return true
  }, [png, qr])
  assert.ok(matches, 'QR image must encode the selected model path and original orderId')
}

async function run() {
  const { preview } = await import('vite')
  const attachmentRequests = []
  const server = await preview({
    preview: { host: '127.0.0.1', port: 0 },
    plugins: [{
      name: 'draft-attachments',
      configurePreviewServer(server) {
        server.middlewares.use((req, res, next) => {
          if (!req.url?.startsWith('/draft-files/') && req.url !== '/signed-draft') return next()
          attachmentRequests.push(req.url)
          res.writeHead(200, { 'content-type': 'application/octet-stream' }).end('draft bytes')
        })
      },
    }],
  })
  const base = 'http://127.0.0.1:' + server.httpServer.address().port
  let browser
  try {
    browser = await chromium.launch({ channel: 'chrome' })
    const context = await browser.newContext({ viewport: { width: 1500, height: 940 }, permissions: ['clipboard-read', 'clipboard-write'] })
    await context.addCookies([{ name: 'token', value: 'synthetic', url: base }])
    await context.addInitScript(() => {
      const draw = CanvasRenderingContext2D.prototype.fillText
      const encode = HTMLCanvasElement.prototype.toDataURL
      window.qrCaptions = {}
      window.qrDraws = 0
      CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
        ;(this.canvas.captions ||= []).push(text)
        return draw.call(this, text, ...args)
      }
      HTMLCanvasElement.prototype.toDataURL = function (...args) {
        const png = encode.apply(this, args)
        if (this.captions) { window.qrCaptions[png] = this.captions; window.qrDraws++ }
        return png
      }
    })
    const page = await context.newPage()
    page.setDefaultTimeout(5500)
    const rows = [11, 22].map(id => ({ id, orderId: id, recordId: id, orderCode: 'SHOW-' + id, orderNo: 'SHOW-' + id,
      patientName: '患者' + id, hospitalName: '医院' + id, needsPhysicalDelivery: 1, productionTypes: [1], orderType: 1,
      medicalPackageAllowed: true, status: 1030, items: [], products: [], packageList: [], packageCount: 1, version: 1, orgId: 1 }))
    const makeAttachment = (name, url) => ({
      fileId: name, fileName: name, fileUrl: base + '/draft-files/' + name, downloadUrl: url,
    })
    const attachments = {
      imageDataFiles: [makeAttachment('imaging.zip')],
      imageReportFiles: [makeAttachment('report.pdf')],
      approvalFiles: [makeAttachment('approval.pdf'), makeAttachment('signed.pdf', base + '/signed-draft')],
    }
    let reportOnly = false
    let failDrilldown = false
    let fullDetailRequests = 0
    let holdFirst = false
    let releaseFirst
    const uploads = []
    await page.route('**/yi/**', async route => {
      const req = route.request()
      const url = new URL(req.url())
      const path = url.pathname.slice(3)
      let data = []
      if (path === '/system/auth/info') data = {
        user: { id: 1, orgId: 1, roleCode: 'admin' },
        permissions: ['order:View', 'order:TabDraft', 'draft:View', 'order:ModifyApply', 'order:EncodeView', 'order:TabOrderList', 'order:TabCase', 'design:View', 'design:EncodeView', 'design:DocumentPreview', 'design:Upload', 'Quality'],
        menus: ['order','design','quality','manufacture','storage'].map(name => ({
          path: '/' + name, resourceType: 2, resourceName: name, resourceCode: name, component: 'business/' + name, visible: 1, status: 1 })),
      }
      if (path === '/system/auth/info' && reportOnly) {
        data.permissions = []
        data.menus = [{ path: '/statistics', component: 'statistical/index', resourceType: 2,
          resourceCode: 'Statistical', resourceName: '统计', visible: 1, status: 1 }]
      }
      const metric = { current: 1, previous: 0, delta: 1 }
      if (path.endsWith('/statistics/overview')) data = {
        currentStart: '2026-12-01 00:00:00', currentEnd: '2026-12-03 00:00:00',
        previousStart: '2026-11-01 00:00:00', previousEnd: '2026-11-03 00:00:00',
        orders: metric, hospitals: metric, doctors: metric, urgent: metric, urgentRate: metric,
      }
      if (path.endsWith('/statistics/sources')) data = { records: [{ key: 'H1', name: '统计医院',
        current: 1, previous: 0, delta: 1 }], total: 1 }
      if (path.endsWith('/statistics/trend')) data = { current: [], previous: [] }
      if (path.endsWith('/statistics/orders')) {
        if (failDrilldown) return route.fulfill({ json: { code: 410, message: '缺少展示号' } })
        data = { records: [{ id: '777', orderCode: 'SHOW-REPORT', orderTime: '2026-12-02 00:00:00' }], total: 1 }
      }
      if (path === '/order/777') fullDetailRequests++
      if (path.endsWith('/column-config')) data = { columns: [
        { field: 'publicOrderCode', label: '虚拟单号', sort: 1, visible: true },
        { field: path.includes('warehouse') ? 'orderNo' : 'orderCode', label: '订单编号', sort: 2, width: 220, fixed: 'left', visible: false },
        { field: 'action', label: '操作', sort: 3, width: 200, visible: true },
      ] }
      if (['/order/page','/design/workorder/list','/order/classic-case/list','/production/qc/list','/production/record/list','/production/warehouse/list'].includes(path)) data = { records: rows, total: 2 }
      if (path === '/order/modify/apply/list') {
        const { orderCode } = req.postDataJSON()
        const records = orderCode ? rows.filter(row => row.orderCode === orderCode) : rows
        data = { records, total: records.length }
      }
      if (/^\/order\/\d+$/.test(path)) data = rows.find(row => row.id === Number(path.split('/').at(-1)))
      if (path === '/order/11' || path === '/order/draft/11') data = { ...rows[0], ...attachments }
      if (path === '/order/draft/list') data = { records: [rows[0]], total: 1 }
      if (path.endsWith('/imaging/v1/config')) {
        const id = url.searchParams.get('orderId')
        if (id === '11' && holdFirst) await new Promise(r => { releaseFirst = r })
        data = { paths: { stlList: { params: { orderId: id }, path: '/api/imaging/v1/stl-list' } } }
      }
      if (path.endsWith('/qr-image')) {
        data = null
        if (req.method() === 'POST') {
          const payload = req.postDataBuffer()
          const start = payload.indexOf(Buffer.from([0x89,0x50,0x4e,0x47]))
          const end = payload.indexOf(Buffer.from('IEND'), start) + 8
          uploads.push({ id: Number(path.split('/')[3]), name: payload.subarray(0,start).toString().match(/filename="([^"]+)"/)[1],
            png: 'data:image/png;base64,' + payload.subarray(start,end).toString('base64') })
        }
      }
      await route.fulfill({ json: { code: 200, data } })
    })
    const navigate = async name => { await page.goto('about:blank'); await page.goto(base + '/#/' + name) }
    await navigate('order')
    const orderHeader = page.getByRole('columnheader', { name: '订单编号' })
    const renderedColumn = await orderHeader.evaluate(el => ({
      width: el.getBoundingClientRect().width,
      position: getComputedStyle(el).position,
    }))
    assert.deepEqual(renderedColumn, { width: 220, position: 'sticky' })
    await page.getByRole('button', { name: '修改申请列表', exact: true }).click()
    const modifySearch = page.getByPlaceholder('搜索订单编号模糊搜索')
    await modifySearch.fill('SHOW-22')
    await modifySearch.press('Enter')
    const applyCodes = page.locator('.apply-code')
    await page.waitForFunction(() => document.querySelectorAll('.apply-code').length === 1)
    assert.deepEqual(await applyCodes.allTextContents(), ['SHOW-22'])
    await Promise.all([
      page.waitForRequest(r => r.url().endsWith('/order/modify/apply/list') && !r.postDataJSON().orderCode),
      page.getByRole('button', { name: '重置', exact: true }).click(),
    ])
    await page.waitForFunction(() => document.querySelectorAll('.apply-code').length === 2)
    assert.equal(await modifySearch.inputValue(), '')
    assert.deepEqual(await applyCodes.allTextContents(), ['SHOW-11', 'SHOW-22'])
    await page.getByRole('button', { name: '订单列表', exact: true }).click()
    const attachmentButton = name => page.locator('.dwd-img-card').filter({ hasText: name }).getByRole('button').last()
    await page.locator('tr:visible').filter({ hasText: 'SHOW-11' }).getByRole('button').last().click()
    await page.getByRole('menuitem', { name: '查看详情' }).click()
    for (const name of ['imaging.zip', 'report.pdf', 'approval.pdf']) {
      await attachmentButton(name).click()
      await page.getByText('暂无下载地址', { exact: true }).first().waitFor()
    }
    assert.deepEqual(attachmentRequests, [], 'formal order must require a download URL')
    await page.getByRole('dialog').getByTitle('关闭', { exact: true }).click()
    await page.getByRole('button', { name: '我的草稿' }).click()
    await page.locator('.icon-chakan2:visible').click()
    for (const name of ['imaging.zip', 'report.pdf', 'approval.pdf', 'signed.pdf']) {
      const [download] = await Promise.all([page.waitForEvent('download'), attachmentButton(name).click()])
      assert.equal(download.suggestedFilename(), name)
      assert.equal(require('node:fs').readFileSync(await download.path(), 'utf8'), 'draft bytes')
    }
    assert.deepEqual(attachmentRequests, ['/draft-files/imaging.zip', '/draft-files/report.pdf', '/draft-files/approval.pdf', '/signed-draft'])
    await navigate('quality')
    const orderInput = page.getByPlaceholder('订单号', { exact: true })
    const cardInput = page.getByPlaceholder('流转卡编号', { exact: true })
    const qcRequest = (field, action) => Promise.all([page.waitForRequest(r => r.url().endsWith('/production/qc/list') && field(r.postDataJSON())), action()])
    await qcRequest(q => q.keyword === 'SHOW-11', () => orderInput.fill('SHOW-11'))
    await qcRequest(q => q.keyword === 'SHOW-11' && q.recordNo === 'FC-1', () => cardInput.fill('FC-1'))
    await qcRequest(q => !q.keyword && q.recordNo === 'FC-1', () => orderInput.fill(''))
    await qcRequest(q => !q.keyword && !q.recordNo, () => page.getByRole('button', { name: '重置', exact: true }).click())
    assert.equal(await cardInput.inputValue(), '')
    for (const module of ['manufacture','storage']) {
      await navigate(module)
      const input = page.locator('.filter-input input').first()
      const check = (value, action) => Promise.all([page.waitForRequest(r => {
        const url = new URL(r.url())
        return url.pathname.endsWith('/statistics') && (url.searchParams.get('keyword') || '') === value && !url.searchParams.has('status')
      }), action()])
      await check('SHOW-11', () => input.fill('SHOW-11'))
      await check('', () => input.fill(''))
    }
    const menu = async id => {
      await page.locator('tr:visible').filter({ has: page.getByText('SHOW-' + id, { exact: true }) }).getByRole('button').last().click()
    }
    const item = name => page.getByRole('menuitem', { name, exact: true })
    const close = async () => {
      const dialog = page.getByRole('dialog').last()
      await dialog.getByTitle('关闭', { exact: true }).click()
      await dialog.waitFor({ state: 'hidden' })
    }
    const generate = async id => {
      await menu(id)
      await item('生成二维码').click()
      await item('生成二维码').waitFor({ state: 'hidden' })
    }
    const image = page.locator('.qrcode-wrapper img:visible')
    const checkImage = async (id, designRemark = false) => {
      await image.waitFor()
      const result = await image.evaluate(img => ({ src: img.src, text: window.qrCaptions[img.src] }))
      assert.deepEqual(result.text, ['JOYE', 'SHOW-' + id + '-患者' + id])
      await assertQrTarget(page, result.src, id, designRemark)
      return result.src
    }
    for (const module of ['order','classic','design']) {
      console.log('Checking QR', module)
      await navigate(module === 'classic' ? 'order' : module)
      if (module === 'classic') await page.getByText('经典案例', { exact: true }).first().click()
      await page.getByText('SHOW-11', { exact: true }).first().waitFor()
      assert.equal(await page.getByRole('columnheader', { name: '虚拟单号' }).count(), 0)
      if (module === 'order') {
        await menu(11); await item('查看详情').click()
        const detail = page.getByRole('dialog')
        await detail.getByTitle('复制订单号').click()
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'SHOW-11')
        assert.equal(await detail.getByText('虚拟单号', { exact: true }).count(), 0)
        await close()
      }
      if (module === 'design') {
        assert.deepEqual(await orderHeader.evaluate(el => ({
          width: el.getBoundingClientRect().width, position: getComputedStyle(el).position,
        })), { width: 220, position: 'sticky' })
        const urgent = page.locator('.el-select').filter({ hasText: '是否加急' }).first()
        const search = page.locator('.filter-input input').first()
        const query = (predicate, action) => Promise.all([page.waitForRequest(r =>
          r.url().endsWith('/design/workorder/list') && predicate(r.postDataJSON())), action()])
        await query(q => q.orderCode === 'SHOW-11', () => search.fill('SHOW-11'))
        await urgent.click()
        await query(q => q.isUrgent === 0, () => page.getByRole('option', { name: '否', exact: true }).click())
        await page.locator('.el-select').filter({ hasText: /^否$/ }).first().click()
        await query(q => q.isUrgent === 1, () => page.getByRole('option', { name: '是', exact: true }).click())
        await query(q => q.isUrgent == null && !q.orderCode, () => page.getByRole('button', { name: '重置', exact: true }).click())
        assert.equal(await search.inputValue(), '')
        await menu(11); await item('上传设计文件').click()
        const dialog = page.getByRole('dialog')
        const file = dialog.locator('input[type=file]').first()
        const select = name => file.setInputFiles({ name, mimeType: 'application/zip', buffer: Buffer.from('fixture') })
        for (const name of ['REAL-11-1.zip', 'SHOW-11-1234567890.zip', 'SHOW-11-2extra.zip', 'SHOW-11—1.zip']) {
          await select(name)
          await page.getByText('文件名格式不正确，需为订单编号-1至9位数字', { exact: true }).first().waitFor()
          assert.equal(await dialog.getByText(name, { exact: true }).count(), 0)
        }
        const [upload] = await Promise.all([page.waitForResponse('**/design/package/upload?*'), select('SHOW-11-001.zip')])
        assert.equal(new URL(upload.url()).searchParams.get('orderId'), '11')
        assert.match(upload.request().postDataBuffer().toString(), /filename="SHOW-11-001.zip"/)
        await close()
      }
      await generate(11); await checkImage(11, module === 'design'); await close()
      await generate(22); const expected = await checkImage(22, module === 'design'); await close()
      holdFirst = true
      await Promise.all([page.waitForRequest('**/imaging/v1/config?orderId=11'), generate(11)])
      await generate(22); await checkImage(22, module === 'design')
      releaseFirst()
      await page.waitForFunction(() => window.qrDraws === 4)
      assert.ok(await image.getAttribute('src') === expected, module + ' stale A replaced B')
      holdFirst = false
      if (process.env.QR_CHECK_DIR) require('node:fs').writeFileSync(require('node:path').join(process.env.QR_CHECK_DIR, module + '.png'),Buffer.from(expected.split(',')[1], 'base64'))
      await close()
    }
    const document = async id => {
      await menu(id)
      await item('填写生产信息').hover()
      await item('医疗器械').hover()
      await item('指令单和图纸').click()
    }
    for (const id of [11,22]) {
      await Promise.all([page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/qr-image')), document(id)])
      await close()
    }
    holdFirst = true
    await Promise.all([page.waitForRequest('**/imaging/v1/config?orderId=11'), document(11)])
    await Promise.all([page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/qr-image')), document(22)])
    await Promise.all([page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/qr-image')), Promise.resolve().then(() => releaseFirst())])
    assert.deepEqual(uploads.map(u => u.id), [11,22,22,11])
    for (const upload of uploads) {
      await assertQrTarget(page, upload.png, upload.id)
      assert.equal(upload.name, 'qr_SHOW-' + upload.id + '.png')
      assert.deepEqual(await page.evaluate(src => window.qrCaptions[src], upload.png), ['JOYE','SHOW-' + upload.id + '-患者' + upload.id])
      if (process.env.QR_CHECK_DIR) require('node:fs').writeFileSync(require('node:path').join(process.env.QR_CHECK_DIR, 'upload-' + upload.id + '.png'),Buffer.from(upload.png.split(',')[1], 'base64'))
    }
    await close()
    const draws = await page.evaluate(() => window.qrDraws)
    await Promise.all([page.waitForRequest('**/imaging/v1/config?orderId=11'), generate(11)])
    await Promise.all([page.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith('/qr-image')), document(22)])
    releaseFirst()
    await page.waitForFunction(n => window.qrDraws === n + 2, draws)
    assert.equal(await image.count(), 0, 'a stale manual preview must not cover the selected document')
    reportOnly = true
    await page.evaluate(() => { localStorage.clear(); sessionStorage.clear() })
    await navigate('statistics')
    const count = page.locator('tr').filter({ hasText: '统计医院' }).getByRole('button', { name: '1', exact: true })
    await count.click()
    const visibleCode = page.getByText('SHOW-REPORT', { exact: true })
    await visibleCode.waitFor()
    assert.equal(await visibleCode.evaluate(el => el.closest('button,a')), null)
    await visibleCode.click()
    assert.equal(fullDetailRequests, 0)
    await page.keyboard.press('Escape')
    await visibleCode.waitFor({ state: 'hidden' })
    failDrilldown = true
    await count.click()
    await page.getByRole('button', { name: '明细请检查查询条件，重试' }).waitFor()
    assert.equal(await page.getByText('777', { exact: true }).count(), 0)
    console.log('PASS PC filters, merged columns, copy, three share dialogs and document QR upload ownership')
  } finally {
    await browser?.close()
    await server.close()
  }
}
run().catch(err => { console.error(err); process.exitCode = 1 })
