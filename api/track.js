import { checkRateLimit } from './_security.js'

// Read the public sharing metadata for one track. Never accept an arbitrary URL.
export default async function track(req, res) {
  function reply(code, data, extraHeaders = {}) {
    res.writeHead(code, {
      'Content-Type': 'application/json',
      'Cache-Control': code === 200 ? 'public, max-age=86400' : 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    })
    res.end(JSON.stringify(data))
  }
  const id = new URL(req.url, 'http://localhost').searchParams.get('id')
  if (req.method !== 'GET' || !/^[a-zA-Z0-9]{22}$/.test(id || '')) return reply(400, {})
  const limit = checkRateLimit(req, 'track', { max: 40, windowMs: 60_000 })
  if (!limit.allowed) {
    return reply(
      429,
      { error: 'Terlalu banyak permintaan.' },
      { 'Retry-After': String(limit.retryAfter) },
    )
  }
  try {
    const page = await fetch('https://open.spotify.com/track/' + id, {
      headers: { 'Accept-Language': 'en' },
      signal: AbortSignal.timeout(6500),
    })
    if (!page.ok || !page.body) return reply(502, {})
    const reader = page.body.pipeThrough(new TextDecoderStream()).getReader()
    let head = ''
    while (head.length < 150000 && !head.includes('</head>')) {
      const chunk = await reader.read()
      if (chunk.done) break
      head += chunk.value
    }
    await reader.cancel()
    function meta(name) {
      const tag = head
        .split('<meta ')
        .find(
          (line) => line.startsWith('property="' + name + '"') || line.startsWith('name="' + name + '"'),
        )
      return (tag?.match(/content="([^"]*)"/)?.[1] || '')
        .replaceAll('&quot;', '"')
        .replaceAll('&#x27;', "'")
        .replaceAll('&#39;', "'")
        .replaceAll('&amp;', '&')
    }
    const title = meta('og:title'),
      artist = meta('og:description').split(' · ')[0]
    const cover = meta('og:image')
    if (!title || !artist) return reply(404, {})
    return reply(200, {
      title,
      artist,
      duration: Number(meta('music:duration')),
      cover: cover.startsWith('https://i.scdn.co/image/') ? cover : null,
    })
  } catch {
    return reply(502, {})
  }
}
