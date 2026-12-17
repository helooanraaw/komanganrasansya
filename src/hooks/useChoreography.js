import { useEffect } from 'react'
import { scroll } from 'motion'

export function useChoreography() {
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let clean = []
    function sync() {
      clean.forEach((cancel) => cancel())
      clean = []
      if (media.matches) return
      const intro = document.querySelector('.opening')
      const title = document.querySelector('.lead')
      const sheet = document.querySelector('.content-sheet')
      clean.push(
        scroll(
          (progress) => {
            title.style.setProperty('--split', Math.min(1, progress * 1.3))
            title.style.opacity = String(Math.max(0, 1 - progress * progress * 2.3))
            intro.style.setProperty('--overlap', progress * intro.offsetHeight * 0.46 + 'px')
            sheet.style.setProperty(
              '--curve',
              Math.sin(progress * Math.PI) * Math.min(65, innerWidth * 0.08) + 'px',
            )
          },
          { target: intro, offset: ['start start', 'end start'] },
        ),
      )
      clean.push(() => {
        title.style.removeProperty('--split')
        intro.style.removeProperty('--overlap')
        sheet.style.removeProperty('--curve')
        title.style.opacity = ''
      })
      const projects = document.querySelector('#proyek')
      if (projects)
        clean.push(
          scroll(
            (progress) => {
              projects.style.setProperty(
                '--stagger',
                (0.5 - progress) * Math.min(140, innerWidth * 0.1) + 'px',
              )
              projects.style.setProperty('--turn', String((progress - 0.5) * 105) + 'deg')
            },
            { target: projects, offset: ['start end', 'end start'] },
          ),
        )
      const gallery = document.querySelector('#galeri')
      if (gallery)
        clean.push(
          scroll(
            (progress) => {
              gallery.style.setProperty('--shift', (progress - 0.5) * 124 + 'px')
            },
            { target: gallery, offset: ['start end', 'end start'] },
          ),
        )
    }
    sync()
    media.addEventListener('change', sync)
    return () => {
      clean.forEach((cancel) => cancel())
      media.removeEventListener('change', sync)
    }
  }, [])
}
