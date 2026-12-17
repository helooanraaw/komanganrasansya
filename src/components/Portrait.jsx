import { responsivePhoto } from '../lib/imageUtils'
import { useEffect, useId, useRef, useState } from 'react'

import PortraitLens from './PortraitLens'
import backup from '../assets/images/portrait.webp'

function Print({ variant }) {
  return (
    <div className={'portrait-print print-' + variant} aria-hidden="true">
      {variant === 0 ? (
        <span>Anra</span>
      ) : variant === 1 ? (
        <svg viewBox="0 0 400 500">
          <g fill="#24569b" className="petals">
            {[0, 72, 144, 216, 288].map((angle) => (
              <path
                key={angle}
                transform={'rotate(' + angle + ' 83 142)'}
                d="M83 142C24 101 -20 13 47 -17C110 -48 166 19 115 80Q88 110 83 142"
              />
            ))}
          </g>
          <circle cx="83" cy="142" r="19" fill="#ef623c" />
          <path
            fill="#ef623c"
            d="M411 445C254 389 239 268 301 207C357 152 367 86 353 36C437 97 405 181 356 244C413 219 451 176 461 135Z"
          />
          <path fill="#143866" d="M-10 528V304Q37 331 77 427Q68 322 109 282Q105 396 207 510Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 400 500">
          <circle cx="309" cy="111" r="64" fill="#ff8958" className="portrait-sun" />
          <g fill="#ffdfb9" className="portrait-birds">
            <path d="M38 113q15-7 29 1 3-15 24-21-17 12-20 31-15-11-33-11Z" />
            <path d="M94 73q11-6 19-3 4-9 14-12-10 9-11 18-12-5-22-3Z" />
          </g>
          <path
            fill="#48678d"
            d="M0 255 73 207 114 192 151 161 236 211 331 148 345 151 400 120V500H0Z"
          />
          <path fill="#284469" d="M0 187Q58 194 121 250L281 225Q362 211 400 167V500H0Z" />
          <path fill="#132440" d="M0 225Q40 223 110 277L318 248 400 211V500H0Z" />
          <path fill="#6386a4" d="M0 301H400V500H0Z" />
          <g fill="#ffb584" className="glints">
            <path d="M248 306h117l-44 4Zm28 12h108l-70 5Zm-20 15h88l-16 4Zm39 13h91l-34 4Zm-37 20h104l-62 4Z" />
          </g>
          <path fill="#11203a" d="M0 312Q134 315 140 398Q280 441 400 368V500H0Z" />
        </svg>
      )}
    </div>
  )
}

export default function Portrait({ photos, t }) {
  const [index, setIndex] = useState(0)
  const [edition, setEdition] = useState(0)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState([])
  const node = useRef(null)
  const clipId = useId()
  const start = useRef(null)
  const urls = photos.map((photo) => photo.image_url).filter((src) => src && !failed.includes(src))
  if (!urls.length && !failed.includes(backup)) urls.push(backup)
  const count = urls.length
  const slides = count === 1 ? 3 : count
  const active = count ? index % count : 0
  const shift = (step) => {
    if (!count) return
    if (count === 1) setEdition((i) => (i + 3 + step) % 3)
    else setIndex((i) => (i + count + step) % count)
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
  function click(event) {
    if (!count) return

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
          (count <= 1
            ? t('Ganti gaya potret', 'Change portrait style')
            : t('Foto berikutnya', 'Next portrait')) +
          ' (' +
          ((count === 1 ? edition : active) + 1) +
          '/' +
          slides +
          ')'
        }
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
        <PortraitLens target={node} id={clipId} />
        <div className="portrait-scene">
          <Print key={count === 1 ? edition : active} variant={count === 1 ? edition : active % 3} />
          {urls.map((src, i) => (
            <div
              key={src}
              className={'portrait-frame frame-' + (count === 1 ? edition : i % 3)}
              aria-hidden={i !== active}
              data-active={i === active}
            >
              <img
                className="mono"
                {...responsivePhoto(src, '(max-width:700px) 92vw, 40vw')}
                alt="I Nyoman Anrasansya Dharma Putra"
                loading="lazy"
                draggable={false}
                onError={(e) => {
                  if (e.currentTarget.hasAttribute('srcset')) {
                    e.currentTarget.removeAttribute('srcset')
                    e.currentTarget.src = src
                  } else setFailed((v) => [...v, src])
                }}
              />
              <div className="lens" style={{ clipPath: 'url(#' + clipId + ')' }}>
                <img
                  {...responsivePhoto(src, '(max-width:700px) 92vw, 40vw')}
                  alt=""
                  loading="lazy"
                  draggable={false}
                />
              </div>
            </div>
          ))}
        </div>
      </button>
    </div>
  )
}
