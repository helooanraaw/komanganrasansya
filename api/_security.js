import { Buffer } from 'node:buffer'

const RATE_BUCKETS = new Map()

export function sendJson(res, status, body, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  })
  res.end(JSON.stringify(body))
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

export function verifyOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true
  try {
    const parsedOrigin = new URL(origin)
    const originHost = parsedOrigin.hostname.toLowerCase()
    if (originHost === 'localhost' || originHost === '127.0.0.1') return true
    const rawHost = req.headers['x-forwarded-host'] || req.headers.host || ''
    const requestHost = String(rawHost).split(',')[0].trim().replace(/:\d+$/, '').toLowerCase()
    return Boolean(requestHost && originHost === requestHost)
  } catch {
    return false
  }
}

export function checkRateLimit(req, scope, { max = 30, windowMs = 60_000 } = {}) {
  const now = Date.now()
  if (RATE_BUCKETS.size > 500) {
    for (const [key, entry] of RATE_BUCKETS) {
      if (entry.resetAt <= now) RATE_BUCKETS.delete(key)
    }
  }
  const key = scope + ':' + getClientIp(req)
  let entry = RATE_BUCKETS.get(key)
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + windowMs }
    RATE_BUCKETS.set(key, entry)
  }
  entry.count += 1
  if (entry.count > max) {
    return {
      allowed: false,
      retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    }
  }
  return { allowed: true, retryAfter: 0 }
}

export async function verifyAdmin(req, env) {
  const authorization = req.headers.authorization
  if (!/^Bearer \S+$/i.test(authorization || ''))
    return { ok: false, status: 401, error: 'Masuk kembali sebagai admin.' }

  const {
    VITE_SUPABASE_URL: url,
    VITE_SUPABASE_ANON_KEY: apikey,
    CLOUDINARY_CLOUD_NAME: cloudName,
    CLOUDINARY_API_KEY: apiKey,
    CLOUDINARY_API_SECRET: secret,
  } = env
  if (!url || !apikey || !cloudName || !apiKey || !secret)
    return {
      ok: false,
      status: 503,
      error: 'Konfigurasi server belum lengkap. Periksa variabel Supabase dan Cloudinary.',
    }

  try {
    const check = await fetch(new URL('/auth/v1/user', url), {
      headers: { authorization, apikey },
      signal: AbortSignal.timeout(8000),
    })
    if (!check.ok) return { ok: false, status: 401, error: 'Sesi tidak valid. Silakan masuk lagi.' }
    const user = await check.json()
    if (user.app_metadata?.portfolio_admin !== true)
      return { ok: false, status: 403, error: 'Hanya admin yang bisa mengelola media.' }
    return { ok: true, config: { cloudName, apiKey, secret }, user }
  } catch {
    return { ok: false, status: 503, error: 'Tidak dapat memeriksa sesi Supabase. Coba lagi.' }
  }
}

export async function readJsonBody(req, { maxBytes = 8192 } = {}) {
  if (req.body && typeof req.body === 'object') {
    const size = Buffer.byteLength(JSON.stringify(req.body), 'utf8')
    if (size > maxBytes) {
      const err = new Error('Ukuran permintaan terlalu besar.')
      err.status = 413
      throw err
    }
    return req.body
  }
  if (typeof req.body === 'string') {
    if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
      const err = new Error('Ukuran permintaan terlalu besar.')
      err.status = 413
      throw err
    }
    try {
      return req.body.trim() ? JSON.parse(req.body) : {}
    } catch {
      const err = new Error('Format JSON tidak valid.')
      err.status = 400
      throw err
    }
  }
  const chunks = []
  let total = 0
  for await (const chunk of req) {
    total += chunk.length
    if (total > maxBytes) {
      const err = new Error('Ukuran permintaan terlalu besar.')
      err.status = 413
      throw err
    }
    chunks.push(chunk)
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  try {
    return raw ? JSON.parse(raw) : {}
  } catch {
    const err = new Error('Format JSON tidak valid.')
    err.status = 400
    throw err
  }
}
