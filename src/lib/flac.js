// RFC 9639. Read metadata only, leaving the compressed frames on disk.
const decoder = new TextDecoder()
function comments(bytes, tags) {
  const view = new DataView(bytes.buffer)
  let pos = 0
  function number() {
    const n = view.getUint32(pos, true)
    pos += 4
    return n
  }
  const vendorSize = number()
  pos += vendorSize
  const count = number()
  for (let i = 0; i < count; i++) {
    const length = number()
    const start = pos
    pos += length
    if (pos > bytes.length) throw new RangeError()
    const entry = decoder.decode(bytes.subarray(start, pos))
    const index = entry.indexOf('=')
    if (index < 1) continue
    const key = entry
      .slice(0, index)
      .toUpperCase()
      .replace(/[\s_-]/g, '')
    const value = entry
      .slice(index + 1)
      .replace(/\0/g, '')
      .trim()
    if (!value || value.includes('�')) continue
    if (['TITLE', 'ARTIST', 'ALBUM', 'ALBUMARTIST'].includes(key)) tags[key] ||= value
    if (/^(?:(?:UN)?SYNC(?:ED|HRONIZED)?LYRICS?|LYRICS?|LRC)$/.test(key) && value.length <= 120000) {
      if (!tags.lyrics || /\[\d+:\d+(?:\.\d+)?\]/.test(value))
        tags.lyrics = value.replace(/\r\n?/g, '\n')
    }
  }
}

function picture(bytes) {
  const view = new DataView(bytes.buffer)
  const front = view.getUint32(0) === 3
  const description = 8 + view.getUint32(4)
  const sizeOffset = description + 4 + view.getUint32(description) + 16
  const start = sizeOffset + 4
  const end = start + view.getUint32(sizeOffset)
  if (end > bytes.length || end <= start) return
  const data = bytes.subarray(start, end)
  const ext =
    data[0] === 255 && data[1] === 216
      ? 'jpeg'
      : data[0] === 137 && decoder.decode(data.slice(1, 4)) === 'PNG'
        ? 'png'
        : decoder.decode(data.slice(0, 4)) === 'RIFF' && decoder.decode(data.slice(8, 12)) === 'WEBP'
          ? 'webp'
          : null
  if (ext) return { front, file: new File([data], 'cover.' + ext, { type: 'image/' + ext }) }
}

export async function readFlac(file) {
  const read = async (pos, len) => new Uint8Array(await file.slice(pos, pos + len).arrayBuffer())
  const header = await read(0, 10)
  let pos = 0
  if (decoder.decode(header.slice(0, 3)) === 'ID3') {
    pos = 10 + header.slice(6, 10).reduce((n, byte) => n * 128 + (byte & 127), 0)
    if (header[3] === 4 && header[5] & 16) pos += 10
  }
  const invalid = new Error('Struktur FLAC tidak valid atau file terpotong. Pilih ulang berkas asli.')
  const info = await read(pos, 42)
  if (
    decoder.decode(info.slice(0, 4)) !== 'fLaC' ||
    info.length !== 42 ||
    (info[4] & 127) !== 0 ||
    info[5] ||
    info[6] ||
    info[7] !== 34
  )
    throw invalid
  pos += 42
  let last = info[4] & 128
  let art, seekTable
  const tags = {}
  for (let block = 0; !last; block++) {
    if (block >= 1024) throw invalid
    const h = await read(pos, 4)
    const type = h[0] & 127
    const length = h[1] * 65536 + h[2] * 256 + h[3]
    last = h[0] & 128
    pos += 4
    if (h.length !== 4 || pos + length > file.size) throw invalid
    if (type === 3) seekTable = [new Uint8Array([131, ...h.slice(1)]), file.slice(pos, pos + length)]
    try {
      if (type === 4) comments(await read(pos, length), tags)
      if (type === 6 && !art?.front) {
        const candidate = picture(await read(pos, length))
        if (candidate && (candidate.front || !art)) art = candidate
      }
    } catch (error) {
      // Damaged optional tags shouldn't block playable audio.
      if (!(error instanceof RangeError)) throw error
    }
    pos += length
  }
  const frame = await read(pos, 2)
  if (frame[0] !== 255 || (frame[1] & 254) !== 248) throw invalid
  // Send only STREAMINFO, optional SEEKTABLE and unmodified frames. Artwork is uploaded separately.
  info[4] = seekTable ? 0 : 128
  const audio = new File([info, ...(seekTable || []), file.slice(pos)], file.name, {
    type: 'audio/flac',
  })
  return {
    audio,
    title: tags.TITLE,
    artist: tags.ARTIST || tags.ALBUMARTIST,
    album: tags.ALBUM,
    lyrics: tags.lyrics,
    cover: art?.file,
  }
}
