import { createHash, randomUUID } from 'node:crypto'
import process from 'node:process'
import { checkRateLimit, sendJson, verifyAdmin, verifyOrigin } from './_security.js'

const ALLOWED_FOLDERS = new Set(['gallery', 'projects', 'profiles', 'music'])

export default function handler(req, res) {
  return signGallery(req, res, process.env)
}

export async function signGallery(req, res, env) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Gunakan POST.' })
  if (!verifyOrigin(req)) return sendJson(res, 403, { error: 'Asal permintaan tidak diizinkan.' })

  const limit = checkRateLimit(req, 'gallery-sign', { max: 30, windowMs: 60_000 })
  if (!limit.allowed) {
    return sendJson(
      res,
      429,
      { error: 'Terlalu banyak permintaan. Coba lagi sebentar.' },
      { 'Retry-After': String(limit.retryAfter) },
    )
  }

  const auth = await verifyAdmin(req, env)
  if (!auth.ok) return sendJson(res, auth.status, { error: auth.error })

  const { cloudName, apiKey, secret } = auth.config
  // Cloudinary signs the upload parameters in alphabetical order, excluding the file and API key.
  const requestedFolder = new URL(req.url || '/', 'http://localhost').searchParams.get('folder')
  const folder = ALLOWED_FOLDERS.has(requestedFolder) ? requestedFolder : 'gallery'
  const params = {
    overwrite: 'false',
    public_id: 'portfolio/' + folder + '/' + randomUUID(),
    timestamp: String(Math.floor(Date.now() / 1000)),
  }
  const payload = Object.keys(params)
    .sort()
    .map((key) => key + '=' + params[key])
    .join('&')
  const signature = createHash('sha256')
    .update(payload + secret)
    .digest('hex')
  return sendJson(res, 200, { cloudName, apiKey, params, signature })
}
