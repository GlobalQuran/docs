/** "Start a dedicated server": not built yet. Asks whether the user wants one and records the answer (yes, or just curious) for the admin. */
import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { sendInterest } from './api'

export const InterestButton = ({ service, className = 'k-btn s', children = 'Start a dedicated server' }) => {
  const [open, setOpen] = useState(false)
  return <>
    <button type="button" className={className} onClick={() => setOpen(true)}>{children}</button>
    {open && <InterestDialog service={service} onClose={() => setOpen(false)} />}
  </>
}

const InterestDialog = ({ service, onClose }) => {
  const [done, setDone] = useState(null)
  const box = useRef(null)
  useEffect(() => {
    box.current?.focus()
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onClose])

  const answer = async (a) => {
    try { await sendInterest(a, service) } catch (e) { /* the answer is a nice-to-have; never block the user */ }
    if (a === 'curious') onClose(); else setDone(a)
  }

  return (
    <div className="k-modal" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="k-frame k-dialog" role="dialog" aria-modal="true" aria-labelledby="ds-h" tabIndex={-1} ref={box}>
        <div className="k-eyebrow">Coming soon</div>
        <h2 className="k-h2" id="ds-h">Dedicated servers</h2>
        {done ? <>
          <p className="k-sub" style={{ margin: 0 }}>Thank you. We have noted your interest and will let you know when dedicated servers are ready.</p>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" className="k-btn p" onClick={onClose}>Close</button></div>
        </> : <>
          <p style={{ margin: 0, lineHeight: 1.6 }}>
            Are you interested in a dedicated server for your own website or app? Your own copy of the API on its own machine: always on, no rate limit, with its own address, paid monthly.
          </p>
          <p className="k-muted" style={{ margin: 0, fontSize: 14, lineHeight: 1.6 }}>
            We will build this if enough people want it. If you need it now, have a special need, or are going beyond the limits, <Link to="/contact?subject=Dedicated%20server" onClick={onClose} style={{ textDecoration: 'underline' }}>contact us</Link> and we can help you set up a server while we build this.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
            <button type="button" className="k-btn" onClick={() => answer('curious')}>I was just curious</button>
            <button type="button" className="k-btn p" onClick={() => answer('yes')}>Yes, I'm interested</button>
          </div>
        </>}
      </div>
    </div>
  )
}
export default InterestDialog
