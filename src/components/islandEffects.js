const tau = Math.PI * 2
const fract = (n) => n - Math.floor(n)
const random = (i) => fract(Math.sin(i * 121.5 + 92) * 9753)
const round = Math.round
export function drawSky(ctx, w, clock, dark, effects, reduced) {
  const dot = (x, y, c, s = 1) => {
    ctx.fillStyle = c
    ctx.fillRect(round(x), round(y), s, s)
  }
  const glint = (x, y, c) => {
    dot(x, y, c)
    dot(x - 1, y, c)
    dot(x + 1, y, c)
    dot(x, y - 1, c)
    dot(x, y + 1, c)
  }
  const pale = dark ? '#cffaff' : '#ffffff'
  const bright = dark ? '#71d6ff' : '#2252eb'
  const ember = dark ? '#ff915c' : '#f14b20'
  const ink = dark ? '#91b4fb' : '#365699'
  const bx = w * (0.48 + Math.sin(clock * 0.00042) * 0.058)
  const by = 46 + Math.sin(clock * 0.001) * 3
  const flight = effects.birds
  const spread = flight == null ? 0 : Math.sin(flight * Math.PI)
  for (let i = -1; i <= 1; i++) {
    const x = bx + i * (10 + spread * 15) + spread * 14
    const y = by + Math.abs(i) * 3 - spread * (17 + i * 4)
    const flap = round(Math.sin(clock * 0.005 + i + spread * 15))
    dot(x, y, ink)
    for (let k = 1; k <= 2; k++) {
      dot(x - k, y + flap, ink)
      dot(x + k, y + flap, ink)
    }
  }
  for (const [kind, t] of Object.entries(effects)) {
    if (kind === 'anchor') continue
    const peak = w * 0.32,
      compact = w < 280,
      sun = w * (compact ? 0.6 : 0.715)
    ctx.globalAlpha = Math.min(1, t * 8, (1 - t) * 4)
    if (kind === 'mountain') {
      if (t < 0.18) {
        const pulse = Math.sin((Math.PI * t) / 0.18)
        ctx.globalAlpha = pulse
        for (let i = -2; i <= 2; i++) {
          const angle = i * 0.56
          const distance = 2 + pulse * 4
          dot(peak + Math.sin(angle) * distance, 21 - Math.cos(angle) * distance, ember)
        }
      }
      for (let i = 0; i < 18; i++) {
        const p = (t - i * 0.025) / 0.63
        if (p < 0 || p > 1) continue
        ctx.globalAlpha = Math.min(1, p * 8, (1 - p) * 5, (1 - t) * 4)
        const y = 24 - p * 17
        const x = peak + (random(i) - 0.5) * (6 + p * 16) + p * 5
        const radius = 1 + round(p * 5)
        for (let j = -radius; j <= radius; j++) {
          const size = round(Math.sqrt(radius * radius - j * j))
          ctx.fillStyle = dark ? (i % 2 ? '#3957a2' : '#5375b5') : i % 2 ? '#97b5ea' : '#7c9bdd'
          ctx.fillRect(round(x) - size, round(y + j), size * 2 + 1, 1)
        }
      }
      for (let i = 0; i < 52; i++) {
        const p = (t - 0.09 - random(i) * 0.48) * 2
        if (p < 0 || p > 1) continue
        ctx.globalAlpha = Math.min(1, p * 12, (1 - p) * 6, (1 - t) * 4)
        const x = peak + (random(i + 2) - 0.5) * p * 55
        const y = 24 - (49 + random(i + 8) * 39) * p + 92 * p * p
        if (y < 24 + Math.abs(x - peak) * 0.72) dot(x, y, i % 3 ? ember : '#ffd078', i % 4 ? 1 : 2)
      }
    }
    if (kind === 'light') {
      const edge = compact ? 12 : 18
      const wave = Math.min(1, t * 2)
      const r = edge + 14 * wave * (2 - wave)
      ctx.globalAlpha = Math.sin(wave * Math.PI) * 0.8
      for (let a = 0; a < tau; a += 0.025) dot(sun + r * Math.cos(a), 29 + r * Math.sin(a), dark ? pale : '#ffb286')
      ctx.globalAlpha = Math.min(1, t * 6, (1 - t) * 4)
      if (dark) {
        for (let i = 0; i < 6; i++) {
          const p = (t - 0.06 - i * 0.095) * 2
          if (p < 0 || p > 1) continue
          ctx.globalAlpha = Math.min(1, p * 8, (1 - p) * 5, (1 - t) * 5)
          const x = w * (0.05 + random(i) * 0.86) - p * 37
          const y = p * 32 + random(i + 2) * 9
          for (let k = 0; k < 9; k++) dot(x + k, y - k, k < 4 ? pale : bright)
          glint(x, y, pale)
        }
      } else {
        for (let i = 0; i < 16; i++) {
          const a = (tau * i) / 16 + t * 0.6
          const growth = Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 0.65
          const radius = edge + 1 + growth * 5
          for (let k = 0; k < Math.round(growth * (i % 2 ? 3 : 7)); k++)
            dot(sun + (radius + k) * Math.cos(a), 29 + (radius + k) * Math.sin(a), ember)
        }
      }
    }
    if (kind === 'water') {
      const x = effects.anchor * w
      for (let i = 0; i < 4; i++) {
        const p = fract(t + i * 0.25)
        for (let a = 0; a < tau; a += 0.055)
          dot(x + Math.cos(a) * p * 25, 92 + Math.sin(a) * p * 6, i % 2 ? bright : pale)
      }
      for (let i = 0; i < 14; i++) {
        const p = fract(t * 1.6 + random(i))
        dot(x + (random(i + 1) - 0.5) * p * 32, 92 - 55 * p * (1 - p), pale, 2)
      }
      const leap = Math.sin(Math.PI * t)
      const fx = x + (t - 0.5) * 30,
        fy = 91 - leap * 13
      for (let i = -2; i <= 2; i++) dot(fx + i, fy, bright, 2)
      dot(fx - 4, fy - 1, bright, 2)
      dot(fx - 4, fy + 2, bright, 2)
      dot(fx + 2, fy, pale)
      if (dark) glint(fx, fy - 4, pale)
    }
    if (kind === 'birds') {
      for (let i = 0; i < 7; i++) dot(bx + random(i) * 30 - 15, by + random(i + 4) * 10 + t * 19, bright)
      if (!reduced) for (let i = 0; i < 3; i++) glint(bx + i * 9 - 8, by - spread * 9 + i * 4, pale)
    }
    ctx.globalAlpha = 1
  }
  return { bx, by }
}
