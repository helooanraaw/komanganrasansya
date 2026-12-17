import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Switches from '../components/Switches'
import GalleryGrid from '../components/GalleryGrid'
import { usePreferences } from '../lib/preferences'
import { useCollection } from '../lib/portfolio'
import { useStaggerReveal } from '../hooks/useScrollReveal'

export default function Gallery() {
  const prefs = usePreferences()
  const { en, t, dark } = prefs
  const photos = useCollection('gallery', en)
  const reveal = useStaggerReveal()
  return (
    <main className="folio gallery-page" data-theme={dark ? 'dark' : 'light'} ref={reveal}>
      <div className="wrap">
        <header className="detailbar">
          <Link viewTransition to="/">
            <ArrowLeft />
            {t('Beranda', 'Home')}
          </Link>
          <Switches prefs={prefs} />
        </header>
        <h1>{t('Galeri', 'Gallery')}</h1>
        {photos.length ? (
          <GalleryGrid photos={photos} t={t} />
        ) : (
          <p>{t('Belum ada foto.', 'No photos yet.')}</p>
        )}
      </div>
    </main>
  )
}
