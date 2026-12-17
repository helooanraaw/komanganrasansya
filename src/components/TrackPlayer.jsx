import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Disc3,
  ListMusic,
  Captions,
} from 'lucide-react'
import { responsivePhoto } from '../lib/imageUtils'
import { timedLines } from '../lib/listening'
import './tracks.css'

const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')
export function LyricRoll({ lines, active, onLine, t, manual = false }) {
  const box = useRef(null)
  const [reading, setReading] = useState(false)
  const timer = useRef()
  function browse() {
    setReading(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setReading(false), 3200)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useLayoutEffect(() => {
    const node = box.current
    if (reading || manual) return
    const row = node.children[Math.max(active, 0)]
    if (!row) return
    let frame
    const center = () => row.offsetTop - (node.clientHeight - row.offsetHeight) / 2
    const from = node.scrollTop
    const distance = center() - from
    const start = performance.now()
    const duration = Math.min(660, 420 + Math.abs(distance) * 0.9)
    function move(now) {
      const x = Math.min(1, Math.max(0, (now - start) / duration))
      const eased = 1 - (1 - x) ** 4 * (1 + 4 * x)
      node.scrollTop = from + distance * eased
      if (x < 1) frame = requestAnimationFrame(move)
    }
    if (
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      Math.abs(distance) > node.clientHeight * 1.5
    )
      node.scrollTop = center()
    else frame = requestAnimationFrame(move)
    let width = node.clientWidth,
      height = node.clientHeight,
      rowHeight = row.offsetHeight
    const observer = new ResizeObserver(() => {
      if (width === node.clientWidth && height === node.clientHeight && rowHeight === row.offsetHeight)
        return
      width = node.clientWidth
      height = node.clientHeight
      rowHeight = row.offsetHeight
      cancelAnimationFrame(frame)
      node.scrollTop = center()
    })
    observer.observe(node)
    observer.observe(row)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [active, reading, manual, lines])
  return (
    <div
      className={'verses lyric-roll' + (reading || manual ? ' browsing' : '')}
      ref={box}
      aria-label={t('Lirik', 'Lyrics')}
      tabIndex={0}
      onWheel={browse}
      onTouchMove={browse}
      onKeyDown={(e) => {
        if (['ArrowUp', 'ArrowDown', 'PageDown', 'PageUp', 'Tab', 'Home', 'End'].includes(e.key))
          browse()
      }}
    >
      {lines.map(({ time, text }, i) => {
        const distance = Math.abs(i - Math.max(active, 0))
        const Tag = onLine ? 'button' : 'div'
        return (
          <Tag
            key={i}
            className={i === active ? 'current' : distance <= 1 ? 'near' : ''}
            aria-current={i === active ? 'true' : undefined}
            {...(onLine && {
              type: 'button',
              onClick: () => {
                setReading(false)
                onLine(time)
              },
            })}
          >
            {text || '···'}
          </Tag>
        )
      })}
    </div>
  )
}
export function TrackLyrics({ text, position, seek, t }) {
  const lines = useMemo(() => timedLines(text), [text])
  const active = lines.findLastIndex((line) => line.time <= position * 1000)
  return lines.length ? (
    <LyricRoll lines={lines} active={active} onLine={(ms) => seek(ms / 1000)} t={t} />
  ) : (
    <div className="verses plain-lyrics" aria-label={t('Lirik', 'Lyrics')} tabIndex={0}>
      {text}
    </div>
  )
}
export default function TrackPlayer({ tracks, t }) {
  const audio = useRef(null)
  const [index, select] = useState(0)
  const track = tracks[index] || tracks[0]
  const [preview, previewTrack] = useState(0)
  const [opened, open] = useState(false)
  const featured = opened ? track : tracks[preview] || track
  const [playing, setPlaying] = useState(false)
  const [started, start] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [muted, mute] = useState(false)
  const [error, setError] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const [showList, setShowList] = useState(false)
  const hasLyrics = Boolean(started && track.lyrics?.trim())
  const showingLyrics = hasLyrics && !showList
  const url = track.audio_url
  const stream =
    /\.(flac|wav)$/i.test(url) && url.includes('/video/upload/')
      ? url.replace('/video/upload/', '/video/upload/br_192k/').replace(/\.[^.]+$/, '.mp3')
      : null
  function resume() {
    const node = audio.current
    setError(false)
    node.play().catch((err) => {
      if (node !== audio.current || err.name === 'AbortError') return
      setWaiting(false)
      setError(true)
    })
  }
  function toggle() {
    if (error) {
      audio.current.load()
      resume()
      return
    }
    if (audio.current.paused) resume()
    else audio.current.pause()
  }
  function step(i) {
    const next = (i + tracks.length) % tracks.length
    open(true)
    if (next === index) {
      if (opened) seek(0)
      if (error) audio.current.load()
      resume()
      return
    }
    audio.current.pause()
    setError(false)
    setShowList(false)
    start(false)
    setTime(0)
    setDuration(0)
    setPlaying(false)
    setWaiting(true)
    select(next)
  }
  useEffect(() => {
    const current = audio.current
    return () => current.pause()
  }, [track.id])
  const previous = useRef(index)
  useEffect(() => {
    if (previous.current !== index) {
      previous.current = index
      resume()
    }
  }, [index])
  function seek(value) {
    if (!audio.current || !duration) return
    audio.current.currentTime = Math.min(value, duration)
    setTime(audio.current.currentTime)
  }
  return (
    <section className="block-space music fade-up" aria-labelledby="music-title">
      <div className="music-heading">
        <h2 id="music-title">{t('Musik favorit', 'On repeat')}</h2>
      </div>
      <div className={'turntable' + (playing ? ' is-playing' : '') + (opened ? '' : ' browsing-albums')}>
        <div className="deck">
          <div className="disc-case">
            <div className={'record-disc' + (playing ? ' spinning' : '')}></div>
            {featured.cover_url ? (
              <img
                key={featured.id}
                {...responsivePhoto(featured.cover_url, '(max-width:700px) 65vw, 25vw')}
                alt={featured.album || featured.title}
              />
            ) : (
              <div className="record-placeholder">
                <Disc3 size={96} strokeWidth={1} />
              </div>
            )}
            {!opened && (
              <button
                className="cover-play play-song"
                aria-label={t('Putar', 'Play') + ' ' + featured.title}
                onClick={() => step(tracks.indexOf(featured))}
              >
                <Play fill="currentColor" />
              </button>
            )}
          </div>
          <div className="deck-reveal" inert={!opened}>
            <div>
              <div className="song-name" key={'song-' + track.id} aria-live="polite">
                <h3>{track.title}</h3>
                <p>{[track.artist, track.album].filter(Boolean).join(' · ')}</p>
              </div>
            </div>
          </div>
          <audio
            key={track.id}
            ref={audio}
            muted={muted}
            preload="metadata"
            onDurationChange={(e) =>
              setDuration(Number.isFinite(e.target.duration) ? e.target.duration : 0)
            }
            onTimeUpdate={(e) => setTime(e.target.currentTime)}
            onPlaying={() => {
              start(true)
              setPlaying(true)
              setWaiting(false)
              setError(false)
            }}
            onPause={() => {
              setPlaying(false)
              setWaiting(false)
            }}
            onWaiting={() => setWaiting(true)}
            onLoadedMetadata={() => setError(false)}
            onError={(event) => {
              // A failed MP3 source can still fall back to the original audio.
              if (event.target !== event.currentTarget) return
              setError(true)
              setPlaying(false)
              setWaiting(false)
            }}
            onEnded={() => {
              if (index < tracks.length - 1) step(index + 1)
              else setPlaying(false)
            }}
          >
            {stream && <source src={stream} type="audio/mpeg" />}
            <source
              src={url}
              onError={() => {
                setError(true)
                setWaiting(false)
                setPlaying(false)
              }}
            />
          </audio>
          <div className="deck-reveal" inert={!opened}>
            <div>
              <div className="scrubber">
                <span>{clock(time)}</span>
                <input
                  style={{ '--elapsed': (duration ? (time / duration) * 100 : 0) + '%' }}
                  aria-label={t('Posisi lagu', 'Track position')}
                  type="range"
                  min="0"
                  max={duration || 1}
                  step=".01"
                  disabled={!duration}
                  value={time}
                  onChange={(e) => seek(Number(e.target.value))}
                />
                <span>{clock(duration)}</span>
              </div>
              <div className="transport">
                {hasLyrics && (
                  <button
                    className="view-toggle"
                    onClick={() => setShowList(!showList)}
                    aria-label={
                      showList ? t('Tampilkan lirik', 'Show lyrics') : t('Daftar lagu', 'Playlist')
                    }
                  >
                    {showList ? <Captions /> : <ListMusic />}
                  </button>
                )}
                <button onClick={() => step(index - 1)} aria-label={t('Sebelumnya', 'Previous')}>
                  <SkipBack />
                </button>
                <button
                  className={opened ? 'play-song' : undefined}
                  onClick={toggle}
                  aria-label={playing ? t('Jeda', 'Pause') : t('Putar', 'Play')}
                >
                  {playing ? <Pause /> : <Play />}
                </button>
                <button onClick={() => step(index + 1)} aria-label={t('Berikutnya', 'Next')}>
                  <SkipForward />
                </button>
                <button
                  className="volume"
                  aria-label={muted ? t('Aktifkan suara', 'Unmute') : t('Bisukan', 'Mute')}
                  onClick={() => mute(!muted)}
                >
                  {muted ? <VolumeX /> : <Volume2 />}
                </button>
              </div>
            </div>
          </div>
          {error ? (
            <p role="alert">
              {t(
                'Audio gagal dimuat. Tekan putar untuk mencoba lagi.',
                'Audio unavailable. Press play to retry.',
              )}
            </p>
          ) : waiting ? (
            <p role="status" className="track-wait">
              {t('Memuat audio…', 'Loading audio…')}
            </p>
          ) : null}
        </div>
        <div className="queue">
          {showingLyrics ? (
            <TrackLyrics key={track.id} text={track.lyrics} position={time} seek={seek} t={t} />
          ) : (
            <ol aria-label={t('Daftar lagu', 'Playlist')}>
              {tracks.map((song, i) => (
                <li key={song.id} style={{ '--i': i }}>
                  <button
                    aria-current={opened && index === i ? 'true' : undefined}
                    data-preview={!opened && featured.id === song.id}
                    onPointerEnter={(e) => {
                      if (!opened && e.pointerType === 'mouse') previewTrack(i)
                    }}
                    onFocus={() => {
                      if (!opened) previewTrack(i)
                    }}
                    onClick={() => (opened && i === index ? toggle() : step(i))}
                  >
                    {opened && song.cover_url ? (
                      <img {...responsivePhoto(song.cover_url, '48px')} alt="" loading="lazy" />
                    ) : (
                      <span className="track-number">{String(i + 1).padStart(2, '0')}</span>
                    )}
                    <span>
                      {song.title}
                      <small>{[song.artist, !opened && song.album].filter(Boolean).join(' · ')}</small>
                    </span>
                    {playing && i === index ? <Pause size={19} /> : <Play size={19} />}
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  )
}
