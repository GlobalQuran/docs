import { createApp, listApps, createAPIKey, listAppKeys, updateRestrictions } from './api';

/** The services a key can be for. Hadith stays out until the service exists. */
export const SERVICES = {
  quran: { id: 'quran', name: 'Quran API', short: 'Quran', letter: 'Q', blurb: 'Text, translations, audio' },
  salat: { id: 'salat', name: 'MuslimSalat API', short: 'MuslimSalat', letter: 'S', blurb: 'Prayer times, Qibla, calendars' },
};
export const SERVICE_IDS = ['quran', 'salat'];

/** A key works for one service ("quran" or "salat"). Keys made before December 2026 work for both: "both". */
export const serviceOf = (app) => {
  const on = (app.enabled_services || []).filter((s) => SERVICE_IDS.includes(s));
  return on.length === 1 ? on[0] : 'both';
};
/** How a key is used: asked when a key is made, changeable on its page. */
export const USE_TYPES = [
  { id: 'personal', name: 'Personal', text: 'Just me: a personal site, a learning project, a free hobby app.' },
  { id: 'nonprofit', name: 'Non-profit', text: 'A masjid, charity, school or community group.' },
  { id: 'commercial', name: 'Commercial', text: 'A business, or a paid app or service.' },
];
export const useTypeName = (id) => (USE_TYPES.find((u) => u.id === id) || {}).name || 'Not set';

export const coversService = (row, s) => row.service === s || row.service === 'both';

let hasKeysNow = null;
export const getHasKeys = () => hasKeysNow;
const setHasKeys = (v) => { if (hasKeysNow !== v) { hasKeysNow = v; window.dispatchEvent(new Event('gq-haskeys')); } };

export async function loadAllKeys() {
  const { apps } = await listApps(1, 100);
  const perApp = await Promise.all(apps.map(async (app) => (await listAppKeys(app.app_id, 1, 100)).keys.map((key) => ({ key, app, service: serviceOf(app) }))));
  const rows = perApp.flat().sort((a, b) => b.key.created_at.localeCompare(a.key.created_at));
  setHasKeys(rows.length > 0);
  return { apps, rows };
}

/** The key the home page shows for a service: the newest active one that works for it. */
export const mainKeyFor = (rows, s) => {
  const mine = rows.filter((r) => coversService(r, s));
  return mine.find((r) => r.key.status === 'active') || mine[0] || null;
};
export const servicesHeld = (rows) => SERVICE_IDS.filter((s) => rows.some((r) => coversService(r, s)));

export const maskKey = (k) => (k.length > 20 ? `${k.slice(0, 16)}…` : k);
export const splitLines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);

/** "Reader app", or "Reader app · key 2" when an older project has more than one key */
export function labelFor(row, rows) {
  const name = row.app.name || 'My key';
  const mine = rows.filter((r) => r.app.app_id === row.app.app_id).sort((a, b) => a.key.created_at.localeCompare(b.key.created_at));
  return mine.length > 1 ? `${name} · key ${mine.findIndex((r) => r.key.api_key === row.key.api_key) + 1}` : name;
}

const domainOf = (site) => site.replace(/^https?:\/\//, '').replace(/\/.*$/, '');

/** A new key for one service. Each key gets its own (hidden) project holding its name and website. */
export async function createKey({ service, name, website = '', lockToWebsite = false, useType }) {
  const site = website.trim();
  const app = await createApp({
    name: name.trim() || (service === 'salat' ? 'My MuslimSalat key' : 'My Quran key'),
    website: site ? (site.startsWith('http') ? site : `https://${site}`) : null,
    use_type: useType,
    is_commercial: useType === 'commercial',
    enabled_services: [service],
  });
  let key = await createAPIKey(app.app_id);
  if (lockToWebsite && site) {
    key = (await updateRestrictions(key.api_key, { restriction_type: 'none', allowed_domains: [domainOf(site)] })) || key;
  }
  return { key, app };
}

/** "?for=salat": the visitor came from muslimsalat.com */
export const cameFor = () => {
  try { return new URLSearchParams(window.location.search).get('for') === 'salat' ? 'salat' : 'quran'; } catch (e) { return 'quran'; }
};

const TYPE_KEY = 'gq_key_type';
export const getKeyType = () => { try { const v = localStorage.getItem(TYPE_KEY); return v === 'mobile' || v === 'server' ? v : 'website'; } catch (e) { return 'website'; } };
export const setKeyType = (t) => { try { localStorage.setItem(TYPE_KEY, t); } catch (e) { /* private mode */ } };
const SVC_KEY = 'gq_key_service';
export const getLastService = () => { try { return localStorage.getItem(SVC_KEY) === 'salat' ? 'salat' : 'quran'; } catch (e) { return 'quran'; } };
export const setLastService = (s) => { try { localStorage.setItem(SVC_KEY, s); } catch (e) { /* private mode */ } };

export const fmt = (n) => (n || 0).toLocaleString('en-GB');
