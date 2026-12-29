/* Small helpers shared by every script: element lookup, HTML escaping, saved settings and local dates. */

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k, d){ try { return localStorage.getItem(k) ?? d } catch { return d } },
  set(k, v){ try { localStorage.setItem(k, v) } catch {} },
  del(k){ try { localStorage.removeItem(k) } catch {} }
};

/* local dates, never UTC */
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parseDay = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d) };
const addDays = n => { const d = today(); d.setDate(d.getDate()+n); return ymd(d) };
const fmtDate = s => parseDay(s).toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric', year:'numeric'});
const daysUntil = s => Math.round((parseDay(s) - today()) / 864e5);

