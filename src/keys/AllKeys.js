/** Step 3: all keys. A list with service filters and a search; a key opens on its own page (/keys/all/:id). */
import React, { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { coversService, labelFor, loadAllKeys, maskKey, SERVICES } from './data'
import { InterestButton } from './InterestDialog'
import KeysTabs from './KeysTabs'
import { Spinner, SvcBadge, SvcLogo } from './ui'

export const StatusPill = ({ status }) => (
  <span className={`k-pill ${status === 'active' ? 'ok' : 'off'}`}>{status === 'active' ? 'Active' : status === 'blocked' ? 'Blocked' : 'Suspended'}</span>
)

const ago = (iso) => {
  if (!iso) return 'never'
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (m < 2) return 'just now'
  if (m < 60) return `${m} min ago`
  if (m < 60 * 24) return `${Math.round(m / 60)} h ago`
  const d = Math.round(m / 1440)
  return d < 31 ? `${d} days ago` : new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
export { ago }

const NewKeyMenu = () => {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  useEffect(() => {
    if (!open) return undefined
    const close = () => setOpen(false)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [open])
  return (
    <div className="k-menu">
      <button type="button" className="k-btn p" aria-haspopup="menu" aria-expanded={open} onClick={(e) => { e.stopPropagation(); setOpen(!open) }}>+ New key ▾</button>
      {open && (
        <div className="k-pop" role="menu">
          {['quran', 'salat'].map((s) => (
            <button type="button" role="menuitem" key={s} onClick={() => navigate(`/keys/start?service=${s}&another=1`)}><SvcLogo s={s} size={24} />{SERVICES[s].short} key</button>
          ))}
        </div>
      )}
    </div>
  )
}

const AllKeys = () => {
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [error, setError] = useState(false)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => { loadAllKeys().then(setData).catch(() => setError(true)) }, [])

  const rows = useMemo(() => data?.rows ?? [], [data])
  const shown = useMemo(() => rows.filter((r) => (filter === 'all' || coversService(r, filter))
    && (!query || `${r.app.name || ''} ${(r.key.allowed_domains || []).join(' ')} ${r.app.website || ''}`.toLowerCase().includes(query.toLowerCase()))), [rows, filter, query])

  if (error) return <div className="k-center"><div className="k-card k-hero">Could not load your keys. Please refresh.</div></div>
  if (!data) return <div className="k-center"><Spinner text="Loading your keys..." /></div>
  if (rows.length === 0) return <Navigate to="/keys/start" replace />

  const count = (s) => rows.filter((r) => coversService(r, s)).length
  const open = (r) => navigate(`/keys/all/${r.key.api_id}`)

  return (
    <div className="k-page">
      <KeysTabs />
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 className="k-h1">All keys</h1>
          <p className="k-sub">Each key works for one service. Click a key to see its usage and settings.</p>
        </div>
        <NewKeyMenu />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div className="k-seg2" role="group" aria-label="Show keys for">
          {[['all', 'All', rows.length], ['quran', 'Quran', count('quran')], ['salat', 'MuslimSalat', count('salat')]].map(([id, label, n]) => (
            <button key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label} <span className="k-muted" style={{ fontWeight: 400 }}>{n}</span></button>
          ))}
        </div>
        <input className="k-input k-search" type="search" placeholder="Search by name or website" aria-label="Search keys" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="k-card" style={{ overflowX: 'auto' }}>
        <table className="k-table k-keys">
          <thead><tr><th>Key</th><th>Service</th><th>Where it runs</th><th>Last used</th><th>Status</th><th aria-label="Open" /></tr></thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.key.api_key} tabIndex={0} onClick={() => open(r)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(r) } }}>
                <td><Link to={`/keys/all/${r.key.api_id}`} onClick={(e) => e.stopPropagation()} style={{ fontWeight: 700, color: 'inherit', textDecoration: 'none' }}>{labelFor(r, rows)}</Link><div className="k-mono k-muted" style={{ fontSize: 12 }}>{maskKey(r.key.api_key)}</div></td>
                <td><SvcBadge s={r.service} /></td>
                <td className="k-muted">{r.key.allowed_domains?.length ? r.key.allowed_domains.join(', ') : 'Anywhere'}</td>
                <td className="k-muted">{ago(r.key.last_access)}</td>
                <td><StatusPill status={r.key.status} /></td>
                <td className="k-go" aria-hidden="true">›</td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td colSpan={6} className="k-muted">No keys match.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="k-card k-other">
        <div style={{ flex: '1 1 300px' }}>
          <b>Need more than the rate limit?</b>
          <div className="k-note" style={{ marginTop: 2 }}>A dedicated server is your own copy of the API: always on, no rate limit. Coming soon.</div>
        </div>
        <InterestButton />
      </div>
    </div>
  )
}
export default AllKeys
