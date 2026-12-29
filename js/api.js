/* Live data: TMDB (films, cast, crew, user scores, age ratings, trailers) and OMDb (critic scores).
   Keys are pasted by each visitor and kept only in their browser (localStorage). */

/* ---------- live data ---------- */
const hasOmdb = () => !!store.get('cs_omdb', '');
const IMG = 'https://image.tmdb.org/t/p/';
function tmdb(path, params = {}){
  const key = store.get('cs_tmdb', '');
  const bearer = key.length > 60;  // v4 read access token
  const u = new URL('https://api.themoviedb.org/3' + path);
  Object.entries(params).forEach(([k,v]) => u.searchParams.set(k, v));
  if (!bearer) u.searchParams.set('api_key', key);
  return fetch(u, {headers: bearer ? {Authorization: 'Bearer ' + key, accept:'application/json'} : {accept:'application/json'}})
    .then(r => { if (!r.ok) throw new Error(r.status === 401 ? 'TMDB rejected the key.' : 'TMDB error ' + r.status); return r.json() });
}

const cache = (() => { let c = {}; try { c = JSON.parse(sessionStorage.getItem('cs_people') || '{}') } catch {} return {
  get: k => c[k], set(k, v){ c[k] = v; try { sessionStorage.setItem('cs_people', JSON.stringify(c)) } catch {} } } })();

/* a person's track record: mean user score of their well-voted past films */
async function trackRecord(id, job){
  const k = id + job;
  if (cache.get(k) !== undefined) return cache.get(k);
  const d = await tmdb(`/person/${id}/movie_credits`);
  const list = (job === 'Director' ? d.crew.filter(c => c.job === 'Director') : d.cast)
    .filter(m => m.vote_count >= 200 && m.release_date && parseDay(m.release_date) < today())
    .sort((a,b) => b.vote_count - a.vote_count).slice(0, 15);
  const v = list.length ? list.reduce((s,m) => s + m.vote_average, 0) / list.length : null;
  cache.set(k, v);
  return v;
}

async function predict(credits){
  const cast = credits.cast.slice(0, 3), dir = credits.crew.find(c => c.job === 'Director');
  const cs = (await Promise.all(cast.map(c => trackRecord(c.id, 'Cast').catch(() => null)))).filter(v => v != null);
  const ds = dir ? await trackRecord(dir.id, 'Director').catch(() => null) : null;
  const ca = cs.length ? cs.reduce((a,b) => a+b, 0) / cs.length : null;
  if (ca == null && ds == null) return {pred:null, predNote:''};
  const pred = ca != null && ds != null ? ca*0.6 + ds*0.4 : (ca ?? ds);
  return {pred, predNote:[ca != null && `Cast avg ${ca.toFixed(1)}`, ds != null && `Director ${ds.toFixed(1)}`].filter(Boolean).join(' · ')};
}

async function omdb(imdb){
  const key = store.get('cs_omdb', '');
  if (!key || !imdb) return {};
  try {
    const d = await fetch(`https://www.omdbapi.com/?apikey=${encodeURIComponent(key)}&i=${encodeURIComponent(imdb)}`).then(r => r.json());
    if (d.Response === 'False') return {};
    const r = s => d.Ratings?.find(x => x.Source === s)?.Value;
    const mc = r('Metacritic');
    return {rt: r('Rotten Tomatoes') || null, mc: mc ? mc.split('/')[0] : null};
  } catch { return {} }
}

async function detail(m, region){
  const d = await tmdb(`/movie/${m.id}`, {append_to_response:'credits,release_dates,reviews,external_ids,videos'});
  const JOBS = ['Director','Screenplay','Writer','Story','Novel','Producer','Executive Producer','Original Music Composer','Director of Photography','Editor','Production Design','Costume Design','Casting'];
  const crew = [];
  JOBS.forEach(job => d.credits.crew.filter(c => c.job === job).forEach(c => {
    const hit = crew.find(x => x.name === c.name);
    if (hit) { if (!hit.jobs.includes(job)) hit.jobs.push(job) } else crew.push({name:c.name, jobs:[job]});
  }));
  const vids = d.videos?.results || [];
  const tr = vids.find(v => v.site === 'YouTube' && v.type === 'Trailer' && v.official) || vids.find(v => v.site === 'YouTube' && v.type === 'Trailer');
  const rel = d.release_dates.results.find(r => r.iso_3166_1 === region);
  const theatrical = rel?.release_dates.filter(x => x.type === 3 || x.type === 2) || [];
  const cert = (rel?.release_dates.find(x => x.certification)?.certification) || null;
  const date = (theatrical[0]?.release_date || d.release_date || m.release_date).slice(0, 10);
  const rv = d.reviews.results.sort((a,b) => b.created_at.localeCompare(a.created_at))[0];
  const [p, o] = await Promise.all([predict(d.credits), omdb(d.external_ids?.imdb_id || d.imdb_id)]);
  return {
    id:d.id, title:d.title, date, cert, pop:d.popularity, overview:d.overview, runtime:d.runtime || null,
    genres:d.genres.slice(0,2).map(g => g.name).join(', '), allGenres:d.genres.map(g => g.name).join(', '),
    reviewFull: rv ? rv.content.replace(/\s+/g,' ').slice(0, 900) + (rv.content.length > 900 ? '…' : '') : null,
    poster: d.poster_path ? IMG + 'w342' + d.poster_path : null,
    cast: d.credits.cast.slice(0,3).map(c => ({name:c.name, role:c.character, photo:c.profile_path ? IMG + 'w185' + c.profile_path : null})),
    fullCast: d.credits.cast.slice(0,12).map(c => ({name:c.name, role:c.character, photo:c.profile_path ? IMG + 'w185' + c.profile_path : null})),
    crew: crew.slice(0, 14), tagline: d.tagline || '', language: d.spoken_languages?.[0]?.english_name || '',
    studios: d.production_companies.slice(0,3).map(c => c.name).join(', '), budget: d.budget || 0,
    trailer: tr ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(tr.key) : null,
    tmdbUrl: 'https://www.themoviedb.org/movie/' + d.id, imdbUrl: d.imdb_id ? 'https://www.imdb.com/title/' + d.imdb_id + '/' : null,
    user: d.vote_average || null, votes: d.vote_count || 0,
    review: rv ? {text: rv.content.replace(/\s+/g,' ').slice(0, 220) + (rv.content.length > 220 ? '…' : ''), by: rv.author} : null,
    ...p, ...o
  };
}

async function loadLive(){
  const region = store.get('cs_region', 'US'), ahead = +store.get('cs_ahead', '90');
  $('status').textContent = 'Finding upcoming films…';
  const pages = await Promise.all([1,2].map(page => tmdb('/discover/movie', {
    region, page, sort_by:'popularity.desc', with_release_type:'2|3', include_adult:'false',
    'release_date.gte': ymd(today()), 'release_date.lte': addDays(ahead)})));
  const list = pages.flatMap(p => p.results).slice(0, 30);
  if (!list.length) throw new Error('No upcoming films found for that country and date range.');
  const out = []; let done = 0;
  // fetch in small batches so progress shows and we stay well under rate limits
  for (let i = 0; i < list.length; i += 6) {
    const got = await Promise.all(list.slice(i, i+6).map(m => detail(m, region).catch(() => null)));
    out.push(...got.filter(Boolean)); done += got.length;
    $('status').textContent = `Loading details… ${done} of ${list.length} films`;
    films = out.filter(f => daysUntil(f.date) >= 0); live = true; drawAll();
  }
  $('status').textContent = `${films.length} live films · updated ${new Date().toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})}`;
  $('source').textContent = `Live releases for ${regionName(region)}, next ${ahead} days.`;
  $('openSettings').textContent = 'Data settings';
}

/* Fetches one film by its TMDB id, for a shared link to a film not in the current list. */
async function fetchFilm(id){
  const f = await detail({id, release_date: ymd(today())}, store.get('cs_region', 'US'));
  if (!f.date) f.date = ymd(today());
  return f;
}

const regionName = code => [...$('region').options].find(o => o.value === code)?.textContent || code;

function useSample(){
  live = false; films = sampleFilms(store.get('cs_region', 'US'));
  $('status').textContent = `Sample films (fictional) · ratings for ${regionName(store.get('cs_region', 'US'))}`;
  $('source').textContent = 'Showing sample films. Connect live data to see real releases.';
  $('openSettings').textContent = 'Connect live data';
  drawAll();
}

async function start(){
  if (store.get('cs_tmdb', '')) {
    try { await loadLive() } catch (e) { useSample(); $('status').textContent = e.message + ' Showing sample films.' }
  } else useSample();
}

