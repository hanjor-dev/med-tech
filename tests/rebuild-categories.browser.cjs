const assert = require('node:assert/strict')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')

async function run() {
  const { preview } = await import('vite')
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
  const base = 'http://127.0.0.1:' + server.httpServer.address().port
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const context = await browser.newContext({ viewport: { width: 1550, height: 1100 } })
    await context.addCookies([{ name: 'token', value: 'test', url: base }])
    await context.routeWebSocket('**/*', () => {})
    const page = await context.newPage()
    page.setDefaultTimeout(6000)
    const parts = [
      { id: 1, name: '左手', code: 'LEFT', allowedCategoryCodes: ['13.1', '13.2'] },
      { id: 2, name: '右手', code: 'RIGHT', allowedCategoryCodes: ['13.2'] },
      { id: 3, name: '头部', code: 'HEAD', allowedCategoryCodes: [] },
      { id: 4, name: '胸部', code: 'CHEST', allowedCategoryCodes: ['13.1'], status: 0 },
    ].map(part => ({ status: 1, ...part }))
    const categories = ['模型', '导板', '旧类型'].map((dictName, i) =>
      ({ dictCode: '13.' + (i + 1), dictName, sort: i, id: i + 1, status: i === 2 ? 0 : 1 }))
    const options = [
      { bodyPartId: 1, categoryCode: '13.1', categoryName: '模型' },
      { bodyPartId: 2, categoryCode: '13.2', categoryName: '导板' },
    ]
    const oldProject = { id: 43, name: '历史项目', bodyPartId: 1, categoryCode: '13.3', categoryName: '旧类型', status: 1 }
    const legacyOrder = { id: 7, orderCode: '旧单', phase: 10, status: 1030, orderType: 2,
      needsPhysicalDelivery: 1, items: [{ id: 70, bodyPartId: 1, bodyPartName: '左手', projectId: 43, projectName: '历史项目', categoryCode: '13.3' }] }
    const draft = { id: 8, orderType: 1, hospitalId: 2, patientName: '草稿患者', businessType: '11.1',
      needsPhysicalDelivery: 1, items: [] }
    const writes = []
    let categoryLoadFailed = true
    let projectLoadFailed = false
    const projectCreates = []
    let rightProjectRemoved = false
    let releaseLeft
    await page.route('**/yi/**', async route => {
      const req = route.request()
      const path = new URL(req.url()).pathname.slice(3)
      let data = []
      if (path === '/system/auth/info') data = {
        user: { id: 1, orgId: 1, roleCode: 'admin' },
        permissions: ['order:TabOrderList', 'order:View', 'order:Add', 'order:Modify', 'order:TabDraft', 'draft:Edit', 'project:Add', 'project:Edit'],
        menus: ['order', 'project'].map(name => ({ path: '/' + name, resourceType: 2,
          resourceName: name, resourceCode: name, component: (name === 'order' ? 'business/' : 'module/') + name,
          visible: 1, status: 1 })),
      }
      if (path === '/system/dict/data/13') data = categories
      if (path === '/basic/body-part/list') data = parts
      if (path === '/basic/body-part/order-categories' && categoryLoadFailed) {
        categoryLoadFailed = false
        return route.fulfill({ json: { code: 500, message: '类型加载失败' } })
      }
      if (path === '/basic/rebuild-project' && req.method() === 'POST') {
        projectCreates.push(req.postDataJSON())
        if (req.postDataJSON().bodyPartId === 2) return route.fulfill({ json: { code: 409, message: '对侧类型已停用' } })
      }
      if (path === '/basic/body-part/order-categories') data = options.filter(option =>
        parts.find(part => part.id === option.bodyPartId)?.allowedCategoryCodes.includes(option.categoryCode))
      if (path === '/basic/rebuild-project/tree') data = [oldProject]
      if (req.method() === 'PUT') {
        const body = req.postDataJSON()
        writes.push({ path, body })
        if (path === '/basic/body-part/1' && body.allowedCategoryCodes) parts[0].allowedCategoryCodes = body.allowedCategoryCodes
      }
      if (path === '/basic/rebuild-project/by-body-part') {
        const { bodyPartId, categoryCode } = req.postDataJSON()
        if (projectLoadFailed) {
          projectLoadFailed = false
          return route.fulfill({ json: { code: 500, message: '项目加载失败' } })
        }
        if (+bodyPartId === 1) await new Promise(resolve => { releaseLeft = resolve })
        data = rightProjectRemoved && +bodyPartId === 2 ? [] : [{ name: +bodyPartId === 1 ? '左手模型' : '右手导板', id: 10 + Number(bodyPartId), bodyPartId, categoryCode, status: 1 }]
      }
      if (path === '/order/draft/list') data = { records: [draft], total: 1 }
      if (path === '/order/draft/8') data = draft
      if (path === '/system/config/key') data = { configValue: '0' }
      if (path === '/order/draft') {
        Object.assign(draft, req.postDataJSON())
        data = 8
      }
      if (path === '/order') data = 9
      if (path.endsWith('/column-config')) data = { columns: [{ field: 'action', label: '操作', visible: true, width: 160, sort: 1 }] }
      if (path === '/order/page') data = { records: [legacyOrder], total: 1 }
      if (path === '/order/7') data = legacyOrder
      await route.fulfill({ json: { code: 200, data } })
    })
    const visibleDialog = () => page.locator('.el-dialog:visible').last()
    const item = label => visibleDialog().locator('.el-form-item').filter({ has: page.getByText(label, { exact: true }) })
    const choices = () => page.locator('.el-select-dropdown:visible .el-select-dropdown__item')
    const assertChoices = async expected => {
      await choices().first().waitFor()
      assert.deepEqual(await choices().allTextContents(), expected)
    }
    const selectRegion = async name => {
      await page.locator('.body-part-picker-btn').click()
      await page.locator('.part-picker-dialog:visible img.part-svg[alt="' + name + '"]').dispatchEvent('click')
      await visibleDialog().getByRole('button', { name: '保存' }).click()
    }

    await page.goto(base + '/#/project')
    const leftRow = () => page.getByRole('row').filter({ hasText: 'LEFT' }).first()
    await page.getByRole('row').filter({ hasText: 'CHEST' }).getByRole('button').last().click()
    await page.getByRole('menuitem', { name: '新建重建项目' }).click()
    assert.ok(await item('项目分类').getByRole('combobox').isDisabled(), '停用部位不能新选分类')
    await visibleDialog().getByRole('button', { name: '取消' }).click()
    await leftRow().getByRole('button').last().click()
    await page.getByRole('menuitem', { name: '新建重建项目' }).click()
    const projectCategory = item('项目分类')
    await projectCategory.locator('.el-select').click()
    await assertChoices(['模型', '导板'])
    await page.getByRole('option', { name: '模型', exact: true }).click()
    assert.ok(await visibleDialog().getByRole('checkbox').isDisabled(), '镜像部位未启用所选类型')
    await projectCategory.locator('.el-select').click()
    await page.getByRole('option', { name: '导板', exact: true }).click()
    assert.ok(await visibleDialog().getByRole('checkbox').isEnabled())
    await visibleDialog().getByText('同时为「右手」创建相同项目').click()
    await item('项目名称').getByRole('textbox').fill('对侧同步测试')
    await visibleDialog().getByRole('button', { name: '确认' }).click()
    await page.getByText('主项目已创建，请在右手下核对镜像项目').waitFor()
    assert.deepEqual(projectCreates.map(p => p.bodyPartId), [1, 2])
    await leftRow().click()
    await page.getByRole('button', { name: '编辑', exact: true }).click()
    const allowed = item('可用重建类型')
    assert.equal(await allowed.count(), 1, '编辑部位时应可多选可用重建类型')
    assert.deepEqual(await allowed.locator('.el-tag__content').allTextContents(), ['模型', '导板'])
    while (await allowed.locator('.el-tag__close').count()) await allowed.locator('.el-tag__close').first().click()
    await Promise.all([
      page.waitForResponse(resp => resp.url().endsWith('/basic/rebuild-project/tree')),
      visibleDialog().getByRole('button', { name: '确认' }).click(),
    ])
    assert.deepEqual(writes[0].body.allowedCategoryCodes, [])
    await leftRow().getByRole('button').last().click()
    await page.getByRole('menuitem', { name: '新建重建项目' }).click()
    assert.ok(await item('项目分类').getByRole('combobox').isDisabled(), '空配置的部位不可选择全量字典')
    await visibleDialog().getByRole('button', { name: '取消' }).click()
    const legacyProjectRow = page.getByRole('row').filter({ hasText: '历史项目' })
    if (!(await legacyProjectRow.isVisible())) await leftRow().locator('.el-table__expand-icon').click()
    await legacyProjectRow.click()
    await page.getByRole('button', { name: '编辑', exact: true }).click()
    assert.match(await item('项目分类').innerText(), /旧类型/)
    await visibleDialog().getByRole('button', { name: '确认' }).click()
    await page.waitForFunction(() => !document.querySelector('.el-dialog__body')?.offsetHeight)
    assert.equal(writes.at(-1).body.categoryCode, undefined, '历史项目只修改其他字段时保留服务端当前分类')
    await leftRow().getByRole('button').last().click()
    await page.getByRole('menuitem', { name: '编辑部位' }).click()
    parts[0].allowedCategoryCodes = ['13.1']
    await item('备注').getByRole('textbox').fill('仅修改备注')
    await Promise.all([
      page.waitForResponse(resp => resp.url().endsWith('/basic/rebuild-project/tree')),
      visibleDialog().getByRole('button', { name: '确认' }).click(),
    ])
    assert.equal(writes.at(-1).body.allowedCategoryCodes, undefined)
    assert.deepEqual(parts[0].allowedCategoryCodes, ['13.1'])
    await leftRow().getByRole('button').last().click()
    await page.getByRole('menuitem', { name: '编辑部位' }).click()
    await allowed.locator('.el-tag__close').first().click()
    await allowed.locator('.el-select').click()
    await page.getByRole('option', { name: '导板', exact: true }).click()
    await page.getByRole('option', { name: '模型', exact: true }).click()
    await visibleDialog().getByText('可用重建类型', { exact: true }).click()
    await Promise.all([
      page.waitForResponse(resp => resp.url().endsWith('/basic/body-part/1')),
      visibleDialog().getByRole('button', { name: '确认' }).click(),
    ])
    assert.deepEqual(writes.at(-1).body.allowedCategoryCodes, ['13.2', '13.1'])

    await page.goto('about:blank')
    await page.goto(base + '/#/order')
    await page.getByRole('button', { name: '新建订单' }).click()
    const selects = page.locator('.rebuild-add-row .el-select')
    await visibleDialog().getByRole('button', { name: '重新加载类型' }).click()
    assert.ok(await selects.first().getByRole('combobox').isDisabled(), '选择部位前不可选择分类')
    await selectRegion('左手')
    await selects.first().click()
    await assertChoices(['模型'])
    const leftRequest = page.waitForRequest(req => req.url().endsWith('/basic/rebuild-project/by-body-part'))
    await choices().first().click()
    await leftRequest
    await selectRegion('右手')
    projectLoadFailed = true
    await selects.first().click()
    await assertChoices(['导板'])
    await choices().first().click()
    await page.getByText('项目加载失败', { exact: true }).waitFor()
    await page.waitForFunction(() => document.querySelectorAll('.rebuild-add-row input[role=combobox]')[1]?.disabled)
    await selects.first().click()
    await page.getByRole('option', { name: '导板', exact: true }).click()
    await selects.last().click()
    const rightProject = page.getByRole('option', { name: '右手导板', exact: true })
    await rightProject.waitFor()
    const delayedResponse = page.waitForResponse(resp => resp.url().endsWith('/basic/rebuild-project/by-body-part') &&
      resp.request().postDataJSON().bodyPartId === 1)
    releaseLeft()
    await delayedResponse
    await rightProject.click()
    assert.match(await page.locator('.rebuild-item-name').innerText(), /右手.*右手导板/)
    await selectRegion('头部')
    assert.ok(await selects.first().getByRole('combobox').isDisabled(), '无可下单项目的部位无可选类型')
    rightProjectRemoved = true
    await selectRegion('右手')
    await selects.first().click()
    await Promise.all([
      page.waitForResponse(resp => resp.url().endsWith('/basic/rebuild-project/by-body-part')),
      page.getByRole('option', { name: '导板', exact: true }).click(),
    ])
    await page.waitForFunction(() => document.querySelector('.rebuild-add-row input[role=combobox]')?.disabled)
    rightProjectRemoved = false
    await visibleDialog().getByRole('button', { name: '取消' }).click()
    await page.locator('.el-table__body tr').first().getByRole('button').last().click()
    await page.getByRole('menuitem', { name: '修改订单' }).click()
    await page.getByText('左手 / 历史项目', { exact: true }).waitFor()
    await selectRegion('右手')
    await selects.first().click()
    await page.getByRole('option', { name: '导板', exact: true }).click()
    await selects.last().click()
    await page.getByRole('option', { name: '右手导板', exact: true }).click()
    const modified = page.waitForRequest(req => req.url().endsWith('/order/modify/7/full-v2'))
    await visibleDialog().getByRole('button', { name: '确认修改' }).click()
    const modifiedItems = (await modified).postDataJSON().items
    assert.deepEqual(modifiedItems.map(i => [i.id, i.projectId, i.categoryCode]), [[70, 43, '13.3'], [undefined, 12, '13.2']])
    await page.getByRole('button', { name: '我的草稿' }).click()
    const editDraft = page.locator('.icon-bianji:visible')
    await editDraft.click()
    await selectRegion('右手')
    await selects.first().click()
    await page.getByRole('option', { name: '导板', exact: true }).click()
    await selects.last().click()
    await page.getByRole('option', { name: '右手导板', exact: true }).click()
    const saved = page.waitForRequest(req => req.url().endsWith('/order/draft'))
    await visibleDialog().getByRole('button', { name: '保存为草稿' }).click()
    assert.equal((await saved).postDataJSON().items[0].categoryCode, '13.2')
    await editDraft.click()
    await visibleDialog().getByRole('button', { name: '下一步，上传附件' }).click()
    const created = page.waitForRequest(req => req.method() === 'POST' && req.url().endsWith('/yi/order'))
    await visibleDialog().getByRole('button', { name: '提交订单' }).click()
    assert.equal((await created).postDataJSON().items[0].categoryCode, '13.2')
    console.log('重建类型配置、草稿及订单创建、修改联动测试通过')
  } finally {
    await browser.close()
    await server.close()
  }
}
run().catch(err => { console.error(err); process.exitCode = 1 })
