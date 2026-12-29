/* Builds the page: film cards, the featured film, rating filters and the film details panel. */

/* ---------- state ---------- */
let films = SAMPLE, live = false, certFilter = 'All';
const PAGE_TITLE = document.title;

/* ---------- rendering ---------- */
const initials = n => n.split(/\s+/).map(w => w[0]).slice(0,2).join('');
const poster = f => {
  const [a,b] = f.colors || ['#1d6b45','#b8f26b'];
  return `<div class="poster" style="background:linear-gradient(160deg,${esc(a)} 0%,${esc(a)} 45%,${esc(b)} 160%)">${
    f.poster ? `<img src="${esc(f.poster)}" alt="Poster for ${esc(f.title)}" loading="lazy">` : `<span class="pt">${esc(f.title)}</span>`}</div>`;
};
const when = d => { const n = daysUntil(d); return n < 0 ? 'Out now' : n === 0 ? 'Opens today' : n === 1 ? 'Opens tomorrow' : `In ${n} days` };
const scoreBox = (cls, label, val, sub, pct, pending) => `<div class="score ${cls}"><span class="lab">${label}</span>${
  val == null ? `<span class="pending">${pending}</span>` :
  `<div class="val">${esc(val)}</div><span class="sub">${esc(sub)}</span><div class="bar"><i style="width:${Math.max(0,Math.min(100,pct))}%"></i></div>`}</div>`;
const critic = f => {
  if (!f.rt && !f.mc) return scoreBox('', 'Critics', null, '', 0, live && !hasOmdb() ? 'Add an OMDb key for critic scores' : 'Not yet reviewed');
  const main = f.rt || (f.mc + '/100');
  const pct = parseInt(f.rt || f.mc, 10);
  const sub = [f.rt && 'Rotten Tomatoes', f.mc && `Metacritic ${f.mc}`].filter(Boolean).join(' · ');
  return scoreBox('', 'Critics', main, sub, pct);
};
const card = f => `<article class="card">
  <div class="head"><button type="button" class="pbtn" data-film="${esc(f.id)}" aria-label="Details for ${esc(f.title)}">${poster(f)}</button><div>
    <h3><button type="button" class="tl" data-film="${esc(f.id)}">${esc(f.title)}</button></h3>
    <div class="meta"><span class="cert ${f.cert ? '' : 'none'}" title="Age rating">${esc(f.cert || 'NR')}</span><span>${esc(fmtDate(f.date))}</span></div>
    <div class="meta"><span>${esc(when(f.date))}</span>${f.runtime ? `<span>· ${esc(f.runtime)} min</span>` : ''}${f.genres ? `<span>· ${esc(f.genres)}</span>` : ''}</div>
    <p class="ov">${esc(f.overview || 'No synopsis yet.')}</p>
    <button type="button" class="more" data-film="${esc(f.id)}">Synopsis, cast and crew</button>
  </div></div>
  <div class="scores">
    ${scoreBox('pred', 'Predicted', f.pred == null ? null : f.pred.toFixed(1), f.predNote || '', f.pred*10, 'Not enough past films')}
    ${scoreBox('', 'Users', f.user && f.votes >= 5 ? f.user.toFixed(1) : null, `${f.votes} votes`, (f.user||0)*10, 'Not yet reviewed')}
    ${critic(f)}
  </div>
  <div class="cast" aria-label="Top cast">${(f.cast.length ? f.cast : []).map(c => `<div class="person">
    <div class="face">${c.photo ? `<img src="${esc(c.photo)}" alt="" loading="lazy">` : esc(initials(c.name))}</div>
    <b>${esc(c.name)}</b><span>${esc(c.role || '')}</span></div>`).join('') || '<span class="note">Cast not announced</span>'}</div>
  ${f.review ? `<div class="rev"><q>${esc(f.review.text)}</q><small>User review by ${esc(f.review.by)}</small></div>` : ''}
</article>`;

function feature(){
  const f = [...films].filter(x => daysUntil(x.date) >= 0).sort((a,b) => b.pop - a.pop)[0] || films[0];
  if (!f) { $('feature').innerHTML = ''; return }
  const n = Math.max(0, daysUntil(f.date));
  $('feature').innerHTML = `${poster(f)}<div>
    <span class="kicker">Most anticipated</span>
    <h2><button type="button" class="tl" data-film="${esc(f.id)}">${esc(f.title)}</button></h2>
    <div class="meta"><span class="cert ${f.cert ? '' : 'none'}">${esc(f.cert || 'NR')}</span><span>${esc(fmtDate(f.date))}</span></div>
    <p class="ov">${esc(f.overview || '')}</p>
    <div class="count">
      <div><b>${n}</b><span>days to go</span></div>
      <div><b style="color:var(--gold)">${f.pred == null ? '–' : f.pred.toFixed(1)}</b><span>predicted</span></div>
      <div><b>${esc(f.cast[0]?.name.split(' ').slice(-1)[0] || '–')}</b><span>leading</span></div>
    </div></div>`;
  const week = films.filter(x => { const d = daysUntil(x.date); return d >= 0 && d <= 7 }).length;
  const reviewed = films.filter(x => (x.user && x.votes >= 5) || x.rt || x.mc).length;
  $('stats').innerHTML = `<div><b>${films.length}</b><span>films coming</span></div><div><b>${week}</b><span>opening this week</span></div><div><b>${reviewed}</b><span>with reviews so far</span></div>`;
}

function chips(){
  const certs = ['All', ...new Set(films.map(f => f.cert || 'Not rated'))];
  if (!certs.includes(certFilter)) certFilter = 'All';
  $('certs').innerHTML = certs.map(c => `<button type="button" class="chip" aria-pressed="${c === certFilter}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
}

function render(){
  const q = $('q').value.trim().toLowerCase();
  const sort = $('sort').value;
  let list = films.filter(f =>
    (certFilter === 'All' || (f.cert || 'Not rated') === certFilter) &&
    (!q || f.title.toLowerCase().includes(q) || f.cast.some(c => c.name.toLowerCase().includes(q))));
  const by = {date:(a,b) => a.date.localeCompare(b.date), pred:(a,b) => (b.pred ?? -1) - (a.pred ?? -1),
              pop:(a,b) => b.pop - a.pop, user:(a,b) => (b.votes >= 5 ? b.user : -1) - (a.votes >= 5 ? a.user : -1)};
  list.sort(by[sort]);
  $('grid').innerHTML = list.length ? list.map(card).join('') : '<div class="empty">No films match. Try another search or rating.</div>';
  store.set('cs_sort', sort);
}

function drawAll(){ feature(); chips(); render() }

/* ---------- film details panel ---------- */
const JOB_NAME = {'Original Music Composer':'Music', 'Director of Photography':'Cinematography', 'Screenplay':'Writer', 'Executive Producer':'Exec. producer'};
const jobLabel = jobs => [...new Set(jobs.map(j => JOB_NAME[j] || j))].join(', ');
const findFilm = id => films.find(x => String(x.id) === String(id));
/* Draws one film into the details panel and opens it. Routing (the #film-… link) lives in main.js. */
function showFilm(f){
  const castList = f.fullCast?.length ? f.fullCast : f.cast;
  const crew = f.crew || [];
  const facts = [
    ['Release', fmtDate(f.date) + ' · ' + when(f.date)], ['Age rating', f.cert || 'Not yet rated'],
    f.runtime && ['Runtime', `${Math.floor(f.runtime/60)}h ${f.runtime%60}m`], (f.allGenres || f.genres) && ['Genre', f.allGenres || f.genres],
    f.language && ['Language', f.language], f.studios && ['Studio', f.studios],
    f.budget && ['Budget', '$' + Math.round(f.budget/1e6) + ' million']
  ].filter(Boolean);
  const links = [f.trailer && `<a class="main" href="${esc(f.trailer)}" target="_blank" rel="noopener">Watch trailer</a>`,
    f.tmdbUrl && `<a href="${esc(f.tmdbUrl)}" target="_blank" rel="noopener">TMDB page</a>`,
    f.imdbUrl && `<a href="${esc(f.imdbUrl)}" target="_blank" rel="noopener">IMDb page</a>`].filter(Boolean);
  $('filmBody').innerHTML = `
    <button type="button" class="x" id="closeFilm" aria-label="Close">×</button>
    <div class="top">${poster(f)}<div>
      <h2>${esc(f.title)}</h2>
      ${f.tagline ? `<p class="tag">${esc(f.tagline)}</p>` : ''}
      <div class="facts">${facts.map(([k,v]) => `<span>${esc(k)} <b>${esc(v)}</b></span>`).join('')}</div>
      <p class="syn">${esc(f.synopsis || f.overview || 'No synopsis has been released yet.')}</p>
    </div></div>
    <div class="scores">
      ${scoreBox('pred', 'Predicted', f.pred == null ? null : f.pred.toFixed(1), f.predNote || '', f.pred*10, 'Not enough past films')}
      ${scoreBox('', 'Users', f.user && f.votes >= 5 ? f.user.toFixed(1) : null, `${f.votes} votes`, (f.user||0)*10, 'Not yet reviewed')}
      ${critic(f)}
    </div>
    <section><h3>Cast</h3><div class="castgrid">${castList.map((c, i) => `<div class="person ${i < 3 ? 'lead' : ''}">
      <div class="face">${c.photo ? `<img src="${esc(c.photo)}" alt="" loading="lazy">` : esc(initials(c.name))}</div>
      <b>${esc(c.name)}</b><span>${esc(c.role || '')}</span></div>`).join('') || '<p class="note">Cast not announced yet.</p>'}</div></section>
    <section><h3>Crew</h3>${crew.length ? `<dl class="crew">${crew.map(c => `<div><dt>${esc(jobLabel(c.jobs))}</dt><dd>${esc(c.name)}</dd></div>`).join('')}</dl>` : '<p class="note">Crew not announced yet.</p>'}</section>
    ${f.reviewFull || f.review ? `<section><h3>Latest user review</h3><div class="rev" style="border:0;padding:0"><q>${esc(f.reviewFull || f.review.text)}</q><small>By ${esc(f.review.by)}</small></div></section>` : ''}
    ${links.length ? `<section class="links">${links.join('')}</section>` : ''}`;
  if (!$('film').open) $('film').showModal();
  $('film').scrollTop = 0;
  $('closeFilm').focus();
  document.title = `${f.title} · Movie Maniac`;
}

