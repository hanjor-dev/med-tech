const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const ExcelJS = require('exceljs')

function blankPdf() {
  let body = '%PDF-1.4\n'
  const offsets = [0]
  for (const object of [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 100 100] /Resources << >> >>',
  ]) {
    offsets.push(body.length)
    body += offsets.length - 1 + ' 0 obj\n' + object + '\nendobj\n'
  }
  const xref = body.length
  body += 'xref\n0 4\n0000000000 65535 f \n'
  for (const offset of offsets.slice(1)) body += String(offset).padStart(10, '0') + ' 00000 n \n'
  return Buffer.from(body + 'trailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n')
}

async function run() {
  const { createServer } = await import('vite')
  const cacheDir = await fs.mkdtemp(path.join(os.tmpdir(), 'ygb-card-documents-'))
  const workbook = new ExcelJS.Workbook()
  workbook.addWorksheet('生产文书').addRow(['合成数据'])
  const workbookBytes = Buffer.from(await workbook.xlsx.writeBuffer())
  const pdfBytes = blankPdf()
  const textBytes = Buffer.from('合成手工修订文书', 'utf8')
  const requests = []
  const server = await createServer({
    cacheDir,
    server: { host: '127.0.0.1', port: 0 },
    plugins: [{
      name: 'mount-production-document-drawer',
      configureServer(server) {
        server.middlewares.use('/ticket', (req, res) => {
          requests.push(req.url)
          res.setHeader('Content-Type', 'application/octet-stream')
          res.end(req.url.includes('sheet') ? workbookBytes : req.url.includes('text') ? textBytes : pdfBytes)
        })
      },
      resolveId(id) { if (id === 'virtual:card-test') return '\0' + id },
      load(id) {
        if (id === '\0virtual:card-test') return `
          import { createApp, h } from 'vue'
          import ElementPlus from 'element-plus'
          import 'element-plus/dist/index.css'
          import Drawer from '/src/views/business/manufactureComponents/productionDetailDrawer.vue'
          createApp({ render: () => h(Drawer, { modelValue: true, id: 51 }) }).use(ElementPlus).mount('#app')
        `
      },
    }],
  })
  let browser
  try {
    await server.listen()
    const base = 'http://127.0.0.1:' + server.httpServer.address().port
    browser = await chromium.launch({ channel: 'chrome', headless: true })
    const page = await browser.newPage({ viewport: { width: 1440, height: 980 } })
    page.setDefaultTimeout(12000)
    const registered = {
      id: 51, status: 3030, orderType: 1, products: [], patientName: '合成',
      drawingFile: { fileName: '修订-展示号.pdf', fileType: 'application/pdf', fileExt: 'pdf',
        fileUrl: base + '/ticket/view', downloadUrl: base + '/ticket/download' },
      instructionFile: { fileName: '生产指令单.xlsx', fileExt: 'xlsx', fileUrl: base + '/ticket/sheet', downloadUrl: base + '/ticket/sheet-download' },
    }
    await page.route('**/yi/**', route => route.fulfill({ json: { code: 200, data: registered } }))
    await page.route('**/drawer-test', route => route.fulfill({ contentType: 'text/html',
      body: '<div id="app"></div><script type="module" src="/@id/virtual:card-test"></script>' }))
    await page.goto(base + '/drawer-test')
    const drawing = page.locator('.dwd-file-card').filter({ hasText: '图纸' })
    const downloadEvent = page.waitForEvent('download')
    await drawing.getByRole('button', { name: '下载' }).click()
    const download = await downloadEvent
    assert.equal(download.suggestedFilename(), '修订-展示号.pdf')
    assert.deepEqual(await fs.readFile(await download.path()), pdfBytes)
    assert.ok(requests.includes('/download'), '下载应使用签发的下载 URL')
    await drawing.getByRole('button', { name: '预览' }).click()
    const pdf = page.locator('iframe[src^="blob:"]')
    await pdf.waitFor()
    assert.equal(await pdf.evaluate(async el => (await fetch(el.src)).headers.get('content-type')), 'application/pdf')
    await page.keyboard.press('Escape')
    await page.locator('.dwd-file-card').filter({ hasText: '指令单' }).getByRole('button', { name: '预览' }).click()
    await page.locator('.xlsx-preview__viewer').first().waitFor()
    registered.drawingFile = { fileName: '手工修订.txt', fileExt: 'txt', fileType: 'text/plain',
      fileUrl: base + '/ticket/text-view', downloadUrl: base + '/ticket/text-download' }
    await page.reload()
    await drawing.getByRole('button', { name: '预览' }).click()
    await page.getByText('此格式暂不支持在线预览，请下载后查看。').waitFor()
    assert.equal(await page.locator('.xlsx-preview__viewer').count(), 0)
    await page.keyboard.press('Escape')
    const textDownload = page.waitForEvent('download')
    await drawing.getByRole('button', { name: '下载' }).click()
    const textFile = await textDownload
    assert.equal(textFile.suggestedFilename(), '手工修订.txt')
    assert.deepEqual(await fs.readFile(await textFile.path()), textBytes)
    console.log('生产抽屉 PDF 与 XLSX 预览、其他格式提示、两类下载的文件名和原始字节通过')
  } finally {
    if (browser) await browser.close()
    await server.close()
    await fs.rm(cacheDir, { recursive: true, force: true })
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
