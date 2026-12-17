import { spotifyItem } from '../../lib/spotify'
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
const fields = {
  profile: ['intro', 'bio'],
  projects: ['title', 'role', 'description', 'long_description'],
  experiences: ['title', 'organization', 'description'],
  achievements: ['title', 'organization', 'period', 'description'],
  gallery: ['title', 'description'],
}
const labels = {
  intro: 'Pembuka',
  bio: 'Tentang saya',
  title: 'Judul',
  role: 'Peran',
  description: 'Deskripsi',
  long_description: 'Cerita proyek',
  organization: 'Organisasi',
  period: 'Periode',
}
const sections = {
  profile: 'Profil',
  projects: 'Proyek',
  experiences: 'Pengalaman',
  achievements: 'Pencapaian',
  gallery: 'Galeri',
}
const fieldClass = 'block w-full bg-bg-elevated border border-border p-3 mt-2 mb-4 rounded'
function Editor({ table }) {
  const [rows, setRows] = useState(null)
  const [index, setIndex] = useState(0)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    let active = true
    supabase
      .from(table)
      .select('*')
      .order('sort_order')
      .then(({ error, data }) => {
        if (!active) return
        if (error) setMessage(error.message)
        else setRows(data)
      })
    return () => {
      active = false
    }
  }, [table])
  const row = rows?.[index]
  async function save(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const update = { en: {} }
    for (const f of fields[table]) {
      if (table === 'profile') {
        update[f] = form.get(f).trim()
        if (!update[f]) return setMessage('Lengkapi pembuka dan bio Indonesia.')
      }
      const english = form.get(f + '_en').trim()
      if (english) update.en[f] = english
    }
    if (table === 'profile') {
      const link = form.get('spotify_url').trim()
      const item = spotifyItem(link)
      if (link && !item)
        return setMessage('Gunakan link lengkap open.spotify.com untuk lagu, album, atau playlist.')
      update.spotify_url = item?.url ?? null
    }
    setBusy(true)
    setMessage('')
    const { error, data } = await supabase.from(table).update(update).eq('id', row.id).select().single()
    if (data) setRows((items) => items.map((item) => (item.id === data.id ? data : item)))
    setMessage(error?.message || 'Tersimpan. Muat ulang halaman publik untuk melihat hasilnya.')
    setBusy(false)
  }
  if (!row)
    return <p>{message || (rows ? 'Belum ada entri. Tambahkan lewat menu terkait.' : 'Memuat…')}</p>
  return (
    <>
      {table !== 'profile' && (
        <select
          className={fieldClass}
          aria-label="Entri"
          disabled={busy}
          value={index}
          onChange={(e) => {
            setIndex(Number(e.target.value))
            setMessage('')
          }}
        >
          {rows.map((item, i) => (
            <option key={item.id} value={i}>
              {item.title}
            </option>
          ))}
        </select>
      )}
      <form key={row.id} onSubmit={save}>
        {fields[table].map((f) => (
          <div key={f} className="grid md:grid-cols-2 gap-4">
            <label>
              {labels[f]} (ID)
              <textarea
                name={f}
                required
                readOnly={table !== 'profile'}
                rows={f === 'bio' ? 9 : 4}
                defaultValue={row[f] || ''}
                className={fieldClass + ' read-only:text-text-secondary'}
              />
            </label>
            <label>
              {labels[f]} (EN)
              <textarea
                lang="en"
                name={f + '_en'}
                rows={f === 'bio' ? 9 : 4}
                defaultValue={row.en?.[f] || ''}
                className={fieldClass}
              />
            </label>
          </div>
        ))}
        {table === 'profile' && (
          <label className="block mb-6">
            Musik favorit
            <input
              name="spotify_url"
              type="url"
              className={fieldClass}
              defaultValue={row.spotify_url || ''}
              placeholder="https://open.spotify.com/playlist/..."
            />
            Spotify tampil jika menu Musik belum berisi lagu. Kosongkan untuk menghapus tautan Spotify.
          </label>
        )}
        <button className="bg-accent text-white cursor-pointer px-6 py-3" disabled={busy}>
          Simpan
        </button>
        <p role="status" className="mt-4">
          {message}
        </p>
      </form>
    </>
  )
}
export default function TextManager() {
  const [table, setTable] = useState('profile')
  return (
    <section className="space-y-6 leading-normal">
      <h1 className="text-3xl font-medium">Profil dan terjemahan</h1>
      <p>
        Ubah pembuka dan bio di sini. Untuk bagian lain, ubah teks Indonesia melalui menu masing-masing.
        Kolom Inggris yang kosong akan mengikuti teks Indonesia.
      </p>
      <select
        aria-label="Bagian"
        value={table}
        onChange={(e) => setTable(e.target.value)}
        className={fieldClass}
      >
        {Object.entries(sections).map(([k, v]) => (
          <option key={k} value={k}>
            {v}
          </option>
        ))}
      </select>
      <Editor key={table} table={table} />
    </section>
  )
}
