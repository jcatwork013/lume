import { useEffect, useState } from 'react'
import { DEFAULTS } from '../store'
import type { SiteContent } from '../content/types'
import { clearToken, fetchContent, getToken, login, saveContent } from './api'
import Editor from './Editor'
import Submissions from './Submissions'
import Media from './Media'

type Tab = 'content' | 'media' | 'submissions'

// Deep-merge fetched overrides over the bundled defaults so the editor always
// shows a complete, editable document.
function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}
function merge<T>(base: T, over: unknown): T {
  if (over === undefined || over === null) return base
  if (Array.isArray(base)) return (Array.isArray(over) ? over : base) as T
  if (isObject(base) && isObject(over)) {
    const out: Record<string, unknown> = { ...base }
    for (const k of Object.keys(over)) {
      out[k] = k in base ? merge((base as Record<string, unknown>)[k], over[k]) : over[k]
    }
    return out as T
  }
  return (over as T) ?? base
}

function Login({ onDone }: { onDone: () => void }) {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await login(u, p)
      onDone()
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-login">
      <form className="admin-login-card" onSubmit={submit}>
        <img className="logo-img" src="/images/lume-emblem.png" alt="LUME" />
        <h1>Admin · Quản trị nội dung</h1>
        <div className="ed-field">
          <span className="ed-label">Tài khoản</span>
          <input value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" autoFocus />
        </div>
        <div className="ed-field">
          <span className="ed-label">Mật khẩu</span>
          <input
            type="password"
            value={p}
            onChange={(e) => setP(e.target.value)}
            autoComplete="current-password"
          />
        </div>
        {err && <div className="form-status err">{err}</div>}
        <button className="btn btn-gold" disabled={busy} style={{ width: '100%', marginTop: '0.5rem' }}>
          {busy ? 'Đang đăng nhập…' : 'Đăng nhập'}
        </button>
      </form>
    </div>
  )
}

export default function AdminApp() {
  const [authed, setAuthed] = useState(!!getToken())
  const [tab, setTab] = useState<Tab>('content')
  const [content, setContent] = useState<SiteContent>(DEFAULTS)
  const [dirty, setDirty] = useState(false)
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!authed) return
    fetchContent()
      .then((over) => setContent(merge(DEFAULTS, over)))
      .catch(() => {})
  }, [authed])

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  async function save() {
    setSaving(true)
    setStatus('')
    try {
      await saveContent(content)
      setDirty(false)
      setStatus('✓ Đã lưu')
      setTimeout(() => setStatus(''), 2500)
    } catch (e) {
      setStatus(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  function logout() {
    clearToken()
    setAuthed(false)
  }

  if (!authed) {
    return (
      <div className="admin">
        <Login onDone={() => setAuthed(true)} />
      </div>
    )
  }

  return (
    <div className="admin">
      <div className="admin-bar">
        <img className="logo-img" src="/images/lume-emblem.png" alt="LUME" />
        <div className="admin-tabs">
          <button className={tab === 'content' ? 'active' : ''} onClick={() => setTab('content')}>
            Nội dung
          </button>
          <button className={tab === 'media' ? 'active' : ''} onClick={() => setTab('media')}>
            Hình ảnh
          </button>
          <button
            className={tab === 'submissions' ? 'active' : ''}
            onClick={() => setTab('submissions')}
          >
            Yêu cầu tư vấn
          </button>
        </div>
        <div className="admin-actions">
          {tab === 'content' && (
            <>
              {status && <span className="admin-save-status">{status}</span>}
              <a href="/" target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                Xem site
              </a>
              <button className="btn btn-gold btn-sm" onClick={save} disabled={saving || !dirty}>
                {saving ? 'Đang lưu…' : dirty ? 'Lưu thay đổi' : 'Đã lưu'}
              </button>
            </>
          )}
          <button className="btn btn-ghost btn-sm" onClick={logout}>
            Đăng xuất
          </button>
        </div>
      </div>

      <div className="admin-main">
        {tab === 'content' && (
          <>
            <p className="admin-hint">
              Chỉnh sửa toàn bộ nội dung song ngữ (VI/EN). Mỗi mục có thể mở rộng; mảng cho phép
              thêm/xóa phần tử; trường hình ảnh có thể tải ảnh lên trực tiếp. Nhấn “Lưu thay đổi” để
              cập nhật website.
            </p>
            <Editor
              content={content}
              onChange={(next) => {
                setContent(next)
                setDirty(true)
              }}
            />
          </>
        )}
        {tab === 'media' && <Media />}
        {tab === 'submissions' && <Submissions />}
      </div>
    </div>
  )
}
