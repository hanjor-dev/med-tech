import QRCode from 'qrcode'

export async function buildShareQrImage(url: string, orderCode: string, patientName: string) {
  const qrDataUrl = await QRCode.toDataURL(url, {
    width: 240,
    margin: 3,
    errorCorrectionLevel: 'H',
    color: { dark: '#000000' },
  })
  const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = qrDataUrl
  })

  const padding = 12
  const width = qrImg.width
  const footerHeight = 20
  const height = qrImg.height + padding * 2 + footerHeight
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('无法生成二维码图片')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, width, height)

  const qrX = (width - qrImg.width) / 2
  const qrY = padding
  ctx.drawImage(qrImg, qrX, qrY, qrImg.width, qrImg.height)

  const cx = width / 2
  const cy = qrY + qrImg.height / 2
  const label = 'JOYE'
  const labelFont = 'bold 20px Fira Code'
  ctx.font = labelFont
  const metrics = ctx.measureText(label)
  const labelW = metrics.width + 16
  const labelH = 30
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.rect(cx - labelW / 2, cy - labelH / 2, labelW, labelH)
  ctx.fill()
  ctx.fillStyle = '#dbb96c'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(label, cx, cy)

  const lineHeight = 10
  const nameY = qrY + qrImg.height + lineHeight * 1.1
  ctx.fillStyle = '#374151'
  ctx.font = 'bold 14px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(`${orderCode}-${patientName}`, width / 2, nameY)

  return canvas.toDataURL('image/png')
}
