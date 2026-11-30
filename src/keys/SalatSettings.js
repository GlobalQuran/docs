/** A key's MuslimSalat settings: where places are looked up (ours, or the user's own GeoNames / Google account), default prayer method and Asr. */
import React, { useEffect, useState } from 'react'
import { getKeySettings, putKeySettings } from './api'
import { ASR, METHODS, PLACES } from './salatOptions'
import { notifyError, notifySuccess, Spinner } from './ui'

const SalatSettings = ({ apiKey }) => {
  const [s, setS] = useState(null)
  const [places, setPlaces] = useState('default')
  const [geoUser, setGeoUser] = useState('')
  const [gKey, setGKey] = useState('')
  const [method, setMethod] = useState('')
  const [asr, setAsr] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getKeySettings(apiKey).then((all) => {
      const v = all?.salat || {}
      setS(v); setPlaces(v.places || 'default'); setGeoUser(v.geonames_user || ''); setMethod(v.method || ''); setAsr(v.asr || '')
    }).catch(() => setS({}))
  }, [apiKey])

  if (!s) return <Spinner text="Loading settings…" />

  const savedGoogle = s.places === 'google' && s.google_key_masked
  const missing = places === 'geonames' ? !geoUser.trim() : places === 'google' ? !(gKey.trim() || savedGoogle) : false

  const save = async () => {
    setErr('')
    if (missing) { setErr(places === 'geonames' ? 'Enter your GeoNames username.' : 'Enter your Google Maps API key.'); return }
    setBusy(true)
    try {
      const out = await putKeySettings(apiKey, 'salat', { places, geonames_user: geoUser.trim(), google_key: gKey.trim(), method, asr })
      setS(out); setGKey(''); notifySuccess('Saved. MuslimSalat uses it within 5 minutes.')
    } catch (e) {
      setErr(e.detail || 'Could not save. Please try again.'); notifyError('Not saved')
    } finally { setBusy(false) }
  }

  return (
    <>
      <div role="radiogroup" aria-label="Find places with" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="k-label" style={{ marginBottom: 0 }}>Find places with</div>
        {PLACES.map((p) => (
          <div key={p.id} className="k-radio sal" role="radio" aria-checked={places === p.id} tabIndex={0}
            onClick={() => { setPlaces(p.id); setErr('') }} onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); setPlaces(p.id) } }}>
            <i /><div style={{ flex: 1, minWidth: 0 }}>
              <b style={{ fontSize: 14.4 }}>{p.name}</b><div className="k-muted" style={{ fontSize: 12 }}>{p.text}</div>
              {places === 'geonames' && p.id === 'geonames' && (
                <div style={{ marginTop: 8 }} onClick={(e) => e.stopPropagation()}>
                  <label className="k-label" htmlFor="st-g">GeoNames username <span className="k-req">required</span></label>
                  <input id="st-g" className="k-input" value={geoUser} onChange={(e) => setGeoUser(e.target.value)} placeholder="your-geonames-username" autoComplete="off" aria-required="true" aria-invalid={!!err && !geoUser.trim()} />
                </div>
              )}
              {places === 'google' && p.id === 'google' && (
                <div style={{ marginTop: 8 }} onClick={(e) => e.stopPropagation()}>
                  <label className="k-label" htmlFor="st-k">Google Maps API key {savedGoogle ? <span className="k-muted" style={{ fontWeight: 400 }}>(saved: {s.google_key_masked}; leave empty to keep it)</span> : <span className="k-req">required</span>}</label>
                  <input id="st-k" className="k-input k-mono" value={gKey} onChange={(e) => setGKey(e.target.value)} placeholder={savedGoogle ? 'Leave empty to keep the saved key' : 'AIza…'} autoComplete="off" spellCheck={false} aria-required={!savedGoogle} aria-invalid={!!err && !gKey.trim() && !savedGoogle} />
                  <div className="k-muted" style={{ fontSize: 12, marginTop: 4 }}>Restrict it in Google Cloud to the Geocoding API. It is stored for this key only and never shown in full again.</div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="k-set">
        <label className="k-label" htmlFor="st-m">Prayer method</label>
        <select id="st-m" className="k-input" value={method} onChange={(e) => setMethod(e.target.value)}>{METHODS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <label className="k-label" htmlFor="st-a">Asr</label>
        <select id="st-a" className="k-input" value={asr} onChange={(e) => setAsr(e.target.value)}>{ASR.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </div>
      <div className="k-muted" style={{ fontSize: 12.5 }}>Used when a request does not say. A request can still pass its own <span className="k-mono">method</span> or <span className="k-mono">asr</span>.</div>
      {err && <div className="k-err" role="alert">{err}</div>}
      <div><button className="k-btn s ps" onClick={save} disabled={busy || missing}>{busy ? 'Saving…' : 'Save settings'}</button></div>
    </>
  )
}
export default SalatSettings
