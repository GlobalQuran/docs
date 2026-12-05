/** "Put it to work" for a MuslimSalat key: the prayer-times widget, the Qibla compass, or an API call, with the key already in the code. */
import React, { useEffect, useState } from 'react'
import { KCopy } from './ui'

const MS = 'https://muslimsalat.com'
const DESIGNS = [['astrolabe', 'Astrolabe'], ['dome', 'Dome'], ['window', 'Window'], ['thread', 'Thread'], ['manuscript', 'Manuscript'], ['arch', 'Arch']]
const TABS = [['widget', 'Prayer times on my site'], ['qibla', 'Qibla compass'], ['api', 'API call']]

const slug = (s) => s.trim().toLowerCase().replace(/\s+/g, '-') || 'london'

/** The real answer of the call, fetched again a moment after the place or period stops changing. */
const LiveJSON = ({ url }) => {
  const [state, setState] = useState({ busy: true })
  useEffect(() => {
    const ctl = new AbortController()
    setState((s) => ({ ...s, busy: true }))
    const t = setTimeout(async () => {
      const t0 = performance.now()
      try {
        const r = await fetch(url, { signal: ctl.signal })
        const text = await r.text()
        let body = text
        try { body = JSON.stringify(JSON.parse(text), null, 2) } catch (e) { /* not JSON: show as it came */ }
        setState({ busy: false, status: r.status, ms: Math.round(performance.now() - t0), body })
      } catch (e) {
        if (!ctl.signal.aborted) setState({ busy: false, error: 'The call could not be made from this page. Try the URL in a new tab.' })
      }
    }, 600)
    return () => { clearTimeout(t); ctl.abort() }
  }, [url])
  return (
    <div className="k-preview">
      <div className="tb" style={{ justifyContent: 'space-between' }}>
        <span style={{ display: 'flex', gap: 5 }}><s /><s /><s /></span>
        <span className="k-muted" style={{ fontSize: 11.5 }}>
          {state.busy ? 'Calling…' : state.error ? 'Failed' : `HTTP ${state.status} · ${state.ms} ms`}
        </span>
      </div>
      <pre className="k-json" aria-live="polite" aria-busy={state.busy}>{state.error || state.body || ''}</pre>
    </div>
  )
}

const SalatGuide = ({ apiKey }) => {
  const [tab, setTab] = useState('widget')
  const [place, setPlace] = useState('London')
  const [design, setDesign] = useState('astrolabe')
  const [color, setColor] = useState('dark')
  const [period, setPeriod] = useState('weekly')

  const q = new URLSearchParams({ location: slug(place), style: 'panel', design, color, header: 'yes', key: apiKey })
  const widgetSrc = `${MS}/code/mstimes.php?${q.toString()}`
  const widget = `<iframe src="${widgetSrc}" width="340" height="480" style="border:0" title="Prayer times"></iframe>`
  const qiblaSrc = `${MS}/qibla?city=${encodeURIComponent(slug(place))}&key=${apiKey}`
  const qibla = `<iframe src="${qiblaSrc}" width="360" height="560" style="border:0" allow="accelerometer; magnetometer; gyroscope" title="Qibla finder"></iframe>`
  const call = `${MS}/${encodeURIComponent(slug(place))}/${period}.json?key=${apiKey}`
  const curl = `curl "${call}"`
  const js = `const r = await fetch("${call}");\nconst data = await r.json();\nconsole.log(data.items[0]); // fajr, dhuhr, asr, maghrib, isha`

  return (
    <section className="k-card" style={{ padding: '24px 25.6px' }} aria-labelledby="work-h">
      <h2 className="k-h2" id="work-h">Put it to work</h2>
      <div className="k-seg2" role="group" aria-label="What do you want to add?" style={{ margin: '14.4px 0 22.4px' }}>
        {TABS.map(([id, label]) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}
      </div>
      <div className="k-builder">
        <div className="k-bl" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="k-two" style={{ gap: 12 }}>
            <div className="l" style={{ flex: '1 1 160px' }}>
              <label className="k-label" htmlFor="sg-p">Place</label>
              <input id="sg-p" className="k-input" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="London" />
            </div>
            {tab === 'widget' && (
              <div className="r" style={{ flex: '1 1 160px' }}>
                <label className="k-label" htmlFor="sg-d">Design</label>
                <select id="sg-d" className="k-input" value={design} onChange={(e) => setDesign(e.target.value)}>
                  {DESIGNS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            )}
            {tab === 'api' && (
              <div className="r" style={{ flex: '1 1 140px' }}>
                <label className="k-label" htmlFor="sg-t">Period</label>
                <select id="sg-t" className="k-input" value={period} onChange={(e) => setPeriod(e.target.value)}>
                  <option value="daily">One day</option><option value="weekly">A week</option><option value="monthly">A month</option><option value="ramadan">Ramadan</option>
                </select>
              </div>
            )}
            {tab === 'widget' && (
              <div className="r" style={{ flex: '1 1 120px' }}>
                <label className="k-label" htmlFor="sg-c">Colours</label>
                <select id="sg-c" className="k-input" value={color} onChange={(e) => setColor(e.target.value)}>
                  <option value="dark">Dark</option><option value="light">Light</option><option value="auto">Follow the visitor</option>
                </select>
              </div>
            )}
          </div>
          {tab === 'widget' && <>
            <div className="k-cap"><span>Paste this where the times should show</span><KCopy text={widget} small /></div>
            <div className="k-code" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{widget}</div>
            <div className="k-note">More options (language, size, Asr, countdown) on <a href={`${MS}/code/`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>the MuslimSalat widget builder</a>.</div>
          </>}
          {tab === 'qibla' && <>
            <div className="k-cap"><span>A live Qibla finder for phones</span><KCopy text={qibla} small /></div>
            <div className="k-code" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{qibla}</div>
            <div className="k-note">Or a still picture: <span className="k-mono">{`${MS}/qibla_compass/300/119.svg`}</span> (the number is the direction in degrees).</div>
          </>}
          {tab === 'api' && <>
            <div className="k-cap"><span>{{ daily: 'One day', weekly: 'A week', monthly: 'A month', ramadan: 'All of Ramadan' }[period]} of prayer times as JSON</span><KCopy text={call} small label="Copy URL" /></div>
            <div className="k-code" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{curl}</div>
            <div className="k-cap" style={{ marginTop: 6 }}><span>JavaScript</span><KCopy text={js} small /></div>
            <div className="k-code">{js}</div>
            <div className="k-note">Every parameter (method, asr, dates, Ramadan, calendars) is on <a href={`${MS}/api/`} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }}>muslimsalat.com/api</a>.</div>
          </>}
        </div>
        <div className="k-br">
          {tab === 'widget' && <div className="k-preview"><div className="tb"><s /><s /><s /></div>
            <iframe title="Prayer times preview" src={widgetSrc} style={{ display: 'block', width: '100%', height: 480, border: 0 }} loading="lazy" /></div>}
          {tab === 'qibla' && <>
            <div className="k-preview"><div className="tb"><s /><s /><s /></div>
              <iframe title="Qibla finder preview" src={qiblaSrc} allow="accelerometer; magnetometer; gyroscope" style={{ display: 'block', width: '100%', height: 560, border: 0 }} loading="lazy" /></div>
            <div className="k-muted" style={{ fontSize: 12.8, marginTop: 8, textAlign: 'center' }}>On a phone the compass turns with the phone. On a computer it shows the direction from north.</div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 14 }}>
              <img src={`${MS}/qibla_compass/160/119.svg`} width="80" height="80" alt="Still Qibla compass picture, 119 degrees" loading="lazy" />
              <span className="k-muted" style={{ fontSize: 12.8 }}>The still picture, for places where a live page cannot go.</span>
            </div>
          </>}
          {tab === 'api' && <LiveJSON url={call} />}
          {tab === 'api' && <div className="k-muted" style={{ fontSize: 12.8, lineHeight: 1.6, marginTop: 8 }}>
            Your key's settings (how places are found, prayer method, Asr) apply to every call. A call can still pass its own <span className="k-mono">method</span> or <span className="k-mono">asr</span>.
          </div>}
        </div>
      </div>
    </section>
  )
}
export default SalatGuide
