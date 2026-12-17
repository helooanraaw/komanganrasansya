// Preserve transparent pixels. Never replace a small original with a larger encoding.
export async function compressImage(
  file,
  { maxWidth = 1600, maxHeight = maxWidth, quality = 0.84 } = {},
) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return file
  const header = await file.slice(0, 128).text()
  if (
    (file.type === 'image/webp' && header.includes('ANIM')) ||
    (file.type === 'image/png' && header.includes('acTL'))
  )
    return file
  const image = new Image()
  const url = URL.createObjectURL(file)
  const canvas = document.createElement('canvas')
  try {
    image.src = url
    await image.decode()
    const ratio = Math.min(1, maxWidth / image.naturalWidth, maxHeight / image.naturalHeight)
    if (ratio === 1 && file.size < 96000) return file
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio))
    const ctx = canvas.getContext('2d')
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
    const encode = (q) => new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', q))
    let blob = await encode(quality)
    if (blob?.size > 650000 && blob.type === 'image/webp') {
      const smaller = await encode(Math.max(0.78, quality - 0.06))
      if (smaller && smaller.size < blob.size) blob = smaller
    }
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return file
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: blob.type })
  } finally {
    URL.revokeObjectURL(url)
    canvas.width = canvas.height = 0
  }
}

export function responsivePhoto(src, sizes) {
  if (!/^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/v\d+\//.test(src)) return { src }
  const variant = (w) =>
    src.replace('/image/upload/', '/image/upload/c_limit,w_' + w + ',f_auto,q_auto:good/')
  return {
    src: variant(960),
    srcSet: [360, 640, 960, 1200, 1600].map((w) => variant(w) + ' ' + w + 'w').join(', '),
    sizes,
    onError: (event) => {
      const img = event.currentTarget
      if (!img.hasAttribute('srcset')) return
      img.removeAttribute('srcset')
      img.src = src
    },
    decoding: 'async',
  }
}
