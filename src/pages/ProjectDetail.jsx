import { responsivePhoto } from '../lib/imageUtils'
import Cover from '../components/Cover'
import Switches from '../components/Switches'
import { usePreferences, translate } from '../lib/preferences'
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { projectCover, isVideo } from '../lib/portfolio'

export default function ProjectDetail() {
  const prefs = usePreferences()
  const { t, en, dark } = prefs
  const { id } = useParams()
  const { state } = useLocation()
  const [result, setResult] = useState(null)
  useEffect(() => {
    if (!supabase) return
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 7000)
    let active = true
    supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .abortSignal(controller.signal)
      .maybeSingle()
      .then(({ data, error }) => {
        clearTimeout(timeout)
        if (active) setResult({ id, data, error })
      })
    return () => {
      active = false
      clearTimeout(timeout)
      controller.abort()
    }
  }, [id])
  const response = result?.id === id ? result : null
  const raw =
    response && !response.error ? response.data : state?.item?.id === id && state.item
  const item = translate(raw, en)
  const media = item
    ? [...new Set([projectCover(item), ...(item.gallery_images || [])].filter(Boolean))]
    : []
  return (
    <main className="folio detail" data-theme={dark ? 'dark' : 'light'}>
      <div className="wrap">
        <div className="detailbar">
          <Link viewTransition to="/#proyek">
            <ArrowLeft size={18} /> {t('Semua proyek', 'All projects')}
          </Link>
          <Switches prefs={prefs} />
        </div>
        {!item ? (
          <p role="status">
            {!supabase || response?.error
              ? t(
                  'Proyek tidak dapat dimuat. Coba lagi nanti.',
                  'Unable to load the project. Try again later.',
                )
              : response
                ? t('Proyek tidak ditemukan.', 'Project not found.')
                : t('Memuat proyek…', 'Loading project…')}
          </p>
        ) : (
          <>
            <h1>{item.title}</h1>
            <div className="brief">
              <p>{item.description}</p>
              <div>
                <h3>{item.role}</h3>
                <p>{item.tech_stack?.join(' · ')}</p>
                {[
                  [item.demo_link, t('Buka demo', 'Open demo')],
                  [item.repo_link, t('Kode sumber', 'Source code')],
                ].map(
                  ([url, label]) =>
                    /^https?:\/\//i.test(url) && (
                      <a key={label} href={url} rel="noreferrer" target="_blank">
                        {label}
                        <ArrowUpRight size={18} />
                      </a>
                    ),
                )}
              </div>
            </div>
            {item.long_description && <p className="story">{item.long_description}</p>}
            {!media.length && (
              <div className="art">
                <Cover item={item} />
              </div>
            )}
            {media.map((src) =>
              isVideo(src) ? (
                <video controls playsInline key={src} src={src} />
              ) : (
                <img key={src} {...responsivePhoto(src, '92vw')} alt={item.title} loading="lazy" />
              ),
            )}
          </>
        )}
      </div>
    </main>
  )
}
