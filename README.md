# Movie Maniac: upcoming movie guide

A static website (plain HTML, CSS and JavaScript, with no build step) that lists movies coming to cinemas soon. For each film it shows:

- release date and a countdown
- age rating (PG-13, R, …) for the visitor's chosen country
- a **predicted score**: an estimate based on how the director's and top 3 cast members' past films were rated
- user score and the latest user review (TMDB)
- critic scores: Rotten Tomatoes and Metacritic (OMDb)
- the top 3 cast members

Clicking a film opens a panel with the full synopsis, up to 12 cast members, key crew, and links to the trailer, TMDB and IMDb. Each film has its own link (for example `index.html#film-550`) that can be bookmarked or shared.

## Files

```
index.html          page structure
css/styles.css      all styling (colours are CSS variables at the top)
js/utils.js         shared helpers: element lookup, HTML escaping, saved settings, dates
js/sample-data.js   8 fictional sample films shown until live data is connected
js/render.js        draws the cards, featured film, filters and film details panel
js/api.js           TMDB and OMDb requests, predicted-score maths
js/main.js          event handling, film links, start-up
assets/favicon.svg  tab icon
.nojekyll           tells GitHub Pages to serve the files as they are
```

After changing any CSS or JS file, raise the `?v=3` number on its links in `index.html` (to `?v=4` and so on), so visitors' browsers load the new version instead of an old cached copy.

The scripts are plain `<script defer>` files that load in order and share one scope. They are not ES modules, so the site also works when `index.html` is opened straight from disk.

## Live data and API keys

The site has no server, so it can't hide an API key. Instead, each visitor clicks **Connect live data** and pastes their own free key:

- **TMDB** (required for live data): https://www.themoviedb.org/settings/api. Either the v3 "API Key" or the v4 "API Read Access Token" works.
- **OMDb** (optional, for critic scores): https://www.omdbapi.com/apikey.aspx. The free tier allows 1,000 lookups a day.

Keys are saved only in that visitor's browser (`localStorage`) and are sent only to TMDB and OMDb. Visitors without a key see the sample films.

If you later want everyone to see live films without pasting a key, you'll need a small server or serverless function that holds the key and forwards requests to TMDB. A static site can't do that safely.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then go to http://localhost:8000.

## Deploy

### GitHub Pages
1. Create a new repository on GitHub and upload all the files in this folder, keeping the `css`, `js` and `assets` folders.
2. In the repository, go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

### Netlify
1. Sign in at https://app.netlify.com and choose **Add new site → Deploy manually**.
2. Drag this whole folder onto the upload area.
3. Netlify gives you a live address straight away. You can rename it under **Site configuration**.

On GitHub, this README is shown on the repository's front page.

## Credits

Movie data from TMDB and OMDb. This product uses the TMDB API but is not endorsed or certified by TMDB.
