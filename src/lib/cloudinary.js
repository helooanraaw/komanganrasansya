import { supabase } from './supabase'
import { compressImage } from './imageUtils'

export const audioFormats = ['flac', 'mp3', 'm4a', 'wav', 'ogg', 'aac']
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const GALLERY_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime']

export async function uploadMedia(
  file,
  { folder = 'gallery', allowVideo = false, maxWidth = 1600, quality = 0.84 } = {},
) {
  const audio = folder === 'music' && allowVideo
  if (
    audio &&
    (!audioFormats.includes(file.name.split('.').pop().toLowerCase()) ||
      !file.size ||
      (file.type &&
        !file.type.startsWith('audio/') &&
        !['application/ogg', 'application/octet-stream', 'video/mp4'].includes(file.type)))
  )
    throw new Error('Pilih file audio yang didukung.')
  const isVideo = audio || (allowVideo && VIDEO_TYPES.includes(file.type))
  const allowedImages = folder === 'gallery' ? GALLERY_IMAGE_TYPES : IMAGE_TYPES
  if (!isVideo && !allowedImages.includes(file.type)) {
    throw new Error(
      allowVideo
        ? 'Pilih gambar (JPG, PNG, WebP, GIF) atau video (MP4, WebM, OGG, MOV).'
        : 'Pilih gambar JPG, PNG, atau WebP.',
    )
  }
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session) throw new Error('Sesi berakhir. Masuk kembali.')
  const signed = await fetch('/api/gallery-sign?folder=' + encodeURIComponent(folder), {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + session.access_token },
  })
  const config = await signed.json().catch(() => null)
  if (!signed.ok || !config?.signature)
    throw new Error(config?.error || 'Layanan tanda tangan Cloudinary tidak tersedia.')
  const { cloudName, apiKey, params, signature } = config
  const body = new FormData()
  for (const [key, value] of Object.entries(params)) body.append(key, value)
  body.append('api_key', apiKey)
  body.append('signature', signature)
  const fileToUpload = isVideo
    ? file
    : await compressImage(file, { maxWidth, quality }).catch(() => {
        throw new Error('Gambar gagal dibaca. Pilih file lain.')
      })
  body.append('file', fileToUpload)
  const resourceType = isVideo ? 'video' : 'image'
  const response = await fetch(
    'https://api.cloudinary.com/v1_1/' + encodeURIComponent(cloudName) + '/' + resourceType + '/upload',
    { method: 'POST', body },
  )
  const result = await response.json().catch(() => ({}))
  if (response.status === 413)
    throw new Error('File melebihi batas unggahan Cloudinary. Coba MP3 atau file lebih kecil.')
  // Cloudinary also reports an attached album picture as a video stream.
  const codec = result.video?.codec?.toLowerCase()
  const movingVideo = codec && !['mjpeg', 'jpeg', 'png', 'webp', 'bmp', 'gif', 'flac'].includes(codec)
  if (
    audio &&
    response.ok &&
    result.public_id === params.public_id &&
    movingVideo &&
    result.format !== 'flac' &&
    result.audio?.codec !== 'flac'
  ) {
    await deleteCloudinaryAsset({ publicId: params.public_id, resourceType: 'video' }).catch(() => {})
    throw new Error('Berkas berisi trek video. Pilih versi audio lagu.')
  }
  if (!response.ok || !result.secure_url || result.public_id !== params.public_id)
    throw new Error(result.error?.message || 'Unggah ke Cloudinary gagal.')
  return { image_url: result.secure_url, cloudinary_public_id: result.public_id }
}

export async function uploadGalleryPhoto(file) {
  return uploadMedia(file, { folder: 'gallery', allowVideo: false })
}

const CLOUDINARY_URL_PATTERN =
  /^https:\/\/res\.cloudinary\.com\/[^/]+\/(image|video)\/upload\/(?:v\d+\/)?(portfolio\/(?:gallery|projects|profiles|music)\/[a-zA-Z0-9_-]+)(?:\.[a-zA-Z0-9]+)?(?:\?.*)?$/

export function parseCloudinaryUrl(url) {
  if (typeof url !== 'string' || !url) return null
  const match = url.match(CLOUDINARY_URL_PATTERN)
  if (!match) return null
  return { resourceType: match[1], publicId: match[2] }
}

export async function deleteCloudinaryAsset({ publicId, url, resourceType } = {}) {
  const parsed = parseCloudinaryUrl(url)
  const targetPublicId = publicId || parsed?.publicId || ''
  if (!targetPublicId.startsWith('portfolio/')) return { skipped: true }
  const targetResourceType = resourceType || parsed?.resourceType || 'image'

  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session) throw new Error('Sesi berakhir. Masuk kembali.')

  const response = await fetch('/api/cloudinary-delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + session.access_token,
    },
    body: JSON.stringify({
      publicId: targetPublicId,
      resourceType: targetResourceType,
    }),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.error || 'Gagal menghapus aset di Cloudinary.')
  return data
}
