// The background is drawn once per size/theme. A separate layer animates the traveler.
export function landscape(ctx, w, h, dark) {
  let seed = 7351
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const colors = dark
    ? ['#090f21', '#264482', '#263f77', '#1b346c', '#182d5d', '#102449', '#0f1e40', '#081530', '#040b19']
    : ['#fbf9f5', '#e7edf1', '#cbd9e7', '#a8bfd9', '#819fc3', '#567ba8', '#345783', '#203e67', '#102442']
  function rect(x, y, width, height, c) {
    ctx.fillStyle = colors[c] || c
    ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(width), Math.ceil(height))
  }
  function disk(x, y, r, c) {
    for (let j = -r; j <= r; j++) {
      let a = Math.round(Math.sqrt(r * r - j * j))
      rect(x - a, y + j, a * 2 + 1, 1, c)
    }
  }
  const water = h - 28
  const floor = h - 5
  const compact = w < 280
  const sun = Math.round((compact ? 0.6 : 0.715) * w)
  const radius = compact ? 12 : 18
  rect(0, 0, w, h, 0)
  if (dark)
    for (let i = 0; i < w / 5; i++)
      rect(random() * w, random() * water, 1, 1, random() > 0.85 ? '#d7e7ff' : '#566078')
  disk(sun, water - 53, radius, dark ? '#bbd7ff' : '#ff603f')
  if (dark) disk(sun - 5, water - 58, radius - 2, 0)
  for (let i = 0; i < w / 40; i++) {
    const x = random() * w,
      y = water - 36 - random() * 57
    if (Math.abs(x - w / 2) < w * 0.17) continue
    for (let j = 0; j < 6; j++) rect(x + random() * 24, y + random() * 5, 3 + random() * 17, 1, 1)
  }
  // Stepped contours of the caldera, with strata on its slopes.
  for (let k = 0; k < 3; k++) {
    const peak = [0.32, 0.04, 0.98][k]
    let noise = 0
    for (let x = 0; x < w; x++) {
      noise = noise * 0.95 + (random() - 0.5) * 1.8
      const d = Math.abs(x / w - peak)
      const rise = Math.max(0, 1 - Math.pow(d / [0.27, 0.47, 0.37][k], 0.84))
      const y = water - Math.round(4 + rise * [58, 49, 42][k] + noise + Math.sin(x * 0.054 + k) * 2)
      rect(x, y, 1, water - y, 2 + k)
      if (rise > 0.2 && Math.sin(x * 0.19 + Math.sin(x * 0.42) * 0.5) > 0)
        rect(x, y + 2, 1, random() * rise * 11, 1 + k)
      if (k > 0 && random() > 0.56) rect(x, y - random() * 3, 1, 4, 2 + k)
    }
  }
  for (let x = 0; x < w; x++) {
    const y = water - 3 - Math.sin(x * 0.075) * 1.6 - Math.sin(x * 0.031) * 2
    rect(x, y - random() * 4, 1, water - y + 1, 5)
    if (random() > 0.91) disk(x, y - 4, 2, 5)
  }
  rect(0, water, w, 30, 1)
  for (let i = 0; i < w; i++) {
    const x = random() * w
    rect(
      x,
      water + random() * 23,
      1 + random() * 12,
      1,
      Math.abs(x - sun) < 13 && random() > 0.53
        ? dark
          ? '#b7dbff'
          : '#ff936d'
        : random() > 0.65
          ? 3
          : 2,
    )
  }
  function meru(x, y, n, s, c) {
    rect(x - s * 3, y - 8 - n * 6 * s, 6 * s, 8 + n * 6 * s, c)
    for (let i = 0; i < n; i++) {
      const base = y - 7 - i * 6 * s
      const size = (13 - i * 0.96) * s
      for (let j = 0; j < 5 * s; j++) {
        const half = size * (1 - j / (6 * s)) ** 1.7
        rect(x - half, base - j, half * 2, 1, c)
      }
      rect(x - size - 1, base - 1, 2, 1, c)
      rect(x + size - 1, base - 1, 2, 1, c)
      rect(x - 1, base + 1, 2, 1, dark ? '#ffb578' : 3)
    }
    rect(x - 1, y - 12 - n * 6 * s, 2, 8, c)
    rect(x - 6, y - 5, 12, 5, c)
  }
  const temple = Math.round(w * 0.155)
  const bank = floor - 12
  meru(temple, bank, w > 330 ? 9 : 7, 1, 7)
  meru(temple + (compact ? 15 : 25), bank, 5, compact ? 0.58 : 0.8, 6)
  if (!compact) meru(temple - 21, bank, 4, 0.7, 7)
  function palm(x, y, size, sign, c) {
    let tx
    for (let j = 0; j < size; j++) {
      tx = x + sign * Math.sin((j / size) * 2) * size * 0.18
      rect(tx, y - j, 2 + (1 - j / size) * 2, 2, c)
    }
    for (let i = 0; i < 9; i++) {
      const dir = i % 2 ? 1 : -1
      const len = size * (0.27 + random() * 0.25)
      for (let j = 0; j < len; j++) {
        const t = j / len
        const b = y - size + size * ((0.45 - i * 0.036) * t * t - (0.18 + i * 0.027) * t)
        rect(tx + dir * j, b, 2, 1 + Math.sin(Math.PI * t) * random() * size * 0.13, c)
      }
    }
  }
  if (!compact) palm(w * 0.89, bank + 1, 55, 1, 7)
  palm(w * 0.865, bank + 2, compact ? 32 : 44, -1, 6)
  palm(w * 0.965, bank + 4, compact ? 54 : 70, -1, 8)
  if (!compact) palm(w * 0.025, bank + 3, 46, 1, 8)
  for (let x = 0; x < w; x++) {
    const edge = Math.min(x, w - x)
    if (edge < w * 0.29) {
      const y = bank - 3 + Math.max(0, edge / w - 0.2) * 141 + Math.sin(x * 0.12)
      rect(x, y, 1, floor - y, 7)
      if (random() > 0.73) disk(x, y - random() * 4, Math.round(1 + random() * 3), 7)
    }
    const b = floor - 1 - 9 * Math.max(0, 1 - edge / (0.23 * w))
    rect(x, b - random() * 4 * (edge < w * 0.23 ? 1 : 0.25), 1, h - b + 4, 8)
    if (random() > 0.64) rect(x, floor + 2, 2, 1, 6)
  }
}

const player = [
  '....kk..k.....',
  '...kkkkkkk.k..',
  '..kkkkkkkkkk..',
  '.kkkkkkkkkk...',
  '..kkkwwwkwk...',
  '..kkwwwwkwk...',
  '...kwwwwww....',
  '..rrrrrrrrr...',
  '....kwwwwk....',
  '...wkkwwkkw...',
  '....kkkkkk....',
  '....kk..kk....',
  '...kkk..kkk...',
]
export function sprite(ctx, x, y, frame, dark, walking) {
  const palette = {
    k: dark ? '#e0ecff' : '#091634',
    r: dark ? '#ff9865' : '#ff4b21',
    w: dark ? '#0a1740' : '#fff',
  }
  const map = player
  const dot = (x, y, c) => {
    ctx.fillStyle = c
    ctx.fillRect(x, y, 1, 1)
  }
  for (let i = 0; i < 10; i++) {
    const lift = Math.round(Math.sin(i * 0.6 + frame * 0.01) * i * 0.18)
    dot(x + 2 - i, y - 6 + lift, palette.r)
    dot(x + 2 - i, y - 5 + lift, palette.r)
  }
  map.forEach((row, j) =>
    [...row].forEach((p, i) => {
      if (p === '.') return
      const stride =
        walking && j >= 11 ? Math.round(Math.sin(frame * 0.025) * (j - 10)) * (i < 7 ? 1 : -1) : 0
      dot(x + i + stride, y - map.length + j, palette[p])
    }),
  )
}
