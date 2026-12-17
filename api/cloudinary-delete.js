import { createHash } from 'node:crypto'
import process from 'node:process'
import { checkRateLimit, readJsonBody, sendJson, verifyAdmin, verifyOrigin } from './_security.js'

const PUBLIC_ID_PATTERN = /^portfolio\/(gallery|projects|profiles|music)\/[a-zA-Z0-9_-]+$/

export default function handler(req, res) {
  return deleteCloudinary(req, res, process.env)
}

export async function deleteCloudinary(req, res, env) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Gunakan POST.' })
  if (!verifyOrigin(req)) return sendJson(res, 403, { error: 'Asal permintaan tidak diizinkan.' })

  const limit = checkRateLimit(req, 'cloudinary-delete', { max: 30, windowMs: 60_000 })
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

  let body
  try {
    body = await readJsonBody(req, { maxBytes: 8192 })
  } catch (err) {
    return sendJson(res, err.status || 400, { error: err.message || 'Format JSON tidak valid.' })
  }
  const publicId = typeof body?.publicId === 'string' ? body.publicId.trim() : ''
  const resourceType = body?.resourceType === 'video' ? 'video' : 'image'
  if (!PUBLIC_ID_PATTERN.test(publicId))
    return sendJson(res, 400, { error: 'ID aset Cloudinary tidak valid.' })

  const { cloudName, apiKey, secret } = auth.config
  // Cloudinary signs destroy parameters in alphabetical order: invalidate, public_id, timestamp.
  const params = {
    invalidate: 'true',
    public_id: publicId,
    timestamp: String(Math.floor(Date.now() / 1000)),
  }
  const payload = Object.keys(params)
    .sort()
    .map((key) => key + '=' + params[key])
    .join('&')
  const signature = createHash('sha256')
    .update(payload + secret)
    .digest('hex')

  try {
    const form = new URLSearchParams({
      ...params,
      api_key: apiKey,
      signature,
    })
    const response = await fetch(
      'https://api.cloudinary.com/v1_1/' +
        encodeURIComponent(cloudName) +
        '/' +
        resourceType +
        '/destroy',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: form.toString(),
        signal: AbortSignal.timeout(8000),
      },
    )
    const result = await response.json().catch(() => ({}))
    if (!response.ok || (result.result !== 'ok' && result.result !== 'not found'))
      return sendJson(res, 502, {
        error: result.error?.message || 'Gagal menghapus aset di Cloudinary.',
      })
    return sendJson(res, 200, { ok: true, result: result.result })
  } catch {
    return sendJson(res, 503, { error: 'Tidak dapat menghubungi Cloudinary. Coba lagi.' })
  }
}
