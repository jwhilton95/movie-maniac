/* Wires up the page: settings dialog, search, sort, filters, film links, then loads the films. */
const dlg = $('settings');
$('openSettings').addEventListener('click', () => {
  $('tmdbKey').value = store.get('cs_tmdb', ''); $('omdbKey').value = store.get('cs_omdb', '');
  $('region').value = store.get('cs_region', 'US'); $('ahead').value = store.get('cs_ahead', '90');
  $('setMsg').textContent = ''; dlg.showModal();
});
$('closeSettings').addEventListener('click', () => dlg.close());
$('useSample').addEventListener('click', () => { store.del('cs_tmdb'); dlg.close(); useSample() });
$('setForm').addEventListener('submit', async e => {
  e.preventDefault();
  const key = $('tmdbKey').value.trim();
  if (!key) { $('setMsg').textContent = 'Paste a TMDB key to load live films.'; return }
  store.set('cs_tmdb', key); store.set('cs_omdb', $('omdbKey').value.trim());
  store.set('cs_region', $('region').value); store.set('cs_ahead', $('ahead').value);
  $('regionPick').value = $('region').value;
  $('setMsg').textContent = 'Checking key…'; $('saveSettings').disabled = true;
  try { await tmdb('/configuration'); dlg.close(); await loadLive() }
  catch (err) { $('setMsg').textContent = err.message + ' Check the key and try again.' }
  finally { $('saveSettings').disabled = false }
});
$('q').addEventListener('input', render);
$('sort').addEventListener('change', render);
$('certs').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; certFilter = b.dataset.c; chips(); render() });

/* ---------- film links: index.html#film-<id> opens that film's panel ---------- */
const FILM_HASH = /^#film-([A-Za-z0-9-]+)$/;
let pushedHere = false;  // true when our own click added the #film entry to history

async function route(){
  const m = location.hash.match(FILM_HASH);
  if (!m) { if ($('film').open) $('film').close(); return }
  const f = findFilm(m[1]);
  if (f) return showFilm(f);
  if (live && /^\d+$/.test(m[1])) {
    $('status').textContent = 'Loading film…';
    try { const g = await fetchFilm(m[1]); if (location.hash === '#film-' + m[1]) showFilm(g); $('status').textContent = '' }
    catch { $('status').textContent = 'Could not load that film.' }
  } else {
    $('status').textContent = /^\d+$/.test(m[1]) ? 'Connect live data to open that film.' : 'That film is not in this list.';
  }
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-film]');
  if (!b) return;
  pushedHere = true;
  location.hash = 'film-' + b.dataset.film;   // adds a history entry, then route() opens it
});
$('film').addEventListener('click', e => { if (e.target.id === 'closeFilm' || e.target === $('film')) $('film').close() });
// × button, Escape or backdrop: drop the #film part of the address so Back works as expected
$('film').addEventListener('close', () => {
  document.title = PAGE_TITLE;
  if (!FILM_HASH.test(location.hash)) return;
  if (pushedHere) history.back();
  else history.replaceState(null, '', location.pathname + location.search);
  pushedHere = false;
});
addEventListener('hashchange', route);

/* ---------- region picker on the front page ---------- */
// Same list and saved setting as the one in the settings dialog.
$('regionPick').innerHTML = $('region').innerHTML;
$('regionPick').value = store.get('cs_region', 'US');
let regionLoad = 0;
$('regionPick').addEventListener('change', async () => {
  const code = $('regionPick').value;
  store.set('cs_region', code);
  $('region').value = code;
  if (!live) return useSample();
  const mine = ++regionLoad;                 // ignore older loads if the region is changed again quickly
  $('regionPick').disabled = true;
  try { await loadLive() }
  catch (e) { if (mine === regionLoad) $('status').textContent = e.message }
  finally { if (mine === regionLoad) $('regionPick').disabled = false }
});

/* ---------- start ---------- */
const saved = store.get('cs_sort', 'date');
if ([...$('sort').options].some(o => o.value === saved)) $('sort').value = saved;
start().then(route);
