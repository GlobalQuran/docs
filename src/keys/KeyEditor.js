/** Where one key may be used: anywhere, or only some websites; more restrictions (IPs, browsers, headers, blocked patterns) fold away. */
import React, { useEffect, useState } from 'react'
import { updateRestrictions } from './api'
import { splitLines } from './data'
import { notifyError, notifySuccess } from './ui'

const KeyEditor = ({ apiKey: k, onChanged, sal }) => {
  const [anywhere, setAnywhere] = useState(!k.allowed_domains?.length)
  const [domains, setDomains] = useState((k.allowed_domains ?? []).join('\n'))
  const [ips, setIps] = useState((k.allowed_ips ?? []).join('\n'))
  const [agents, setAgents] = useState((k.allowed_user_agents ?? []).join('\n'))
  const [headers, setHeaders] = useState(k.required_headers && Object.keys(k.required_headers).length ? JSON.stringify(k.required_headers, null, 2) : '')
  const [blocked, setBlocked] = useState((k.blocked_patterns ?? []).join('\n'))
  const [more, setMore] = useState(!!(k.allowed_ips?.length || k.allowed_user_agents?.length || (k.required_headers && Object.keys(k.required_headers).length) || k.blocked_patterns?.length))
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setAnywhere(!k.allowed_domains?.length)
    setDomains((k.allowed_domains ?? []).join('\n')); setIps((k.allowed_ips ?? []).join('\n'))
    setAgents((k.allowed_user_agents ?? []).join('\n')); setBlocked((k.blocked_patterns ?? []).join('\n'))
    setHeaders(k.required_headers && Object.keys(k.required_headers).length ? JSON.stringify(k.required_headers, null, 2) : '')
  }, [k.api_key, k.allowed_domains, k.allowed_ips, k.allowed_user_agents, k.required_headers, k.blocked_patterns])

  const orNull = (a) => (a.length ? a : null)

  const save = async () => {
    let parsedHeaders = null
    if (headers.trim()) {
      try { parsedHeaders = JSON.parse(headers) } catch { notifyError('Required headers must be valid JSON, like {"X-App": "mine"}'); return }
    }
    const list = splitLines(domains)
    if (!anywhere && list.length === 0) { notifyError('Add the website this key should work on'); return }
    setBusy(true)
    try {
      await updateRestrictions(k.api_key, {
        restriction_type: 'none',
        allowed_domains: anywhere ? null : list,
        allowed_ips: orNull(splitLines(ips)),
        allowed_user_agents: orNull(splitLines(agents)),
        required_headers: parsedHeaders,
        blocked_patterns: orNull(splitLines(blocked)),
      })
      notifySuccess('Saved')
      onChanged()
    } catch { notifyError('Could not save. Please try again.') } finally { setBusy(false) }
  }

  return (
    <>
      <div role="radiogroup" aria-label="Where can this key be used?" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div className="k-radio" role="radio" aria-checked={anywhere} tabIndex={0} onClick={() => setAnywhere(true)} onKeyDown={(e) => e.key === ' ' && setAnywhere(true)}>
          <i /><div><b style={{ fontSize: '14.4px' }}>Anywhere</b><div className="k-muted" style={{ fontSize: '12px' }}>Apps, servers and scripts. Anyone who gets the key can use it.</div></div>
        </div>
        <div className="k-radio" role="radio" aria-checked={!anywhere} tabIndex={0} onClick={() => setAnywhere(false)} onKeyDown={(e) => e.key === ' ' && setAnywhere(false)}>
          <i /><div style={{ flex: 1 }}>
            <b style={{ fontSize: '14.4px' }}>Only my websites</b><div className="k-muted" style={{ fontSize: '12px' }}>Safer for a site or web app. One per line.</div>
            {!anywhere && <textarea className="k-textarea" style={{ marginTop: '8px', minHeight: 60 }} aria-label="Allowed websites, one per line" value={domains} onChange={(e) => setDomains(e.target.value)} placeholder="example.com" onClick={(e) => e.stopPropagation()} />}
          </div>
        </div>
      </div>
      <button type="button" className="k-linkbtn" onClick={() => setMore(!more)} aria-expanded={more}>{more ? '▾ Fewer options' : '▸ More: IP addresses, browsers, headers, blocked patterns'}</button>
      {more && (
        <>
          <div><label className="k-label" htmlFor="ed-i">Allowed IP addresses (one per line)</label><textarea id="ed-i" className="k-textarea" value={ips} onChange={(e) => setIps(e.target.value)} placeholder="Any address" /></div>
          <div><label className="k-label" htmlFor="ed-u">Allowed browsers / user agents</label><textarea id="ed-u" className="k-textarea" value={agents} onChange={(e) => setAgents(e.target.value)} /></div>
          <div><label className="k-label" htmlFor="ed-h">Required headers (JSON)</label><textarea id="ed-h" className="k-textarea" value={headers} onChange={(e) => setHeaders(e.target.value)} placeholder='{"X-App": "mine"}' /></div>
          <div><label className="k-label" htmlFor="ed-b">Blocked patterns</label><textarea id="ed-b" className="k-textarea" value={blocked} onChange={(e) => setBlocked(e.target.value)} /></div>
        </>
      )}
      <div><button className={`k-btn s ${sal ? 'ps' : 'p'}`} onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
    </>
  )
}
export default KeyEditor
