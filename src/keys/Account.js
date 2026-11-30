/** Account: settings for every key. Commercial use is set once here, not per key. */
import React, { useEffect, useState } from 'react'
import { getAccount, putAccount } from './api'
import KeysTabs from './KeysTabs'
import { notifyError, notifySuccess, Spinner } from './ui'
import { useSession } from '../gq/auth'

const Account = () => {
  const { user } = useSession()
  const [a, setA] = useState(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => { getAccount().then(setA).catch(() => setA({ is_commercial: false, commercial_org: '', commercial_website: '' })) }, [])
  if (!a) return <div className="k-center"><Spinner text="Loading your account…" /></div>
  const set = (p) => setA({ ...a, ...p })
  const save = async () => {
    setBusy(true)
    try { setA(await putAccount(a)); notifySuccess('Saved') } catch { notifyError('Could not save. Please try again.') } finally { setBusy(false) }
  }
  return (
    <div className="k-page" style={{ maxWidth: 820 }}>
      <KeysTabs />
      <div>
        <h1 className="k-h1">Account</h1>
        <p className="k-sub">These apply to every key you have.</p>
      </div>
      <div className="k-card k-sect">
        <h2 className="k-h3" style={{ margin: 0 }}>How will you use the APIs?</h2>
        <div className="k-choices" role="radiogroup" aria-label="How will you use the APIs?">
          <button type="button" className="k-choice" role="radio" aria-checked={!a.is_commercial} onClick={() => set({ is_commercial: false })}>
            <b>Non-commercial</b><span className="t">A masjid, a school, a personal or community project, a free app.</span>
          </button>
          <button type="button" className="k-choice" role="radio" aria-checked={a.is_commercial} onClick={() => set({ is_commercial: true })}>
            <b>Commercial</b><span className="t">A paid app, or a product or service of a business.</span>
          </button>
        </div>
        {a.is_commercial && (
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ flex: '1 1 240px' }}><label className="k-label" htmlFor="ac-o">Organisation <span className="k-muted" style={{ fontWeight: 400 }}>(optional)</span></label><input id="ac-o" className="k-input" value={a.commercial_org || ''} onChange={(e) => set({ commercial_org: e.target.value })} /></div>
            <div style={{ flex: '1 1 240px' }}><label className="k-label" htmlFor="ac-w">Website <span className="k-muted" style={{ fontWeight: 400 }}>(optional)</span></label><input id="ac-w" className="k-input" value={a.commercial_website || ''} onChange={(e) => set({ commercial_website: e.target.value })} placeholder="example.com" /></div>
          </div>
        )}
        <div className="k-muted" style={{ fontSize: 12.8 }}>The APIs stay free either way. It helps us plan.</div>
        <div><button className="k-btn p s" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
      </div>
      {user && (
        <div className="k-card k-sect">
          <h2 className="k-h3" style={{ margin: 0 }}>Signed in as</h2>
          <div>{user.name ? `${user.name} · ` : ''}{user.email}</div>
        </div>
      )}
    </div>
  )
}
export default Account
