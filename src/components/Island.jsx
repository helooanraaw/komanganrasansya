import { useEffect, useRef, useState } from 'react'
import { landscape, sprite } from './pixelLandscape'
import { drawSky } from './islandEffects'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const messages = {
  hi: ['Hai, aku Anra!', 'Hi, I’m Anra!'],
  hello: ['Salam dari Bali!', 'Hello from Bali!'],
  lift: ['WAAA! TURUN!', 'AAH! LET GO!'],
  spin: ['PUSIIING!', 'SO DIZZY!'],
  land: ['Hampir saja…', 'That was close…'],
  mountain: ['Awas, erupsi!', 'Run, it’s erupting!'],
  light: ['Silau!', 'So bright!'],
  moon: ['Bintang jatuh!', 'A shooting star!'],
  birds: ['Tunggu aku!', 'Wait for me!'],
  water: ['Ada ikan!', 'A fish!'],
  glow: ['Airnya menyala!', 'The water glows!'],
}

function setup(root, dark, say) {
  const bg = root.querySelector('.scenery')
  const fg = root.querySelector('.weather')
  const ctx = fg.getContext('2d')
  const traveler = root.querySelector('.traveler')
  const avatar = traveler.querySelector('canvas')
  const art = avatar.getContext('2d')
  const birds = root.querySelector('.birds')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const effects = {}
  let elapsed = 0,
    clock = 0,
    last = 0,
    frame,
    visible = false,
    hover = false
  let x = 0.5,
    y = 0,
    turn = 0,
    fall = 0,
    drag = null,
    ground = 0,
    unit = 1,
    width = 0,
    rest = 0
  let anchor = 0.5,
    timeout,
    airborne = false,
    ignoreClick = false
  function schedule() {
    cancelAnimationFrame(frame)
    if (visible) frame = requestAnimationFrame(draw)
  }
  function message(key) {
    if (key === 'lift' || key === 'spin') airborne = true
    else if (airborne) return
    clearTimeout(timeout)
    say(key)
    if (airborne) return
    timeout = setTimeout(() => say('hi'), 2800)
  }
  function react(kind, point) {
    if (kind === 'water') anchor = clamp(point ?? 0.39, 0.26, 0.74)
    effects[kind] = elapsed
    message(kind === 'light' && dark ? 'moon' : kind === 'water' && dark ? 'glow' : kind)
    schedule()
  }
  function draw(time) {
    const dt = Math.min(48, time - last)
    last = time
    const reduced = motion.matches
    elapsed += dt
    if (!reduced) clock += dt
    const active = { anchor }
    for (const [kind, start] of Object.entries(effects)) {
      const t = (elapsed - start) / (kind === 'mountain' ? 2500 : 1900)
      if (t >= 1) delete effects[kind]
      else active[kind] = reduced ? 0.35 : t
    }
    ctx.clearRect(0, 0, fg.width, 110)
    const { bx, by } = drawSky(ctx, fg.width, clock, dark, active, reduced)
    birds.style.left = (bx / fg.width) * 100 + '%'
    birds.style.top = (by / 110) * 100 + '%'
    const scared = active.mountain > 0.09
    const oldX = x
    if (!drag) {
      if (y < 0 && !reduced) {
        fall += dt * 0.002
        y += fall * dt
      }
      if (y >= 0 || reduced) {
        if (airborne) {
          airborne = false
          message('land')
        }
        if (!reduced && fall > 0.45) {
          fall *= -0.28
          y = -0.5
        } else {
          fall = 0
          y = 0
        }
      }
      turn *= reduced ? 0 : Math.exp(-dt * 0.012)
      if (Math.abs(turn) < 0.1) turn = 0
      if (!hover && elapsed > rest && !reduced) {
        const cycle = clamp(((clock % 16000) - 4500) / 8500, 0, 1)
        const target = scared ? 0.65 : 0.5 + Math.sin(cycle * Math.PI * 2) * 0.115
        x += (target - x) * (1 - Math.exp(-dt * (scared ? 0.006 : 0.0025)))
      }
    }
    const lift =
      scared && !drag && !reduced
        ? Math.abs(Math.sin((active.mountain - 0.09) * 40)) *
          Math.sin(((active.mountain - 0.09) * Math.PI) / 0.91) *
          unit *
          6
        : 0
    const left = x * width
    traveler.style.left = left + 'px'
    traveler.style.top = ground + y - lift + 'px'
    traveler.style.setProperty('--bubble', clamp(left, 84, width - 84) - left + 'px')
    avatar.style.transform = 'rotate(' + turn + 'deg)'
    art.clearRect(0, 0, 32, 20)
    art.save()
    art.translate(16, 0)
    if (!drag && oldX > x) art.scale(-1, 1)
    sprite(art, -7, 17, clock, dark, !!drag || scared || Math.abs(oldX - x) > 0.00008)
    art.restore()
    if (!reduced || Object.keys(effects).length || drag) schedule()
  }
  function down(e) {
    if (drag || e.button !== 0) return
    const bounds = root.getBoundingClientRect()
    drag = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: x,
      originY: y,
      dx: 0,
      dy: 0,
      min: root.closest('.opening').getBoundingClientRect().top - bounds.top - ground + 78,
    }
    traveler.setPointerCapture(e.pointerId)
    window.addEventListener('wheel', wheel, { ...options, passive: false })
    ignoreClick = false
    fall = 0
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return
    const dx = e.clientX - drag.startX,
      dy = e.clientY - drag.startY
    if (!ignoreClick && Math.hypot(dx, dy) < 4) return
    if (!ignoreClick) message('lift')
    ignoreClick = true
    x = clamp(drag.originX + dx / width, 32 / width, 1 - 32 / width)
    y = clamp(drag.originY + dy, drag.min, 0)
    const a = Math.atan2(dy - drag.dy, dx - drag.dx)
    if (drag.angle != null) {
      const delta = a - drag.angle
      turn += (Math.atan2(Math.sin(delta), Math.cos(delta)) * 180) / Math.PI + (dx - drag.dx) * 0.55
    } else turn = dx * 0.65
    drag.angle = a
    drag.dx = dx
    drag.dy = dy
    if (!drag.dizzy && Math.abs(turn) > 115) {
      drag.dizzy = true
      message('spin')
    }
    schedule()
  }
  function up(e) {
    if (!drag || e.pointerId !== drag.id) return
    drag = null
    window.removeEventListener('wheel', wheel)
    if (ignoreClick) {
      rest = elapsed + 1800
      turn = (((turn % 360) + 540) % 360) - 180
    }
    schedule()
  }
  function wheel(e) {
    if (!drag) return
    e.preventDefault()
    ignoreClick = true
    turn += Math.sign(e.deltaY) * 35
    message('spin')
    schedule()
  }
  function key(e) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    if (e.key === 'ArrowUp') {
      y = -70
      fall = 0
      turn = 360
      message('lift')
    } else x = clamp(x + (e.key === 'ArrowLeft' ? -0.06 : 0.06), 0.09, 0.91)
    rest = elapsed + 1600
    schedule()
  }
  function click(e) {
    const button = e.target.closest('button')
    if (!button) return
    if (button === traveler) {
      if (!ignoreClick || !e.detail) message('hello')
      ignoreClick = false
    } else if (button.dataset.action) {
      react(
        button.dataset.action,
        e.detail ? (e.clientX - bg.getBoundingClientRect().left) / width : undefined,
      )
    }
  }
  const listeners = new AbortController()
  const options = { signal: listeners.signal }
  root.addEventListener('click', click, options)
  traveler.addEventListener('pointerdown', down, options)
  traveler.addEventListener('pointermove', move, options)
  traveler.addEventListener(
    'pointerenter',
    () => {
      hover = true
    },
    options,
  )
  traveler.addEventListener(
    'pointerleave',
    () => {
      hover = false
    },
    options,
  )
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    traveler.addEventListener(type, up, options)
  traveler.addEventListener('keydown', key, options)

  const size = new ResizeObserver(() => {
    width = bg.clientWidth
    unit = bg.clientHeight / 110
    ground = 97 * unit
    bg.width = fg.width = Math.max(116, Math.round(width / unit))
    bg.height = fg.height = 110
    root.style.setProperty('--unit', unit + 'px')
    root.classList.toggle('compact', bg.width < 280)
    landscape(bg.getContext('2d'), bg.width, 110, dark)
    schedule()
  })
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    schedule()
  })
  size.observe(bg)
  observer.observe(bg)
  motion.addEventListener('change', schedule, options)
  return () => {
    clearTimeout(timeout)
    cancelAnimationFrame(frame)
    observer.disconnect()
    size.disconnect()
    listeners.abort()
  }
}
export default function Island({ prefs: { dark, t } }) {
  const scene = useRef(null)
  const [line, say] = useState('hi')
  useEffect(() => setup(scene.current, dark, say), [dark])
  return (
    <div className="island" ref={scene}>
      <canvas className="scenery" aria-hidden="true" />
      <canvas className="weather" aria-hidden="true" />
      <button className="spot mountain" data-action="mountain" aria-label={t('Gunung', 'Mountain')} />
      <button
        className="spot sky-light"
        data-action="light"
        aria-label={dark ? t('Bulan', 'Moon') : t('Matahari', 'Sun')}
      />
      <button className="spot water" data-action="water" aria-label={t('Danau', 'Lake')} />
      <button className="spot birds" data-action="birds" aria-label={t('Burung', 'Birds')} />
      <button
        className="traveler"
        aria-label={t('Anra, seret atau gunakan tombol panah', 'Anra, drag or use arrow keys')}
      >
        <canvas width="32" height="20" aria-hidden="true" />
        <span data-mood={line} key={line} aria-live="polite">
          {t(...messages[line])}
        </span>
      </button>
    </div>
  )
}
