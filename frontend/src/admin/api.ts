// Admin API client. The bearer token is kept in localStorage.
import type { SiteContent } from '../content/types'

const TOKEN_KEY = 'lume.admin.token'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(t: string) {
  localStorage.setItem(TOKEN_KEY, t)
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

function authHeaders(): HeadersInit {
  const t = getToken()
  return t ? { Authorization: `Bearer ${t}` } : {}
}

async function handle<T>(res: Response): Promise<T> {
  if (res.status === 401) {
    clearToken()
    throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.')
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error((data as { error?: string }).error || 'Đã xảy ra lỗi.')
  return data as T
}

export async function login(username: string, password: string): Promise<string> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  const data = await handle<{ token: string }>(res)
  setToken(data.token)
  return data.token
}

export async function fetchContent(): Promise<Partial<SiteContent>> {
  const res = await fetch('/api/content')
  if (!res.ok) return {}
  return res.json()
}

export async function saveContent(content: SiteContent): Promise<void> {
  const res = await fetch('/api/admin/content', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify(content),
  })
  await handle<unknown>(res)
}

export interface Submission {
  id: string
  name: string
  phone: string
  email: string
  assetType: string
  message: string
  createdAt: string
}

export async function fetchSubmissions(): Promise<Submission[]> {
  const res = await fetch('/api/admin/consultations', { headers: authHeaders() })
  const data = await handle<{ items: Submission[] }>(res)
  return data.items || []
}

export interface MediaItem {
  url: string
  name: string
}

export async function fetchMedia(): Promise<MediaItem[]> {
  const res = await fetch('/api/admin/media', { headers: authHeaders() })
  const data = await handle<{ items: MediaItem[] }>(res)
  return data.items || []
}

export async function uploadImage(file: File): Promise<MediaItem> {
  const fd = new FormData()
  fd.append('file', file)
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: authHeaders(),
    body: fd,
  })
  return handle<MediaItem>(res)
}
