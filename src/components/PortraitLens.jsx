import { useEffect, useRef } from 'react'

// Only the boundary of the colour layer changes. Both photographs stay aligned.
const outline =
  Array.from({ length: 128 }, (_, i) => {
    const angle = (i * Math.PI) / 64
    const radius = 1 + 0.105 * Math.sin(7 * angle) + 0.045 * Math.sin(4 * angle + 0.8)
    return (
      (i ? 'L' : 'M') +
      (radius * Math.cos(angle)).toFixed(4) +
      ' ' +
      (radius * Math.sin(angle)).toFixed(4)
    )
  }).join('') + 'Z'

export default function PortraitLens({ target, id }) {
  const edge = useRef(null)
  useEffect(() => {
    const button = target.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      size = 0,
      goal = 0,
      frame = 0,
      last = 0
    function draw(now) {
      const amount = motion.matches ? 1 : 1 - Math.exp(-Math.min(50, now - last) / 70)
      last = now
      x += (tx - x) * amount
      y += (ty - y) * amount
      size += (goal - size) * amount
      if (Math.abs(goal - size) < 0.003) size = goal
      edge.current.setAttribute(
        'transform',
        `translate(${x} ${y}) scale(${size * 0.29} ${size * 0.232}) rotate(${motion.matches ? 0 : 20 * (1 - size) + x * 18})`,
      )
      frame =
        size !== goal || (goal && Math.abs(tx - x) + Math.abs(ty - y) > 0.001)
          ? requestAnimationFrame(draw)
          : 0
    }
    function move(e) {
      if (e.pointerType !== 'mouse' && !e.buttons) return
      const rect = button.getBoundingClientRect()
      tx = (e.clientX - rect.left) / rect.width
      ty = (e.clientY - rect.top) / rect.height
      if (!size) {
        x = tx
        y = ty
      }
      goal = 1
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function leave() {
      goal = 0
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function release(e) {
      if (e.pointerType !== 'mouse') leave()
    }
    const events = {
      pointerenter: move,
      pointermove: move,
      pointerdown: move,
      pointerleave: leave,
      pointerup: release,
      pointercancel: leave,
    }
    for (const [name, fn] of Object.entries(events)) button.addEventListener(name, fn)
    return () => {
      cancelAnimationFrame(frame)
      for (const [name, fn] of Object.entries(events)) button.removeEventListener(name, fn)
    }
  }, [target])
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
      <clipPath id={id} clipPathUnits="objectBoundingBox">
        <path ref={edge} transform="scale(0)" d={outline} />
      </clipPath>
    </svg>
  )
}
