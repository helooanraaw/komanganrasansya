import { useEffect, useRef, useState } from 'react'

export default function Portrait({ photos, t }) {
  const [index, setIndex] = useState(0)
  const [color, setColor] = useState(false)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState([])
  const node = useRef(null)
  const start = useRef(null)
  const urls = photos.map((photo) => photo.image_url).filter((src) => src && !failed.includes(src))
  const count = urls.length
  const active = count ? index % count : 0
  const shift = (step) => {
    if (!count) return
    setIndex((i) => (i + count + step) % count)
  }
  useEffect(() => {
    if (count < 2 || paused) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const timer = setInterval(() => {
      if (motion.matches || document.hidden || node.current.matches(':hover,:focus-visible')) return
      const rect = node.current.getBoundingClientRect()
      if (rect.bottom > 0 && rect.top < innerHeight) setIndex((i) => (i + 1) % count)
    }, 5500)
    return () => clearInterval(timer)
  }, [count, paused])
  function follow(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--x', event.clientX - box.left + 'px')
    event.currentTarget.style.setProperty('--y', event.clientY - box.top + 'px')
  }
  function click(event) {
    if (!count) return
    if (count === 1) {
      setColor(!color)
      return
    }
    setPaused(true)
    shift(event.detail && start.current != null && event.clientX - start.current > 35 ? -1 : 1)
  }
  return (
    <div className="portrait">
      <button
        ref={node}
        className="photo"
        disabled={!count}
        aria-label={
          count <= 1
            ? t('Tampilkan foto berwarna', 'Show color portrait')
            : t('Foto berikutnya', 'Next portrait') + ' (' + (active + 1) + '/' + count + ')'
        }
        aria-pressed={count === 1 ? color : undefined}
        onPointerMove={follow}
        onPointerDown={(e) => {
          start.current = e.clientX
        }}
        onClick={click}
        onKeyDown={(e) => {
          if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault()
            shift(e.key === 'ArrowLeft' ? -1 : 1)
            setPaused(true)
          }
        }}
        onBlur={() => setPaused(false)}
        onPointerLeave={() => setPaused(false)}
      >
        <span aria-hidden="true">Anra</span>
        {urls.map((src, i) => (
          <div
            key={src}
            className={'portrait-frame frame-' + (i % 3)}
            aria-hidden={i !== active}
            data-active={i === active}
          >
            <img
              className="mono"
              src={src}
              alt="I Nyoman Anrasansya Dharma Putra"
              loading="lazy"
              draggable={false}
              onError={() => setFailed((v) => [...v, src])}
            />
            <img className="lens" src={src} alt="" loading="lazy" draggable={false} />
          </div>
        ))}
      </button>
    </div>
  )
}
