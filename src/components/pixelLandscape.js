// The background is drawn once per size/theme. A separate layer animates the traveler.
export function duskLevel(date = new Date()) {
  // Bali observes WITA (UTC+8) year-round.
  const minute = ((date.getUTCHours() + 8) % 24) * 60 + date.getUTCMinutes()
  const blend = Math.max(0, Math.min(1, (minute - 990) / 70, (1140 - minute) / 35))
  return blend * blend * (3 - 2 * blend)
}
function mix(a, b, t) {
  if (!t) return a
  return (
    '#' +
    [1, 3, 5]
      .map((i) => {
        const first = parseInt(a.slice(i, i + 2), 16)
        return Math.round(first + (parseInt(b.slice(i, i + 2), 16) - first) * t)
          .toString(16)
          .padStart(2, '0')
      })
      .join('')
  )
}

export function landscape(ctx, w, h, dark, dusk = 0) {
  let seed = 7351
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const colors = dark
    ? ['#090f21', '#264482', '#263f77', '#1b346c', '#182d5d', '#102449', '#0f1e40', '#081530', '#040b19']
    : ['#fbf9f5', '#e7edf1', '#cbd9e7', '#a8bfd9', '#819fc3', '#567ba8', '#345783', '#203e67', '#102442']
  if (dusk) {
    const sunset = [
      '#ffdbc0',
      '#ffaf75',
      '#d28783',
      '#af727d',
      '#795d78',
      '#574b69',
      '#383959',
      '#222b4a',
      '#121c37',
    ]
    colors.forEach((c, i) => (colors[i] = mix(c, sunset[i], dusk)))
  }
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
  const sun = Math.round((compact ? 0.6 : 0.715 - 0.045 * dusk) * w)
  const sunY = 29 + Math.round(dusk * (compact ? 18 : 21))
  const radius = compact ? 12 : 18
  rect(0, 0, w, h, 0)
  if (dusk) {
    for (let j = 0; j < water; j++) {
      const sky = j < 49 ? mix('#ffdbc0', '#ff9a60', j / 49) : mix('#ff9a60', '#ff704c', (j - 49) / 33)
      rect(0, j, w, 1, mix('#fbf9f5', sky, dusk))
    }
    // Low, broken banks of illuminated cloud. Keep terrain randomness independent.
    ctx.globalAlpha = dusk * 0.68
    for (let i = 0; i < Math.ceil(w / 48); i++) {
      const cx = (i * 83 + 24) % w,
        cy = 8 + ((i * 13) % 46)
      rect(cx - 22, cy, 39, 1, '#ffe4b6')
      rect(cx - 12, cy - 2, 24, 2, '#ffcf9c')
      rect(cx + 11, cy + 3, 14, 1, '#ffe4b6')
    }
    ctx.globalAlpha = 1
  }
  if (dark)
    for (let i = 0; i < w / 5; i++)
      rect(random() * w, random() * water, 1, 1, random() > 0.85 ? '#d7e7ff' : '#566078')
  disk(sun, sunY, radius, dark ? '#bbd7ff' : mix('#ff603f', '#fff4ba', dusk))
  if (dark) disk(sun - 5, water - 58, radius - 2, 0)
  for (let i = 0; i < w / 40; i++) {
    const x = random() * w,
      y = water - 36 - random() * 57
    if (Math.abs(x - w / 2) < w * 0.17) continue
    for (let j = 0; j < 6; j++) rect(x + random() * 24, y + random() * 5, 3 + random() * 17, 1, 1)
  }
  if (dusk) {
    ctx.globalAlpha = 0.82 * dusk
    rect(sun - radius - 7, sunY + 6, radius + 8, 1, '#ffaf6e')
    rect(sun + 4, sunY + 10, radius + 8, 1, '#ff9960')
    ctx.globalAlpha = 1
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
          : mix('#ff936d', '#fff0ae', dusk)
        : random() > 0.65
          ? 3
          : 2,
    )
  }
  if (dusk) {
    ctx.globalAlpha = dusk
    for (let j = 0; j < 21; j += 2) {
      const half = Math.round((1 - j / 30) * radius * 0.8)
      rect(sun - half + Math.sin(j * 4) * 3, water + j, half * 2, 1, j % 4 ? '#ffdd8d' : '#fff0b2')
    }
    ctx.globalAlpha = 1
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
  return { sun, sunY, sky: colors[0] }
}

// Draw around the center of a 40 by 28 pixel canvas.
export function sprite(ctx, clock, dark, walking, mood, flying) {
  const ink = '#0b1830',
    skin = '#fff2d9',
    scarf = dark ? '#ff9865' : '#ff5226'
  function block(x, y, w, h, color = ink) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  const wave = Math.round(Math.sin(clock * 0.015) * 2)
  const stride = walking ? Math.round(Math.sin(clock * 0.023) * 2) : 0
  const panic = flying || mood === 'mountain'
  const dizzy = mood === 'spin'
  const blink = clock % 3600 > 3460 || mood === 'light' || mood === 'land'
  const happy = ['hello', 'water', 'glow', 'birds', 'moon'].includes(mood)
  // Legs and arms swing independently of the head.
  for (const side of [-1, 1]) {
    const ankle = 20 + side * (flying ? 5 : 3 + stride)
    const foot = flying ? 23 + side * wave : 25
    block(ankle - 1, 21, 3, foot - 20)
    block(ankle - 1 + (side < 0 ? -1 : 0), foot, 4, 2, dark ? '#c8dcff' : ink)
    const raised = panic || (side === 1 && mood === 'hello')
    const handY = raised ? 14 + side * wave : 20 + side * stride
    block(19 + side * 6, 17, 3, 3)
    block(19 + side * 8, Math.min(handY, 17), 3, Math.abs(handY - 17) + 2)
    block(19 + side * 8, handY, 3, 2, skin)
  }
  block(15, 16, 11, 7)
  block(17, 17, 7, 4, '#faf8f4')
  block(12, 5, 17, 10)
  block(14, 3, 13, 13)
  block(14, 7, 13, 8, skin)
  block(15, 14, 11, 2, skin)
  block(11, 5, 18, 3)
  block(12, 2, 4, 4)
  block(16, 1, 4, 4)
  block(22, 2, 6, 4)
  block(26, 4, 4, 3)
  block(14, 7, 2, 3)
  block(17, 7, 3, 2)
  block(23, 7, 2, 1)
  block(14, 4, 6, 1, '#314564')
  for (const eye of [17, 24]) {
    if (dizzy) {
      for (let i = -1; i <= 1; i++) {
        block(eye + i, 11 + i, 1, 1)
        block(eye - i, 11 + i, 1, 1)
      }
    } else if (blink || happy) {
      block(eye - 1, 11, 3, 1)
      if (happy) block(eye, 10, 1, 1)
    } else block(eye - 1, 10, 2, panic ? 3 : 2)
    block(eye - 2, 13, 3, 1, '#ffab87')
  }
  if (panic) block(19, 13, 3, 3)
  else {
    block(19, 14, 3, 1)
    if (!blink) {
      block(18, 13, 1, 1)
      block(22, 13, 1, 1)
    }
  }
  for (let i = 0; i < 13; i++) {
    const flutter = Math.round(Math.sin(i * 0.49 + clock * 0.009) * i * 0.17)
    block(15 - i, 16 + flutter + (flying ? Math.round(i * 0.4) : 0), 1, 2, scarf)
  }
  block(13, 16, 15, 2, scarf)
  block(14, 17, 3, 2, '#ff9b60')
}
