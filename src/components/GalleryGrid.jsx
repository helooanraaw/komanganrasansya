import { responsivePhoto } from '../lib/imageUtils'
import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'

export default function GalleryGrid({ photos, t }) {
  const dialog = useRef(null)
  const [index, setIndex] = useState(null)
  const photo = photos[index] ?? photos[0]
  function step(delta) {
    setIndex((i) => (i + delta + photos.length) % photos.length)
  }
  return (
    <>
      {Array.from({ length: Math.ceil(photos.length / 4) }, (_, group) => (
        <div className={'mosaic' + (group % 2 ? ' mirrored' : '')} key={group}>
          {photos.slice(group * 4, group * 4 + 4).map((item, i) => (
            <button
              className="fade-up"
              key={item.id || item.image_url}
              onClick={() => {
                setIndex(group * 4 + i)
                dialog.current.showModal()
              }}
            >
              <img
                loading="lazy"
                {...responsivePhoto(item.image_url, '(max-width:700px) 92vw, 54vw')}
                alt={item.title}
              />
              <span>
                <Plus />
              </span>
            </button>
          ))}
        </div>
      ))}
      <dialog
        ref={dialog}
        aria-label={t('Galeri foto', 'Photo gallery')}
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') step(-1)
          if (e.key === 'ArrowRight') step(1)
        }}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <button aria-label={t('Tutup', 'Close')} onClick={() => dialog.current.close()}>
          <X />
        </button>
        {index !== null && photo && (
          <figure key={photo.id || photo.image_url}>
            <img
              {...responsivePhoto(photo.image_url, '(max-width:760px) 92vw, 65vw')}
              alt={photo.title}
            />
            <figcaption aria-live="polite" tabIndex={0}>
              <h2>{photo.title}</h2>
              {photo.description && <p>{photo.description}</p>}
            </figcaption>
          </figure>
        )}
        {photos.length > 1 && (
          <div>
            <button aria-label={t('Sebelumnya', 'Previous')} onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <span>
              {photos.indexOf(photo) + 1} / {photos.length}
            </span>
            <button aria-label={t('Berikutnya', 'Next')} onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </dialog>
    </>
  )
}
