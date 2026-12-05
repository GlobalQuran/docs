/** One key's page (/keys/all/:id): the key, usage by day, rate limit, where it runs, its service settings, suspend or delete. */
import React, { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { activateAPIKey, deleteAPIKey, getKeyUsage, revokeAPIKey, updateApp } from './api'
import { ago, StatusPill } from './AllKeys'
import { fmt, labelFor, loadAllKeys, SERVICES, USE_TYPES } from './data'
import { InterestButton } from './InterestDialog'
import KeyEditor from './KeyEditor'
import SalatSettings from './SalatSettings'
import { KCopy, notifyError, notifySuccess, Spinner, SvcBadge, SvcLogo } from './ui'

const Usage = ({ apiKey, sal }) => {
  const [days, setDays] = useState(30)
  const [u, setU] = useState(null)
  useEffect(() => { setU(null); getKeyUsage(apiKey, days).then(setU).catch(() => setU(false)) }, [apiKey, days])
  const max = u ? Math.max(1, ...u.days.map((d) => d.requests)) : 1
  const day = (iso) => new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return (
    <div className="k-card k-sect">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <h2 className="k-h3" style={{ margin: 0 }}>Usage</h2>
        <div className="k-seg2" role="group" aria-label="Period">
          {[7, 30, 90].map((n) => <button key={n} aria-pressed={days === n} onClick={() => setDays(n)}>{n} days</button>)}
        </div>
      </div>
      {u === null ? <Spinner text="Loading usage…" /> : u === false ? <div className="k-muted">Usage could not be loaded.</div> : <>
        <div className="k-stats">
          <div><span className="k-muted">Today</span><b>{fmt(u.today)}</b></div>
          <div><span className="k-muted">Last {days} days</span><b>{fmt(u.period_total)}</b></div>
          <div><span className="k-muted">All time</span><b>{fmt(u.total_requests)}</b></div>
        </div>
        <div className={`k-chart${sal ? ' sal' : ''}`} role="img" aria-label={`Requests per day for the last ${days} days, most on one day ${fmt(max)}`}>
          {u.days.map((d) => <i key={d.date} title={`${day(d.date)}: ${fmt(d.requests)}`} style={{ height: `${d.requests ? Math.max(3, (d.requests / max) * 100) : 1}%` }} />)}
        </div>
        <div className="k-muted" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
          <span>{day(u.days[0].date)}</span><span>Requests per day · highest {fmt(max)}</span><span>{day(u.days[u.days.length - 1].date)}</span>
        </div>
      </>}
    </div>
  )
}

const RateLimit = ({ apiKey, service }) => {
  const [u, setU] = useState(null)
  useEffect(() => { getKeyUsage(apiKey, 30).then(setU).catch(() => setU(false)) }, [apiKey])
  return (
    <div className="k-card k-sect">
      <h2 className="k-h3" style={{ margin: 0 }}>Rate limit</h2>
      <div><b style={{ font: '700 26px var(--serif)' }}>{u ? fmt(u.per_minute_limit) : '600'}</b> <span className="k-muted">requests a minute</span></div>
      {u && (u.days_over_limit
        ? <div className="k-warn">Over the limit on {u.days_over_limit} {u.days_over_limit === 1 ? 'day' : 'days'} in the last 30, up to {fmt(u.peak_over_limit)} requests in one minute. Requests over the limit are refused with 429.</div>
        : <div className="k-okline">Never over the limit in the last 30 days.</div>)}
      <div className="k-muted" style={{ fontSize: 13 }}>Limits are set by Global Quran. Need more, or no limit at all?</div>
      <div><InterestButton service={service === 'both' ? null : service} /></div>
    </div>
  )
}

/** How the key is used: personal, non-profit or commercial. Keys made before this was asked show "Not set yet". */
const UseType = ({ app, onSaved }) => {
  const [busy, setBusy] = useState(false)
  const set = async (id) => {
    if (id === app.use_type) return
    setBusy(true)
    try { await updateApp(app.app_id, { use_type: id }); await onSaved(); notifySuccess('Saved') }
    catch { notifyError('Could not save. Please try again.') } finally { setBusy(false) }
  }
  return (
    <div className="k-card k-sect">
      <h2 className="k-h3" style={{ margin: 0 }}>How this key is used</h2>
      {!app.use_type && <div className="k-warn">Not set yet. Please choose one: it helps us plan, and the API stays free either way.</div>}
      <div className="k-choices" role="radiogroup" aria-label="How this key is used" aria-busy={busy}>
        {USE_TYPES.map((u) => (
          <button type="button" key={u.id} className="k-choice" role="radio" aria-checked={app.use_type === u.id} disabled={busy} onClick={() => set(u.id)}>
            <b>{u.name}</b><span className="t">{u.text}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const KeyPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [renaming, setRenaming] = useState(null)
  const [busy, setBusy] = useState(false)

  const reload = useCallback(() => loadAllKeys().then(setData).catch(() => setError(true)), [])
  useEffect(() => { reload() }, [reload])

  if (error) return <div className="k-center"><div className="k-card k-hero">Could not load this key. Please refresh.</div></div>
  if (!data) return <div className="k-center"><Spinner text="Loading the key..." /></div>
  const row = data.rows.find((r) => String(r.key.api_id) === String(id))
  if (!row) return <div className="k-page"><div className="k-card k-hero">This key is not in your list. <Link to="/keys/all" style={{ textDecoration: 'underline' }}>All keys</Link></div></div>

  const k = row.key
  const svc = row.service
  const sal = svc === 'salat'
  const hasSalat = svc === 'salat' || svc === 'both'
  const name = labelFor(row, data.rows)

  const rename = async () => {
    const n = (renaming || '').trim()
    if (!n) { setRenaming(null); return }
    try { await updateApp(row.app.app_id, { name: n }); await reload(); notifySuccess('Renamed') } catch { notifyError('Could not rename') }
    setRenaming(null)
  }
  const toggle = async () => {
    if (k.status === 'active' && !window.confirm('Suspend this key? Apps using it stop working until you activate it again.')) return
    setBusy(true)
    try { await (k.status === 'active' ? revokeAPIKey(k.api_key) : activateAPIKey(k.api_key)); await reload() }
    catch { notifyError('Could not change the key. Please try again.') } finally { setBusy(false) }
  }
  const remove = async () => {
    if (!window.confirm(`Delete "${name}"? Apps using it stop working, and it disappears from your list. This cannot be undone.`)) return
    setBusy(true)
    try { await deleteAPIKey(k.api_key); notifySuccess('Key deleted'); navigate('/keys/all') }
    catch { notifyError('Could not delete the key. Please try again.'); setBusy(false) }
  }

  return (
    <div className="k-page">
      <nav className="k-crumbs" aria-label="Breadcrumb"><Link to="/keys">API keys</Link><span aria-hidden="true">›</span><Link to="/keys/all">All keys</Link><span aria-hidden="true">›</span><b aria-current="page">{name}</b></nav>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          {svc === 'both' ? <SvcLogo s="quran" size={42} /> : <SvcLogo s={svc} size={42} />}
          <div style={{ minWidth: 0 }}>
            {renaming === null
              ? <h1 className="k-h1" style={{ fontSize: 30 }}>{name} <button type="button" className="k-linkbtn" onClick={() => setRenaming(row.app.name || '')} style={{ fontSize: 13 }}>Rename</button></h1>
              : <div style={{ display: 'flex', gap: 8 }}><input className="k-input" autoFocus aria-label="Key name" value={renaming} onChange={(e) => setRenaming(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') rename(); if (e.key === 'Escape') setRenaming(null) }} /><button className="k-btn s p" onClick={rename}>Save</button></div>}
            <div className="k-sub" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <SvcBadge s={svc} long /> · made {new Date(k.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })} · last used {ago(k.last_access)}
            </div>
          </div>
        </div>
        <StatusPill status={k.status} />
      </div>

      <div className={`k-frame${sal ? ' sal' : ''}`} style={{ padding: '18px 22px' }}>
        <div className={`k-lbl${sal ? ' sal' : ''}`}>Your key</div>
        <div className="k-keybox"><span className="k-mono">{k.api_key}</span><KCopy text={k.api_key} primary label="Copy key" disabled={k.status !== 'active'} /></div>
        {svc === 'both' && <div className="k-note">Made before keys were per service, so it works for both the Quran API and MuslimSalat. It keeps working as it is.</div>}
      </div>

      <div className="k-kgrid">
        <Usage apiKey={k.api_key} sal={sal} />
        <RateLimit apiKey={k.api_key} service={svc} />
      </div>

      <div className="k-kgrid">
        <div className="k-card k-sect">
          <h2 className="k-h3" style={{ margin: 0 }}>Where it runs</h2>
          <KeyEditor apiKey={k} onChanged={reload} sal={sal} />
        </div>
        <div className="k-card k-sect">
          <h2 className="k-h3" style={{ margin: 0 }}>{hasSalat ? 'MuslimSalat settings' : 'Quran settings'}</h2>
          {hasSalat ? <SalatSettings apiKey={k.api_key} /> : <div className="k-empty">Nothing to set. Choose the text, translation and reciter in each request.</div>}
        </div>
      </div>

      <UseType app={row.app} onSaved={reload} />

      <div className="k-card k-sect k-danger">
        <h2 className="k-h3" style={{ margin: 0 }}>Suspend or delete</h2>
        <div className="k-muted" style={{ fontSize: 13 }}>Suspend stops the key until you activate it again. Delete removes it for good. If the key leaked, make a <Link to={`/keys/start?service=${svc === 'both' ? 'quran' : svc}&another=1`} style={{ textDecoration: 'underline' }}>new {SERVICES[svc === 'both' ? 'quran' : svc].short} key</Link>, move your app to it, then delete this one.</div>
        <div style={{ display: 'flex', gap: 9.6, flexWrap: 'wrap' }}>
          {k.status !== 'blocked' && <button className={`k-btn s${k.status === 'active' ? ' d' : ''}`} onClick={toggle} disabled={busy}>{k.status === 'active' ? 'Suspend key' : 'Activate key'}</button>}
          <button className="k-btn s d" onClick={remove} disabled={busy}>Delete key</button>
        </div>
      </div>
    </div>
  )
}
export default KeyPage
