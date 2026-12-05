/** Step 1: a new key. Which service, where it runs, then the key is made. Also used for "+ New key" (?service=). */
import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { cameFor, createKey, SERVICES, setKeyType, setLastService, USE_TYPES } from './data'
import { notifyError, SvcLogo } from './ui'

const CHOICES = [
  { id: 'website', title: 'A website', text: 'We lock the key to your domain.',
    icon: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></> },
  { id: 'mobile', title: 'A mobile app', text: 'No restriction needed.',
    icon: <><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></> },
  { id: 'server', title: 'A server or script', text: 'No restriction needed.',
    icon: <><rect x="3" y="4" width="18" height="6" rx="1" /><rect x="3" y="14" width="18" height="6" rx="1" /></> },
]

const GetKey = () => {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const asked = params.get('service')
  const another = params.get('another') === '1'
  const [service, setService] = useState(asked === 'salat' || asked === 'quran' ? asked : cameFor())
  const [where, setWhere] = useState('website')
  const [website, setWebsite] = useState('')
  const [name, setName] = useState('')
  const [useType, setUseType] = useState(null)
  const [missing, setMissing] = useState(false)
  const [busy, setBusy] = useState(false)
  const sal = service === 'salat'

  const submit = async (e) => {
    e.preventDefault()
    if (!useType) { setMissing(true); document.getElementById('use-q')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return }
    setBusy(true)
    try {
      const { key } = await createKey({ service, name, website: where === 'website' ? website : '', useType, lockToWebsite: where === 'website' })
      setKeyType(where)
      setLastService(service)
      navigate(another ? `/keys/all/${key.api_id}` : `/keys?service=${service}`, { replace: true })
    } catch {
      notifyError('Could not create your key. Please try again.')
      setBusy(false)
    }
  }

  return (
    <div className="k-center">
      <form className={`k-frame k-hero${sal ? ' sal' : ''}`} onSubmit={submit}>
        <div>
          <div className={`k-eyebrow${sal ? ' sal' : ''}`}>{sal ? 'Free MuslimSalat API key' : 'Free API key'}</div>
          <h1 className="k-h1" style={{ marginTop: '8px' }}>{another ? 'A new key' : sal ? 'Your MuslimSalat key, ready in a minute' : 'One question, then your key is ready'}</h1>
          <p className="k-sub">Each key works for one service.{another ? '' : ' Nothing else to set up.'}</p>
        </div>
        <div>
          <div className="k-label" id="svc-q">Which service?</div>
          <div className="k-svcpick" role="group" aria-labelledby="svc-q">
            {['quran', 'salat'].map((s) => (
              <button type="button" key={s} className={`is-${s}`} aria-pressed={service === s} onClick={() => setService(s)}>
                <SvcLogo s={s} /><span><b>{SERVICES[s].name}</b><span className="t">{SERVICES[s].blurb}</span></span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="k-label" id="where-q">Where will it run?</div>
          <div className="k-choices" role="group" aria-labelledby="where-q">
            {CHOICES.map((c) => (
              <button type="button" key={c.id} className="k-choice" aria-pressed={where === c.id} onClick={() => setWhere(c.id)}>
                <span className="ic"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{c.icon}</svg></span>
                <b>{c.title}</b><span className="t">{c.text}</span>
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '14.4px', flexWrap: 'wrap' }}>
          {where === 'website' && (
            <div style={{ flex: '1 1 260px' }}>
              <label className="k-label" htmlFor="site">Your website address</label>
              <input id="site" className="k-input" placeholder={sal ? 'masjid-example.org' : 'example.com'} value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
          )}
          <div style={{ flex: '1 1 260px' }}>
            <label className="k-label" htmlFor="nm">Name it <span className="k-muted" style={{ fontWeight: 400 }}>(optional)</span></label>
            <input id="nm" className="k-input" placeholder={sal ? 'Masjid website' : 'My project'} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        </div>
        <div>
          <div className="k-label" id="use-q">How will it be used? <span className="k-req">required</span></div>
          <div className="k-choices" role="radiogroup" aria-labelledby="use-q" aria-required="true" aria-invalid={missing && !useType}>
            {USE_TYPES.map((u) => (
              <button type="button" key={u.id} className="k-choice" role="radio" aria-checked={useType === u.id} onClick={() => { setUseType(u.id); setMissing(false) }}>
                <b>{u.name}</b><span className="t">{u.text}</span>
              </button>
            ))}
          </div>
          {missing && !useType && <div className="k-err" role="alert" style={{ marginTop: 8 }}>Choose how the key will be used. You can change it later on the key's page.</div>}
          {!missing && <div className="k-muted" style={{ fontSize: 12.5, marginTop: 6 }}>The APIs are free either way. It helps us plan, and you can change it later.</div>}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <span className="k-muted" style={{ fontSize: '12.8px' }}>
            {sal ? 'Place lookup and prayer method start on our defaults. Change them on the key\'s page.' : 'You can change all of this later.'}
            {another && <> <Link to="/keys/all" style={{ textDecoration: 'underline' }}>Cancel</Link></>}
          </span>
          <button type="submit" className={`k-btn ${sal ? 'ps' : 'p'}`} disabled={busy} style={{ minHeight: 48, padding: '0 25.6px' }}>
            {busy ? 'Creating…' : sal ? 'Create my MuslimSalat key' : 'Create my Quran key'}
          </button>
        </div>
      </form>
    </div>
  )
}
export default GetKey
