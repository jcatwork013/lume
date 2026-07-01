import { useEffect, useRef, useState } from 'react'
import { fetchMedia, uploadImage, type MediaItem } from './api'

export default function Media() {
  const [items, setItems] = useState<MediaItem[]>([])
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const load = () => fetchMedia().then(setItems).catch((e) => setErr(e.message))
  useEffect(() => {
    load()
  }, [])

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return
    setBusy(true)
    setErr('')
    try {
      for (const f of files) await uploadImage(f)
      await load()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function copy(url: string) {
    navigator.clipboard?.writeText(url)
    setCopied(url)
    setTimeout(() => setCopied(''), 1500)
  }

  return (
    <div>
      <p className="admin-hint">
        Tải hình ảnh lên, sau đó dán đường dẫn vào các trường hình ảnh trong tab Nội dung — hoặc dùng
        nút “Upload image” ngay tại trường đó.
      </p>
      <label className="btn btn-gold btn-sm" style={{ cursor: 'pointer', display: 'inline-flex' }}>
        {busy ? 'Đang tải lên…' : 'Tải hình ảnh lên'}
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={onFiles} />
      </label>
      {err && <div className="err-msg">{err}</div>}

      <div className="media-grid">
        {items.map((m) => (
          <div className="media-item" key={m.url}>
            <img src={m.url} alt={m.name} loading="lazy" />
            <div className="media-url" title="Bấm để sao chép" onClick={() => copy(m.url)}>
              {copied === m.url ? '✓ Đã sao chép' : m.url}
            </div>
          </div>
        ))}
      </div>
      {!items.length && <p className="admin-hint">Chưa có hình ảnh nào.</p>}
    </div>
  )
}
