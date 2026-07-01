import { useEffect, useState } from 'react'
import { fetchSubmissions, type Submission } from './api'

export default function Submissions() {
  const [items, setItems] = useState<Submission[]>([])
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchSubmissions()
      .then(setItems)
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="admin-hint">Đang tải…</p>
  if (err) return <p className="err-msg">{err}</p>
  if (!items.length) return <p className="admin-hint">Chưa có yêu cầu tư vấn nào.</p>

  return (
    <div style={{ overflowX: 'auto' }}>
      <p className="admin-hint">{items.length} yêu cầu tư vấn riêng tư.</p>
      <table className="subs-table">
        <thead>
          <tr>
            <th>Thời gian</th>
            <th>Họ tên</th>
            <th>Điện thoại</th>
            <th>Email</th>
            <th>Loại tài sản</th>
            <th>Nội dung</th>
          </tr>
        </thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.id}>
              <td>{new Date(s.createdAt).toLocaleString()}</td>
              <td>{s.name}</td>
              <td>
                <a href={`tel:${s.phone}`}>{s.phone}</a>
              </td>
              <td>
                <a href={`mailto:${s.email}`}>{s.email}</a>
              </td>
              <td>{s.assetType}</td>
              <td style={{ maxWidth: 280 }}>{s.message}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
