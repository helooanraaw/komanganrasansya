import Music from '../components/Music'
import { spotifyItem } from '../lib/spotify'
import Disclosure from '../components/Disclosure'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, ArrowUpRight, Menu, X } from 'lucide-react'
import GalleryGrid from '../components/GalleryGrid'
import Portrait from '../components/Portrait'
import Island from '../components/Island.jsx'
import Switches from '../components/Switches'
import { usePreferences } from '../lib/preferences'
import { useChoreography } from '../hooks/useChoreography'
import { useStaggerReveal } from '../hooks/useScrollReveal'
import Cover from '../components/Cover'
import { useCollection } from '../lib/portfolio'
import './portfolio.css'

function RecordList({ title, rows, t }) {
  if (!rows.length) return null
  return (
    <section className="records fade-up">
      <h2>{title}</h2>
      <div>
        {rows.map((item) => {
          const start = item.start_date?.slice(0, 4)
          const end = item.is_current ? t('sekarang', 'present') : item.end_date?.slice(0, 4)
          const summary = (
            <>
              <div>
                <h3>{item.title}</h3>
                <p>{item.organization}</p>
              </div>
              <span>
                {item.period ||
                  (!end && item.title.includes(start)
                    ? ''
                    : [start, end !== start && end].filter(Boolean).join(' – '))}
              </span>
            </>
          )
          return item.description ? (
            <Disclosure key={item.id || item.title} label={summary}>
              {item.description}
            </Disclosure>
          ) : (
            <div className="record" key={item.id || item.title}>
              {summary}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Work({ projects, t }) {
  return (
    <section className="block-space" id="proyek">
      <h2 className="fade-up">{t('Proyek pilihan', 'Selected work')}</h2>
      <div className="works">
        {projects.map((item, i) => {
          return (
            <Link
              viewTransition
              className="work fade-up"
              key={item.id}
              to={'/project/' + item.id}
              state={{ item: item.original || item }}
              style={{ '--hover': item.hover_color || 'var(--accent)' }}
            >
              <div className={'art art-' + (i % 5)}>
                <Cover item={item} />
              </div>
              <div className="caption">
                <h3>{item.title}</h3>
                <ArrowUpRight />
              </div>
              <p>{item.role}</p>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

export default function Home() {
  const prefs = usePreferences()
  const { t, en, dark } = prefs
  const [profile] = useCollection('profile', en)
  const tracks = useCollection('music_tracks', false)
  const music = spotifyItem(profile?.spotify_url)
  useChoreography()
  const projects = useCollection('projects', en)
  const experiences = useCollection('experiences', en)
  const awards = useCollection('achievements', en)
  const photos = useCollection('gallery', en)
  const portraits = useCollection('profile_images', en)
  const skills = useCollection('skills', en)
  const [open, setOpen] = useState(false)
  const reveal = useStaggerReveal()
  return (
    <main className="folio" data-theme={dark ? 'dark' : 'light'} ref={reveal} id="atas">
      <div className="opening">
        <div className="wrap">
          <header
            onKeyDown={(e) => {
              if (e.key === 'Escape') setOpen(false)
            }}
          >
            <Link className="brand" viewTransition replace to="/">
              Anra
            </Link>
            <nav className={open ? 'opened' : ''} onClick={() => setOpen(false)}>
              {!!projects.length && <a href="#proyek">{t('Proyek', 'Work')}</a>}
              <a href="#tentang">{t('Tentang', 'About')}</a>
              {!!(experiences.length || awards.length) && (
                <a href="#pengalaman">{t('Pengalaman', 'Experience')}</a>
              )}
              {!!photos.length && (
                <Link viewTransition to="/gallery">
                  {t('Galeri', 'Gallery')}
                </Link>
              )}
              <a href="#kontak">
                {t('Kontak', 'Contact')}
                <ArrowUpRight size={16} />
              </a>
            </nav>
            <Switches prefs={prefs} />
            <button
              className="menu"
              aria-expanded={open}
              aria-label="Menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </header>
        </div>
        <section className="intro">
          <div className="lead">
            <h1>
              <span>Komang</span> <span>Anrasansya</span>
            </h1>
            <p key={en}>{profile?.intro}</p>
          </div>
          <Island key={String(dark)} prefs={prefs} />
        </section>
      </div>
      <div className="content-sheet">
        <div className="wrap">
          {!!projects.length && <Work t={t} projects={projects} />}
          <section id="tentang" className="bio block-space fade-up">
            <Portrait photos={portraits} t={t} />
            <div>
              <h2>{t('Tentang saya', 'About me')}</h2>
              {profile?.bio
                ?.split(/\n+/)
                .filter(Boolean)
                .map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              {!!skills.length && (
                <Disclosure label={t('Teknologi yang saya gunakan', 'Tools I use')}>
                  {skills.map((s) => s.name).join(' · ')}
                </Disclosure>
              )}
              <a href="/CVAnra.pdf" target="_blank" rel="noreferrer">
                {t('Lihat CV', 'View résumé')} <ArrowUpRight size={18} />
              </a>
            </div>
          </section>
          <div id="pengalaman">
            <RecordList t={t} title={t('Pengalaman', 'Experience')} rows={experiences} />
            <RecordList t={t} title={t('Pencapaian', 'Achievements')} rows={awards} />
          </div>
          {!!photos.length && (
            <section id="galeri" className="block-space">
              <div className="gallery-heading fade-up">
                <h2>{t('Galeri', 'Gallery')}</h2>
                <Link viewTransition to="/gallery">
                  {t('Lihat semua', 'View all')} <ArrowUpRight size={18} />
                </Link>
              </div>
              <GalleryGrid t={t} photos={photos.slice(0, 4)} />
            </section>
          )}
          <Music tracks={tracks} item={music} t={t} />
        </div>
      </div>
      <footer id="kontak">
        <div className="wrap">
          <a className="mail" href="mailto:komanganrasansya21@gmail.com">
            {t('Hubungi saya', 'Get in touch')} <ArrowUpRight />
          </a>
          <div className="socials">
            <a href="https://github.com/helooanraaw">GitHub</a>
            <a href="https://www.linkedin.com/in/komanganrasansya">LinkedIn</a>
            <a href="https://www.instagram.com/kmnganrasansy_">Instagram</a>
            <a href="https://wa.me/6285792288058">WhatsApp</a>
            {music && <a href={music.url}>Spotify</a>}
            <Link viewTransition replace to="/" aria-label={t('Kembali ke atas', 'Back to top')}>
              <ArrowUp />
            </Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
