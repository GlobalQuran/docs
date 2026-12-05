// Local testing only (REACT_APP_MOCK=1): answers the sign-in and key calls from memory so the key pages can be seen without an account.
// ?mock=quran or ?mock=salat on the first load: the user has only that kind of key. Default: one of each and an older key for both.
const now = new Date().toISOString();
const ago = (d) => new Date(Date.now() - d * 864e5).toISOString();
const only = (() => { try { const m = new URLSearchParams(window.location.search).get('mock'); if (m) sessionStorage.setItem('gq_mock', m); return sessionStorage.getItem('gq_mock'); } catch (e) { return null; } })();
const mkApp = (id, name, services, website) => ({ app_id: id, user_id: 1, name, description: null, website, is_commercial: false, use_type: id === 2 ? 'nonprofit' : null, is_payee: false, enabled_services: services, status: 'active', created_at: ago(id * 10), updated_at: now });
let apps = [mkApp(1, 'Reader app', ['quran', 'salat', 'hadith'], 'https://example.com'), mkApp(2, 'Masjid website', ['salat'], 'https://masjid-example.org'), mkApp(3, 'iPhone app', ['quran'], null)];
if (only === 'quran') apps = [apps[2]];
if (only === 'salat') apps = [apps[1]];
const key = (n, app, domains, created) => ({ api_id: n, api_key: `a19e3307f1c2d84b0e7a5c91d3f2b6c4e8d0${n}x${app}`, app_id: app, restriction_type: 'none', allowed_domains: domains, allowed_ips: null, allowed_user_agents: null, required_headers: null, blocked_patterns: null, status: 'active', created_at: created, last_access: ago(0.01 * n), last_ip: null });
const keys = { 1: [key(1, 1, ['example.com'], ago(300))], 2: [key(2, 2, ['masjid-example.org'], ago(5))], 3: [key(3, 3, null, ago(20))] };
let settings = { places: 'default' };
let account = { is_commercial: false, commercial_org: '', commercial_website: '' };
const real = window.fetch.bind(window);
window.fetch = (url, opts = {}) => {
  const u = String(url);
  const body = opts.body ? JSON.parse(opts.body) : null;
  const json = (b, status = 200) => Promise.resolve(new Response(b === null ? null : JSON.stringify(b), { status, headers: { 'Content-Type': 'application/json' } }));
  if (u.includes('/auth/me')) return json({ email: 'you@example.com', name: 'Test User' });
  const m = u.match(/\/apps\/(\d+)\/keys/);
  if (m) { const k = keys[m[1]] || []; return json({ keys: k, total: k.length, page: 1, page_size: 100, total_pages: 1 }); }
  const put = u.match(/\/apps\/(\d+)$/);
  if (put && opts.method === 'PUT') { apps = apps.map((a) => (String(a.app_id) === put[1] ? { ...a, ...body } : a)); return json(apps.find((a) => String(a.app_id) === put[1])); }
  if (u.includes('/apps')) return json({ apps, total: apps.length, page: 1, page_size: 100, total_pages: 1 });
  if (u.includes('/settings/salat')) {
    if (body.places === 'google' && !body.google_key && settings.places !== 'google') return json({ detail: 'Enter your Google Maps API key (Geocoding API enabled).' }, 422);
    settings = { places: body.places, geonames_user: body.geonames_user, google_key_masked: body.places === 'google' ? (body.google_key ? `${body.google_key.slice(0, 4)}…${body.google_key.slice(-4)}` : settings.google_key_masked) : '', method: body.method, asr: body.asr };
    return json(settings);
  }
  if (u.includes('/settings')) return json({ salat: settings });
  if (u.includes('/usage')) {
    const days = Number(new URL(u).searchParams.get('days') || 30);
    const series = Array.from({ length: days }, (_, i) => ({ date: new Date(Date.now() - (days - 1 - i) * 864e5).toISOString().slice(0, 10), requests: Math.round(8000 + 5000 * Math.abs(Math.sin(i * 1.7))) }));
    return json({ days: series, today: series[days - 1].requests, period_total: series.reduce((a, d) => a + d.requests, 0), total_requests: 1834221, per_minute_limit: 600, days_over_limit: 2, peak_over_limit: 734, last_access: now });
  }
  if (u.includes('/account')) { if (opts.method === 'PUT') account = { ...account, ...body }; return json(account); }
  if (u.includes('/interest/')) { console.info('mock interest', body); return json(null, 204); }
  return real(url, opts);
};
