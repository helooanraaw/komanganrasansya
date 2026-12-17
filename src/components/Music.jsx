import TrackPlayer, { LyricRoll } from './TrackPlayer'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { lyricsFor, trackInfo } from '../lib/listening'

function Lyrics({ play, t }) {
  const [info, setInfo] = useState(null)
  const [lyrics, setLyrics] = useState(null)
  const [offset, setOffset] = useState(null)
  const [failed, setFailed] = useState(false)
  const [retry, setRetry] = useState(0)
  const { id, duration } = play
  // Spotify sends coarse position updates. Interpolate only up to the next expected tick.
  const [clock, tick] = useState(0)
  useEffect(() => {
    if (!play.running || !lyrics?.lines.length) return
    const timer = setInterval(() => tick(performance.now()), 100)
    return () => clearInterval(timer)
  }, [play.running, lyrics])
  const position = play.position + (play.running ? Math.min(1200, Math.max(0, clock - play.at)) : 0)
  useEffect(() => {
    const request = new AbortController()
    async function load() {
      try {
        const data = await trackInfo(id, request.signal)
        if (request.signal.aborted) return
        setInfo(data)
        const words = await lyricsFor(data, request.signal)
        if (!request.signal.aborted) setLyrics(words)
      } catch {
        if (!request.signal.aborted) setFailed(true)
      }
    }
    load()
    return () => request.abort()
  }, [id, retry])
  const preview = info && duration > 0 && (!info.duration || duration < info.duration * 1000 - 5000)
  const manual = preview && offset === null
  const lines = lyrics?.lines || []
  const active = manual ? -1 : lines.findLastIndex((line) => line.time <= position + (offset || 0))
  return (
    <div className="songbook">
      {info && (
        <a
          className="record-title"
          href={'https://open.spotify.com/track/' + id}
          target="_blank"
          rel="noreferrer"
        >
          {info.cover && <img src={info.cover} alt="" width="76" height="76" />}
          <div>
            <h3>{info.title}</h3>
            <p>{info.artist}</p>
          </div>
        </a>
      )}
      {failed ? (
        <button
          onClick={() => {
            setFailed(false)
            setRetry((n) => n + 1)
          }}
        >
          {t('Lirik gagal dimuat. Coba lagi', 'Could not load lyrics. Retry')}
        </button>
      ) : !lyrics ? (
        <p role="status">{t('Memuat lagu…', 'Loading track…')}</p>
      ) : lines.length ? (
        <>
          {preview && (
            <p className="sync-hint">
              {manual ? (
                t(
                  'Ketuk baris yang terdengar untuk menyelaraskan cuplikan.',
                  'Tap the line you hear to sync the preview.',
                )
              ) : (
                <button onClick={() => setOffset(null)}>
                  {t('Atur ulang sinkronisasi', 'Reset timing')}
                </button>
              )}
            </p>
          )}
          <LyricRoll
            lines={lines}
            active={active}
            manual={manual}
            t={t}
            onLine={preview ? (time) => setOffset(time - position) : undefined}
          />
        </>
      ) : (
        <div className="verses" tabIndex={0}>
          {lyrics.plain ||
            t('Lirik belum tersedia untuk lagu ini.', 'Lyrics unavailable for this track.')}
        </div>
      )}
    </div>
  )
}
function Player({ item, t }) {
  const frame = useRef(null)
  const [play, setPlay] = useState(null)
  useLayoutEffect(() => {
    // Only this specific Spotify frame may announce playback or request an acknowledgement.
    const origin = 'https://open.spotify.com'
    function receive(event) {
      const source = frame.current?.contentWindow
      if (!source || event.origin !== origin || event.source !== source) return
      const { type, payload } = event.data || {}
      if (type === 'ready') {
        source.postMessage({ command: 'load_complete_ack' }, origin)
        return
      }
      if (type !== 'playback_started' && type !== 'playback_update') return
      const id = /^spotify:track:([a-zA-Z0-9]{22})$/.exec(payload?.playingURI)?.[1]
      if (!id) return
      const at = performance.now()
      if (type === 'playback_started') {
        setPlay((old) => (old?.id === id ? old : { id, position: 0, duration: 0, running: false, at }))
        return
      }
      const { position, duration, isPaused, isBuffering } = payload
      if (!Number.isFinite(position) || !Number.isFinite(duration) || typeof isPaused !== 'boolean')
        return
      setPlay((old) => {
        if (isPaused && duration > 0 && position >= duration) return null
        if (isPaused || isBuffering)
          return old?.id === id ? { ...old, position, duration, running: false, at } : null
        return { id, position, duration, running: true, at }
      })
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [])
  return (
    <div className={'listening' + (play ? ' playing' : '')}>
      <div className="sleeve">
        <div className="vinyl" aria-hidden="true" />
        <iframe
          ref={frame}
          title={t('Pemutar Spotify', 'Spotify player')}
          src={item.embed + '?utm_source=iframe-api'}
          loading="lazy"
          height={item.type === 'track' ? 200 : 420}
          width="100%"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
      {play && <Lyrics key={play.id} play={play} t={t} />}
    </div>
  )
}
export default function Music({ item, tracks, t }) {
  if (tracks.length) return <TrackPlayer tracks={tracks} t={t} />
  if (!item) return null
  return (
    <section className="music block-space fade-up" aria-labelledby="music-title">
      <div className="music-heading">
        <h2 id="music-title">{t('Musik favorit', 'On repeat')}</h2>
        <a href={item.url} target="_blank" rel="noreferrer">
          {t('Buka di Spotify', 'Open in Spotify')} <ArrowUpRight size={18} />
        </a>
      </div>
      <Player key={item.uri} item={item} t={t} />
    </section>
  )
}
