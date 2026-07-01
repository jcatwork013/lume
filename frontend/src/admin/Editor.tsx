import { useState } from 'react'
import type { L, SiteContent } from '../content/types'
import { uploadImage } from './api'

type Path = (string | number)[]

// Immutable set-at-path helper.
function setAtPath(root: unknown, path: Path, value: unknown): unknown {
  if (path.length === 0) return value
  const [head, ...rest] = path
  if (Array.isArray(root)) {
    const copy = root.slice()
    copy[head as number] = setAtPath(root[head as number], rest, value)
    return copy
  }
  const obj = (root ?? {}) as Record<string, unknown>
  return { ...obj, [head]: setAtPath(obj[head as string], rest, value) }
}

function isL(v: unknown): v is L {
  return (
    typeof v === 'object' &&
    v !== null &&
    !Array.isArray(v) &&
    typeof (v as L).vi === 'string' &&
    typeof (v as L).en === 'string' &&
    Object.keys(v as object).length === 2
  )
}

function isImageKey(key: string): boolean {
  return /image|photo|cover|background|logo|ogimage|og_image/i.test(key)
}

function humanize(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim()
}

// Deep-clone an array item template, clearing string leaves (for "add new").
function blankClone(v: unknown): unknown {
  if (typeof v === 'string') return ''
  if (typeof v === 'number') return 0
  if (Array.isArray(v)) return v.length ? [blankClone(v[0])] : []
  if (typeof v === 'object' && v !== null) {
    const out: Record<string, unknown> = {}
    for (const k of Object.keys(v)) out[k] = blankClone((v as Record<string, unknown>)[k])
    return out
  }
  return v
}

interface NodeProps {
  value: unknown
  path: Path
  label: string
  onChange: (path: Path, value: unknown) => void
}

function Bilingual({ value, path, label, onChange }: NodeProps & { value: L }) {
  const long = value.vi.length > 60 || value.en.length > 60 || value.vi.includes('\n')
  const Field = long ? 'textarea' : 'input'
  return (
    <div className="ed-field">
      <span className="ed-label">{label}</span>
      <div className="ed-bilingual">
        <div>
          <span className="ed-lang-tag">VI</span>
          <Field
            value={value.vi}
            onChange={(e: { target: { value: string } }) =>
              onChange([...path, 'vi'], e.target.value)
            }
          />
        </div>
        <div>
          <span className="ed-lang-tag">EN</span>
          <Field
            value={value.en}
            onChange={(e: { target: { value: string } }) =>
              onChange([...path, 'en'], e.target.value)
            }
          />
        </div>
      </div>
    </div>
  )
}

function ImageField({ value, path, label, onChange }: NodeProps & { value: string }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setErr('')
    try {
      const m = await uploadImage(file)
      onChange(path, m.url)
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="ed-field">
      <span className="ed-label">{label}</span>
      <div className="ed-image">
        <div
          className="ed-image-preview"
          style={value ? { backgroundImage: `url(${value})` } : undefined}
        >
          {!value && 'No image'}
        </div>
        <div>
          <input
            type="text"
            value={value}
            placeholder="/uploads/... or https://"
            onChange={(e) => onChange(path, e.target.value)}
          />
          <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <label className="ed-add" style={{ cursor: 'pointer' }}>
              {busy ? 'Uploading…' : 'Upload image'}
              <input type="file" accept="image/*" hidden onChange={onFile} />
            </label>
            {value && (
              <button className="ed-remove" onClick={() => onChange(path, '')}>
                Clear
              </button>
            )}
          </div>
          {err && <div className="err-msg">{err}</div>}
        </div>
      </div>
    </div>
  )
}

function Node({ value, path, label, onChange }: NodeProps) {
  const key = String(path[path.length - 1] ?? '')

  if (isL(value)) return <Bilingual value={value} path={path} label={label} onChange={onChange} />

  if (typeof value === 'string') {
    if (isImageKey(key)) return <ImageField value={value} path={path} label={label} onChange={onChange} />
    const long = value.length > 60 || value.includes('\n')
    return (
      <div className="ed-field">
        <span className="ed-label">{label}</span>
        {long ? (
          <textarea value={value} onChange={(e) => onChange(path, e.target.value)} />
        ) : (
          <input value={value} onChange={(e) => onChange(path, e.target.value)} />
        )}
      </div>
    )
  }

  if (typeof value === 'number') {
    return (
      <div className="ed-field">
        <span className="ed-label">{label}</span>
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(path, Number(e.target.value))}
        />
      </div>
    )
  }

  if (Array.isArray(value)) {
    return (
      <div className="ed-field">
        <span className="ed-label">{label}</span>
        <div className="ed-array">
          {value.map((item, i) => (
            <div className="ed-array-item" key={i}>
              <button
                className="ed-remove"
                onClick={() =>
                  onChange(
                    path,
                    value.filter((_, idx) => idx !== i),
                  )
                }
              >
                Remove
              </button>
              <Node value={item} path={[...path, i]} label={`#${i + 1}`} onChange={onChange} />
            </div>
          ))}
          {value.length > 0 && (
            <button
              className="ed-add"
              onClick={() => onChange(path, [...value, blankClone(value[0])])}
            >
              + Add
            </button>
          )}
        </div>
      </div>
    )
  }

  if (typeof value === 'object' && value !== null) {
    // Top-level sections collapse into a tidy accordion; nested objects stay
    // open once their section is expanded so editing flows naturally.
    return (
      <details className={`ed-group ${path.length === 1 ? 'ed-group-top' : ''}`} open={path.length > 1}>
        <summary>{label}</summary>
        <div className="ed-body">
          {Object.keys(value).map((k) => (
            <Node
              key={k}
              value={(value as Record<string, unknown>)[k]}
              path={[...path, k]}
              label={humanize(k)}
              onChange={onChange}
            />
          ))}
        </div>
      </details>
    )
  }

  return null
}

export default function Editor({
  content,
  onChange,
}: {
  content: SiteContent
  onChange: (next: SiteContent) => void
}) {
  const handle = (path: Path, value: unknown) => {
    onChange(setAtPath(content, path, value) as SiteContent)
  }
  return (
    <div className="editor">
      {Object.keys(content).map((k) => (
        <Node
          key={k}
          value={(content as unknown as Record<string, unknown>)[k]}
          path={[k]}
          label={humanize(k)}
          onChange={handle}
        />
      ))}
    </div>
  )
}
