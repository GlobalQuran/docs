import React from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSession } from './auth';

/** Second row shared by every page of the API section (keys, references, basics, help). */
const ApiShell = () => {
  const { user } = useSession();
  const { pathname, search } = useLocation();
  const items = user
    ? [['/keys', 'My key', true], ['/keys/all', 'All keys'], ['/api/reference', 'Quran API reference'], ['/how-it-works', 'How it works']]
    : [['/api', 'Get started', true], ['/api/reference', 'Quran API reference'], ['/how-it-works', 'How it works']];
  const onNewKey = pathname === '/keys/start' && search.includes('another=1');
  return (
    <div className="gq-new">
      <nav className="subrow" aria-label="API section">
        <div className="in">
          {items.map(([to, label, end]) => <NavLink key={to} to={to} end={!!end} className={({ isActive }) => (isActive ? 'on' : '')}>{label}</NavLink>)}
          <a href="https://muslimsalat.com/api/" target="_blank" rel="noopener noreferrer">MuslimSalat API reference ↗</a>
          <NavLink className="help" to="/contact?subject=API%20Support">Help</NavLink>
          {user && <Link className={`newkey${onNewKey ? ' on' : ''}`} to="/keys/start?another=1">+ New key</Link>}
        </div>
      </nav>
      <Outlet />
    </div>
  );
};
export default ApiShell;
