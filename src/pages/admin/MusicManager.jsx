import { useState, useEffect, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { uploadMedia, deleteCloudinaryAsset, audioFormats } from '../../lib/cloudinary'
import { timedLines } from '../../lib/listening'
import { TrackLyrics } from '../../components/TrackPlayer'

import { readFlac } from '../../lib/flac'

function Cover({ file, url }) {
  const ref = useRef(null)
  useEffect(() => {
    const src = file ? URL.createObjectURL(file) : url
    ref.current.src = src
    return () => {
      if (file) URL.revokeObjectURL(src)
    }
  }, [file, url])
  return <img ref={ref} className="w-28 aspect-square object-cover" alt="Pratinjau sampul album" />
}
const field = 'block mt-2 p-3 w-full border border-border bg-bg-elevated'
const button = 'px-4 py-3 bg-bg-elevated hover:bg-accent cursor-pointer disabled:opacity-50'
const idText = (id) => id
async function cleanup(urls) {
  const results = await Promise.allSettled(
    urls.filter(Boolean).map((url) => deleteCloudinaryAsset({ url })),
  )
  return results.some((r) => r.status === 'rejected') ? ' Periksa sisa berkas di Cloudinary.' : ''
}
function Preview({ file, url, lyrics }) {
  const [time, setTime] = useState(0)
  const audio = useRef(null)
  useEffect(() => {
    const src = file ? URL.createObjectURL(file) : url
    audio.current.src = src
    return () => {
      if (file) URL.revokeObjectURL(src)
    }
  }, [file, url])
  return (
    <div className="space-y-3">
      <audio
        ref={audio}
        controls
        className="w-full"
        onTimeUpdate={(e) => setTime(e.target.currentTime)}
      />
      {lyrics && (
        <div className="bg-bg-elevated px-4" style={{ '--ink': 'white', '--muted': '#aaa' }}>
          <TrackLyrics
            text={lyrics}
            position={time}
            seek={(seconds) => {
              if (audio.current?.duration) audio.current.currentTime = seconds
            }}
            t={idText}
          />
        </div>
      )}
    </div>
  )
}
export default function MusicManager() {
  const [rows, setRows] = useState([])
  const [draft, edit] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, notify] = useState('')
  const [file, choose] = useState(null)
  const [art, setArt] = useState(null)
  const [manual, setManual] = useState(null)
  const [note, setNote] = useState('')
  const imported = useRef({})
  const [lyrics, write] = useState('')
  const [revision, reload] = useState(0)
  useEffect(() => {
    let active = true
    supabase
      .from('music_tracks')
      .select('*')
      .order('sort_order')
      .order('created_at')
      .then(({ data, error }) => {
        if (active) {
          if (error) notify(error.message)
          else setRows(data)
        }
      })
    return () => {
      active = false
    }
  }, [revision])
  function open(row) {
    edit(row)
    write(row?.lyrics || '')
    choose(null)
    setArt(null)
    setManual(null)
    setNote('')
    imported.current = {}
    notify('')
  }
  async function selectAudio(input) {
    const source = input.files[0]
    const form = input.form
    const flac = /\.flac$/i.test(source?.name)
    setBusy(true)
    notify('')
    setNote(flac ? 'Membaca informasi FLAC…' : '')
    let meta = {}
    let failed = false
    try {
      if (flac) meta = await readFlac(source)
    } catch (error) {
      input.value = ''
      failed = true
      setNote(error.message)
    }
    try {
      if (meta.cover) {
        try {
          const bitmap = await createImageBitmap(meta.cover)
          bitmap.close()
        } catch {
          meta.cover = null
        }
      }
      const filled = []
      const auto = {}
      for (const [key, label] of Object.entries({
        title: 'judul',
        artist: 'artis',
        album: 'album',
        lyrics: 'lirik',
      })) {
        const value = key === 'lyrics' ? lyrics : form.elements[key].value
        if (value.trim() && value !== imported.current[key] && value !== draft[key]) continue
        const next = meta[key] || draft[key] || ''
        if (key === 'lyrics') write(next)
        else form.elements[key].value = next
        if (meta[key]) {
          auto[key] = next
          filled.push(label)
        }
      }
      imported.current = auto
      choose(failed ? null : meta.audio || source)
      setArt(meta.cover || null)
      if (meta.cover && !manual) filled.push('sampul')
      if (flac && !failed)
        setNote(
          filled.length
            ? 'Terisi dari FLAC — ' + filled.join(', ') + '.'
            : 'Tidak ada kolom yang terisi otomatis. Lengkapi data secara manual.',
        )
    } finally {
      setBusy(false)
    }
  }
  async function importLyrics(file, form) {
    if (!file) return
    setBusy(true)
    try {
      if (file.size > 480000) throw new Error('Berkas lirik terlalu besar.')
      const data = (await file.text()).trim()
      if (!data || data.length > 120000 || data.includes('�'))
        throw new Error('Gunakan teks UTF-8 yang tidak kosong, maksimal 120.000 karakter.')
      if (/\.lrc$/i.test(file.name) && !timedLines(data).length)
        throw new Error('LRC perlu penanda waktu seperti [00:12.50].')
      for (const [key, tag] of [
        ['title', 'ti'],
        ['artist', 'ar'],
        ['album', 'al'],
      ]) {
        const metadata = data
          .split('\n')
          .map((line) => line.trim())
          .find((line) => line.toLowerCase().startsWith('[' + tag + ':') && line.endsWith(']'))
        if (metadata && !form.elements[key].value.trim())
          form.elements[key].value = metadata.slice(4, -1).trim()
      }
      write(data)
      notify('Lirik diimpor. Periksa pratinjau, lalu simpan.')
    } catch (err) {
      notify(err.message)
    } finally {
      setBusy(false)
    }
  }
  async function change(row, form) {
    if (!form && !confirm('Hapus lagu “' + row.title + '” dan berkas musiknya?')) return
    const uploaded = [],
      obsolete = []
    setBusy(true)
    notify('Menyimpan…')
    try {
      const query = supabase.from('music_tracks')
      let request
      if (form) {
        const values = {
          title: form.get('title').trim(),
          artist: form.get('artist').trim(),
          album: form.get('album').trim(),
          sort_order: Number(form.get('sort_order')),
          lyrics: lyrics.trim(),
        }
        if (!values.title || !values.artist) throw new Error('Lengkapi judul dan artis.')
        if ((!row.id && !file) || file?.size === 0) throw new Error('Pilih file lagu.')
        for (const [key, asset] of [
          ['audio_url', file],
          ['cover_url', manual || art],
        ]) {
          if (!asset?.size) continue
          notify(key === 'audio_url' ? 'Mengunggah audio…' : 'Mengunggah sampul…')
          const result = await uploadMedia(asset, {
            folder: 'music',
            allowVideo: key === 'audio_url',
            maxWidth: 1000,
          })
          values[key] = result.image_url
          uploaded.push(result.image_url)
          obsolete.push(row[key])
        }
        request = row.id ? query.update(values).eq('id', row.id) : query.insert(values)
      } else {
        request = query.delete().eq('id', row.id)
        obsolete.push(row.audio_url, row.cover_url)
      }
      // A network interruption can occur after a successful insert. Keep new assets on uncertain writes.
      const { error, status } = await request.select('id').single()
      if (error && !status) {
        notify('Koneksi terputus. Periksa daftar lagu dan Cloudinary sebelum mencoba lagi.')
        return
      }
      if (error) throw error
      open(null)
      reload((n) => n + 1)
      notify((form ? 'Lagu tersimpan.' : 'Lagu dihapus.') + (await cleanup(obsolete)))
    } catch (err) {
      notify(err.message + (await cleanup(uploaded)))
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="space-y-6 leading-normal max-w-3xl">
      <h1 className="text-4xl font-medium">Musik</h1>
      <p>
        Lagu yang disimpan tampil di beranda menggantikan Spotify. Gunakan audio, sampul dan lirik yang
        boleh kamu publikasikan.
      </p>
      {draft ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            change(draft, new FormData(e.currentTarget))
          }}
        >
          <fieldset className="space-y-5 min-w-0" disabled={busy}>
            <label className="block">
              Audio {draft.id ? '(kosongkan jika tetap sama)' : ''}
              <input
                name="audio"
                required={!draft.id}
                type="file"
                accept={audioFormats.map((x) => '.' + x).join(',')}
                className={field}
                onChange={(e) => selectAudio(e.currentTarget)}
              />
            </label>
            <p>
              FLAC, MP3, M4A, WAV, OGG atau AAC. FLAC otomatis mengisi data lagu, sampul dan lirik jika
              tersedia.
            </p>
            {note && <p role="status">{note}</p>}
            <div className="grid sm:grid-cols-2 gap-4">
              {['title', 'artist', 'album', 'sort_order'].map((key, i) => (
                <label key={key}>
                  {['Judul', 'Artis', 'Album (opsional)', 'Urutan'][i]}
                  <input
                    name={key}
                    type={i === 3 ? 'number' : 'text'}
                    required={i !== 2}
                    className={field}
                    defaultValue={draft[key] ?? (i === 3 ? rows.length + 1 : '')}
                  />
                </label>
              ))}
            </div>
            {(manual || art || draft.cover_url) && <Cover file={manual || art} url={draft.cover_url} />}
            <label className="block">
              {art ? 'Ganti sampul dari FLAC (opsional)' : 'Sampul album (opsional)'}
              <input
                className={field}
                type="file"
                accept="image/jpeg,image/webp,image/png"
                name="cover"
                onChange={(e) => setManual(e.target.files[0] || null)}
              />
            </label>
            {art && !manual && (
              <button
                type="button"
                className={button}
                onClick={() => {
                  setArt(null)
                  setNote('Sampul bawaan FLAC tidak akan diunggah.')
                }}
              >
                Abaikan sampul FLAC
              </button>
            )}
            <label className="block">
              Impor lirik (.lrc atau .txt)
              <input
                type="file"
                accept=".lrc,.txt"
                className={field}
                onChange={(e) => {
                  importLyrics(e.target.files[0], e.target.form)
                  e.target.value = ''
                }}
              />
            </label>
            <label className="block">
              Lirik
              <textarea
                className={field}
                rows={6}
                maxLength={120000}
                placeholder="[00:12.50] Baris pertama"
                value={lyrics}
                onChange={(e) => write(e.target.value)}
              />
            </label>
            <p>
              {timedLines(lyrics).length
                ? timedLines(lyrics).length + ' penanda waktu. Ketuk baris untuk menguji waktunya.'
                : 'Gunakan LRC untuk sinkronisasi otomatis. Teks biasa tampil tanpa sinkronisasi.'}
            </p>
            {(file || draft.audio_url) && <Preview file={file} url={draft.audio_url} lyrics={lyrics} />}
            <button className={button}>Simpan lagu</button>{' '}
            <button type="button" className={button} onClick={() => open(null)}>
              Batal
            </button>
          </fieldset>
        </form>
      ) : (
        <>
          <button className={button} disabled={busy} onClick={() => open({})}>
            Tambah lagu
          </button>
          {rows.map((row) => (
            <div key={row.id} className="flex gap-3 items-center flex-wrap">
              <span className="mr-auto">
                {row.title} — {row.artist}
              </span>
              <button disabled={busy} className={button} onClick={() => open(row)}>
                Edit
              </button>
              <button disabled={busy} className={button} onClick={() => change(row)}>
                Hapus
              </button>
            </div>
          ))}
        </>
      )}
      <p role="status">{message}</p>
    </section>
  )
}
