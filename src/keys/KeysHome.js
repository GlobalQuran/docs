/** Step 2: home. Shows the key for one service, and the code for that service. A Quran / MuslimSalat switch appears once the user has keys for both. */
import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getKeySettings } from './api'
import { getKeyType, getLastService, loadAllKeys, mainKeyFor, SERVICES, servicesHeld, setLastService } from './data'
import Guides from './Guides'
import HelpLinks from './HelpLinks'
import SalatGuide from './SalatGuide'
import { placesLabel, methodLabel } from './salatOptions'
import { KCopy as CopyButton, Spinner, SvcLogo } from './ui'

const SalatHelp = () => (
  <div className="k-help">
    <a className="k-link" href="https://muslimsalat.com/api/" target="_blank" rel="noopener noreferrer"><span className="ic s">{'{ }'}</span><div><b>MuslimSalat API docs</b><span>Every parameter, with a live try-it box</span></div></a>
    <a className="k-link" href="https://muslimsalat.com/code/" target="_blank" rel="noopener noreferrer"><span className="ic s">▦</span><div><b>Widgets</b><span>Six designs, 39 languages</span></div></a>
    <Link className="k-link" to="/contact?subject=MuslimSalat%20API"><span className="ic s">?</span><div><b>Need help?</b><span>Ask us. A person answers.</span></div></Link>
  </div>
)

const KeysHome = () => {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [rows, setRows] = useState(null)
  const [service, setService] = useState(null)
  const [settings, setSettings] = useState(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    loadAllKeys()
      .then(({ rows: r }) => {
        const held = servicesHeld(r)
        if (!held.length) { navigate(`/keys/start${window.location.search}`, { replace: true }); return }
        const want = params.get('service') || (params.get('for') === 'salat' ? 'salat' : null) || getLastService()
        setRows(r)
        setService(held.includes(want) ? want : held[0])
      })
      .catch(() => setError(true))
  }, [navigate, params])

  const row = rows && service ? mainKeyFor(rows, service) : null
  useEffect(() => {
    setSettings(null)
    if (row && service === 'salat') getKeySettings(row.key.api_key).then((s) => setSettings(s?.salat || {})).catch(() => setSettings({}))
  }, [row?.key.api_key, service]) // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <div className="k-center"><div className="k-card k-hero">Could not load your key. Please refresh.</div></div>
  if (!row) return <div className="k-center"><Spinner text="Loading your key..." /></div>

  const held = servicesHeld(rows)
  const sal = service === 'salat'
  const other = sal ? 'quran' : 'salat'
  const pick = (s) => { setService(s); setLastService(s) }
  const domains = row.key.allowed_domains?.length ? row.key.allowed_domains.join(', ') : null
  const count = rows.filter((r) => r.service === service || r.service === 'both').length

  return (
    <div className="k-wrap">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 className="k-h1">Your {SERVICES[service].short} API key</h1>
          <p className="k-sub">{row.app.name || 'My key'}{domains ? ` · works on ${domains}` : ' · works anywhere'}</p>
        </div>
        {held.length > 1 && (
          <div className="k-seg2" role="group" aria-label="Which key">
            {held.map((s) => <button key={s} aria-pressed={service === s} onClick={() => pick(s)} style={{ display: 'inline-flex', gap: 7, alignItems: 'center' }}><SvcLogo s={s} size={20} />{SERVICES[s].short} key</button>)}
          </div>
        )}
      </div>
      <div className={`k-frame${sal ? ' sal' : ''}`} style={{ padding: '22.4px 25.6px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10.4 }}>
          <div className={`k-lbl${sal ? ' sal' : ''}`} style={{ margin: 0 }}>Your key</div>
          {row.service === 'both'
            ? <span className="k-svc is-both">Older key: works for Quran and MuslimSalat</span>
            : <span className={`k-svc is-${service}`}>{SERVICES[service].name} only</span>}
        </div>
        <div className="k-keybox">
          <span className="k-mono">{row.key.api_key}</span>
          <CopyButton text={row.key.api_key} primary label="Copy key" />
        </div>
        <div className="k-note">
          Keep it private.
          {sal && settings && <> Places found with {placesLabel(settings.places)} · Prayer method: {methodLabel(settings.method)}.</>}
          {' '}<Link to={`/keys/all/${row.key.api_id}`} style={{ textDecoration: 'underline' }}>Usage and settings</Link>
          {count > 1 ? ` · you have ${count} ${SERVICES[service].short} keys under All keys.` : ''}
        </div>
      </div>
      {sal ? <SalatHelp /> : <HelpLinks />}
      {sal ? <SalatGuide apiKey={row.key.api_key} /> : <Guides apiKey={row.key.api_key} initial={getKeyType()} />}
      {held.length === 1 && (
        <div className="k-card k-other">
          <SvcLogo s={other} size={34} />
          <div style={{ flex: '1 1 240px' }}>
            <b>{sal ? 'Want the Quran text and audio too?' : 'Want prayer times too?'}</b>
            <div className="k-note" style={{ marginTop: 2 }}>{SERVICES[other].name} needs its own key. It takes a minute.</div>
          </div>
          <Link className="k-btn s" to={`/keys/start?service=${other}`}>Get a {SERVICES[other].short} key</Link>
        </div>
      )}
    </div>
  )
}
export default KeysHome
