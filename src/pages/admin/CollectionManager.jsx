import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { uploadGalleryPhoto, deleteCloudinaryAsset } from '../../lib/cloudinary'

const field = 'block mt-2 w-full border border-border bg-bg-elevated p-3 text-white'
const action = 'cursor-pointer px-4 py-3 bg-bg-elevated hover:bg-accent disabled:opacity-50'

export default function CollectionManager({ table }) {
  const gallery = table === 'gallery'
  const [items, setItems] = useState([])
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [revision, refresh] = useState(0)

  useEffect(() => {
    let active = true
    supabase
      .from(table)
      .select('*')
      .order('sort_order')
      .order('created_at')
      .then(({ data, error }) => {
        if (!active) return
        if (error) setError(error.message)
        else setItems(data)
      })
    return () => {
      active = false
    }
  }, [table, revision])

  async function change(item, form) {
    if (!form && !confirm('Hapus “' + item.title + '” dari portfolio?')) return
    setBusy(true)
    setError('')
    try {
      const query = supabase.from(table)
      let request
      let row = null
      if (!form) request = query.delete().eq('id', item.id)
      else {
        row = { title: form.get('title').trim(), sort_order: Number(form.get('sort_order')) }
        if (!row.title) throw new Error('Judul wajib diisi.')
        if (gallery) {
          row.description = form.get('description').trim()
          if (!row.description) throw new Error('Isi cerita foto terlebih dahulu.')
          const file = form.get('photo')
          if (file.size && !item.pending) {
            const uploaded = await uploadGalleryPhoto(file)
            setDraft({ ...item, pending: uploaded })
            Object.assign(row, uploaded)
          } else if (item.pending) Object.assign(row, item.pending)
          if (!row.image_url && !item.image_url) throw new Error('Pilih gambar.')
        } else {
          for (const key of ['period', 'organization', 'description']) row[key] = form.get(key).trim()
        }
        request = item.id ? query.update(row).eq('id', item.id) : query.insert(row)
      }
      const { error } = await request.select('id').single()
      if (error) throw error
      let cleanupError = ''
      if (gallery) {
        try {
          if (!form) {
            await deleteCloudinaryAsset({
              publicId: item.cloudinary_public_id,
              url: item.image_url,
            })
          } else if (
            item.id &&
            item.image_url &&
            row.cloudinary_public_id &&
            row.cloudinary_public_id !== item.cloudinary_public_id
          ) {
            await deleteCloudinaryAsset({
              publicId: item.cloudinary_public_id,
              url: item.image_url,
            })
          }
        } catch (err) {
          cleanupError = 'Data tersimpan, tetapi gagal menghapus aset lama di Cloudinary: ' + err.message
        }
      }
      setDraft(null)
      refresh((n) => n + 1)
      if (cleanupError) setError(cleanupError)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="space-y-6 leading-normal">
      <h1 className="text-4xl font-medium">{gallery ? 'Galeri' : 'Pencapaian'}</h1>
      {error && (
        <p role="alert" className="text-red-300">
          {error}
        </p>
      )}
      {draft ? (
        <form
          className="max-w-xl space-y-5"
          onSubmit={(event) => {
            event.preventDefault()
            change(draft, new FormData(event.currentTarget))
          }}
        >
          <label className="block">
            {gallery ? 'Judul foto' : 'Nama pencapaian'}
            <input name="title" required className={field} defaultValue={draft.title} />
          </label>
          {gallery ? (
            <>
              <label className="block">
                Cerita foto
                <textarea
                  rows={5}
                  name="description"
                  required
                  className={field}
                  defaultValue={draft.description}
                />
              </label>
              {(draft.pending || draft.image_url) && (
                <img src={draft.pending?.image_url || draft.image_url} alt="" className="max-h-48" />
              )}
              <label className="block">
                {draft.id ? 'Ganti gambar di Cloudinary (opsional)' : 'Gambar untuk Cloudinary'}
                <input
                  name="photo"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  required={!draft.id && !draft.pending}
                  disabled={busy}
                  onChange={() => setDraft({ ...draft, pending: null })}
                  className={field}
                />
              </label>
            </>
          ) : (
            <>
              <label className="block">
                Penyelenggara
                <input name="organization" className={field} defaultValue={draft.organization} />
              </label>
              <label className="block">
                Tahun atau periode
                <input name="period" required className={field} defaultValue={draft.period} />
              </label>
              <label className="block">
                Deskripsi
                <textarea name="description" className={field} defaultValue={draft.description} />
              </label>
            </>
          )}
          <label className="block">
            Urutan tampil
            <input
              type="number"
              name="sort_order"
              className={field}
              defaultValue={draft.sort_order ?? items.length + 1}
            />
          </label>
          <button disabled={busy} className={action}>
            {busy ? 'Menyimpan…' : 'Simpan'}
          </button>
          <button
            disabled={busy}
            className={action}
            type="button"
            onClick={async () => {
              if (draft?.pending) {
                try {
                  await deleteCloudinaryAsset({
                    publicId: draft.pending.cloudinary_public_id,
                    url: draft.pending.image_url,
                  })
                } catch {
                  // Best-effort cleanup for cancelled upload.
                }
              }
              setDraft(null)
            }}
          >
            Batal
          </button>
        </form>
      ) : (
        <>
          <button disabled={busy} className={action} onClick={() => setDraft({})}>
            Tambah {gallery ? 'foto' : 'pencapaian'}
          </button>
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap gap-3 items-center border-t border-border pt-5">
              {gallery && <img className="w-20 h-20 object-cover" src={item.image_url} alt="" />}
              <p className="mr-auto">
                {item.title} {item.period}
              </p>
              <button disabled={busy} className={action} onClick={() => setDraft(item)}>
                Edit
              </button>
              <button disabled={busy} className={action} onClick={() => change(item)}>
                Hapus
              </button>
            </div>
          ))}
        </>
      )}
    </section>
  )
}
