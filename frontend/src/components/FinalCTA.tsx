import { useState, type FormEvent } from 'react'
import { useReveal } from '../hooks/useReveal'
import { useStore } from '../store'
import { Check, Phone, Mail, Pin } from './Icons'

interface FormState {
  name: string
  phone: string
  email: string
  assetType: string
  message: string
}
const EMPTY: FormState = { name: '', phone: '', email: '', assetType: '', message: '' }

export default function FinalCTA() {
  const { content, tr } = useStore()
  const c = content.contact
  const ref = useReveal<HTMLElement>()
  const [form, setForm] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<Partial<FormState>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')
  const [serverMsg, setServerMsg] = useState('')

  const set = (k: keyof FormState) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  function validate(): boolean {
    const next: Partial<FormState> = {}
    if (!form.name.trim()) next.name = tr(c.labels.name)
    if (!/^[\d\s+().-]{8,}$/.test(form.phone)) next.phone = tr(c.labels.phone)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = tr(c.labels.email)
    if (!form.assetType) next.assetType = tr(c.labels.assetType)
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setStatus('sending')
    setServerMsg('')
    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Error')
      setStatus('ok')
      setForm(EMPTY)
    } catch (err) {
      setStatus('err')
      setServerMsg(err instanceof Error ? err.message : 'Error')
    }
  }

  return (
    <section id="contact" className="section final-cta" ref={ref}>
      <div className="container cta-wrap">
        <div className="cta-intro reveal">
          <span className="eyebrow">{tr(c.eyebrow)}</span>
          <h2>{tr(c.headline)}</h2>
          {c.body.map((p, i) => (
            <p key={i}>{tr(p)}</p>
          ))}

          <div className="cta-contact">
            <a href={`tel:${c.phone.replace(/\s/g, '')}`}>
              <Phone /> {c.phone}
            </a>
            <a href={`mailto:${c.email}`}>
              <Mail /> {c.email}
            </a>
            <span>
              <Pin /> {tr(c.address)}
            </span>
          </div>

          <blockquote className="cta-quote">{tr(c.quote)}</blockquote>
        </div>

        {status === 'ok' ? (
          <div className="cta-success reveal" role="status">
            <div className="check">
              <Check />
            </div>
            <h3>{tr(c.success.title)}</h3>
            <p>{tr(c.success.body)}</p>
          </div>
        ) : (
          <form className="lux-form reveal" onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="name">{tr(c.labels.name)}</label>
              <input
                id="name"
                value={form.name}
                onChange={set('name')}
                autoComplete="name"
                placeholder={tr(c.labels.namePlaceholder)}
              />
              {errors.name && <div className="err-msg">{errors.name}</div>}
            </div>

            <div className="field-row">
              <div className="field">
                <label htmlFor="phone">{tr(c.labels.phone)}</label>
                <input
                  id="phone"
                  value={form.phone}
                  onChange={set('phone')}
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder={tr(c.labels.phonePlaceholder)}
                />
                {errors.phone && <div className="err-msg">{errors.phone}</div>}
              </div>
              <div className="field">
                <label htmlFor="email">{tr(c.labels.email)}</label>
                <input
                  id="email"
                  value={form.email}
                  onChange={set('email')}
                  inputMode="email"
                  autoComplete="email"
                  placeholder={tr(c.labels.emailPlaceholder)}
                />
                {errors.email && <div className="err-msg">{errors.email}</div>}
              </div>
            </div>

            <div className="field">
              <label htmlFor="assetType">{tr(c.labels.assetType)}</label>
              <select id="assetType" value={form.assetType} onChange={set('assetType')}>
                <option value="">{tr(c.labels.assetTypePlaceholder)}</option>
                {c.assetTypes.map((t, i) => (
                  <option key={i} value={tr(t)}>
                    {tr(t)}
                  </option>
                ))}
              </select>
              {errors.assetType && <div className="err-msg">{errors.assetType}</div>}
            </div>

            <div className="field">
              <label htmlFor="message">{tr(c.labels.message)}</label>
              <textarea
                id="message"
                value={form.message}
                onChange={set('message')}
                placeholder={tr(c.labels.messagePlaceholder)}
              />
            </div>

            {status === 'err' && <div className="form-status err">{serverMsg}</div>}

            <button type="submit" className="btn btn-gold" disabled={status === 'sending'}>
              {status === 'sending' ? tr(c.labels.sending) : tr(c.labels.submit)}
            </button>
            <p className="form-note">{tr(c.labels.note)}</p>
          </form>
        )}
      </div>
    </section>
  )
}
