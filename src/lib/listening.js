export function timedLines(lrc) {
  const offset = Number(lrc?.match(/\[offset:([+-]?\d+)\]/i)?.[1] || 0)
  return (lrc || '')
    .split('\n')
    .flatMap((row) => {
      const tags = [...row.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)]
      const text = row
        .slice(row.lastIndexOf(']') + 1)
        .replace(/<\d+:\d+(?:\.\d+)?>/g, '')
        .trim()
      return tags.map(([, m, s]) => ({
        time: Math.max(0, Math.round((Number(m) * 60 + Number(s)) * 1000) - offset),
        text,
      }))
    })
    .sort((a, b) => a.time - b.time)
}
async function json(url, signal) {
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(9000)]),
    referrerPolicy: 'no-referrer',
  })
  if (!response.ok) throw new Error('Unavailable')
  return response.json()
}
export async function trackInfo(id, signal) {
  return json('/api/track?id=' + encodeURIComponent(id), signal)
}
export async function lyricsFor({ title, artist, duration }, signal) {
  const query = new URLSearchParams({ track_name: title, artist_name: artist })
  const matches = await json('https://lrclib.net/api/search?' + query, signal)
  const normalize = (s) => s.normalize('NFKC').toLowerCase().trim()
  const rows = matches
    .filter(
      (r) =>
        normalize(r.trackName) === normalize(title) &&
        normalize(r.artistName) === normalize(artist) &&
        (!duration || Math.abs(r.duration - duration) < 5),
    )
    .sort((a, b) => Math.abs(a.duration - duration) - Math.abs(b.duration - duration))
  const row = rows.find((r) => r.syncedLyrics) || rows.find((r) => r.plainLyrics)
  return { lines: timedLines(row?.syncedLyrics), plain: row?.plainLyrics }
}
