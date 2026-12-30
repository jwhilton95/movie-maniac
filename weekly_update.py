#!/usr/bin/env python3
"""Movie Maniac weekly update for Telegram.

Finds the films opening in the next 7 days and sends one message to your Telegram chat:
age rating, predicted score, user and critic scores, top 3 cast and director for each.

GitHub Actions runs it every week (see .github/workflows/weekly-update.yml).
Uses only Python's standard library, so there is nothing to install.

Settings come from environment variables (GitHub repository secrets and variables):
  TELEGRAM_BOT_TOKEN  required  token from @BotFather
  TELEGRAM_CHAT_ID    required  your chat id: where the message goes
  TMDB_KEY            required  TMDB v3 API key or v4 read access token
  OMDB_KEY            optional  adds Rotten Tomatoes / Metacritic scores
  REGION              optional  country code for dates and ratings, default US
  SITE_URL            optional  your site's address, adds a Details link per film
  MAX_FILMS           optional  most films to include, default 10

Run with --dry-run to print the message instead of sending it.
"""
import datetime as dt
import html
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

TMDB = "https://api.themoviedb.org/3"
TIMEOUT = 20


def env(name, default=None, required=False):
    value = os.environ.get(name, "").strip() or default
    if required and not value:
        sys.exit(f"Missing setting {name}. Add it under Settings > Secrets and variables > Actions.")
    return value


def get_json(url, headers=None):
    req = urllib.request.Request(url, headers={"Accept": "application/json", **(headers or {})})
    with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
        return json.load(r)


def tmdb(path, **params):
    key = env("TMDB_KEY", required=True)
    headers = {}
    if len(key) > 60:  # v4 read access token
        headers["Authorization"] = "Bearer " + key
    else:
        params["api_key"] = key
    return get_json(f"{TMDB}{path}?{urllib.parse.urlencode(params)}", headers)


# ---------- predicted score: same method as the website ----------
_track = {}


def track_record(person_id, job, today):
    """Average TMDB user score of a person's well-voted past films (at least 200 votes, top 15 by votes)."""
    key = (person_id, job)
    if key not in _track:
        try:
            credits = tmdb(f"/person/{person_id}/movie_credits")
        except Exception:
            _track[key] = None
            return None
        pool = [c for c in credits["crew"] if c.get("job") == "Director"] if job == "Director" else credits["cast"]
        films = [m for m in pool if m.get("vote_count", 0) >= 200 and m.get("release_date") and m["release_date"] < today]
        films = sorted(films, key=lambda m: -m["vote_count"])[:15]
        _track[key] = sum(m["vote_average"] for m in films) / len(films) if films else None
    return _track[key]


def predict(credits, today):
    cast = [track_record(c["id"], "Cast", today) for c in credits["cast"][:3]]
    cast = [v for v in cast if v is not None]
    director = next((c for c in credits["crew"] if c.get("job") == "Director"), None)
    d = track_record(director["id"], "Director", today) if director else None
    c = sum(cast) / len(cast) if cast else None
    if c is not None and d is not None:
        return c * 0.6 + d * 0.4
    return c if c is not None else d


# ---------- critic scores ----------
def critics(imdb_id):
    key = env("OMDB_KEY")
    if not key or not imdb_id:
        return None, None
    try:
        d = get_json("https://www.omdbapi.com/?" + urllib.parse.urlencode({"apikey": key, "i": imdb_id}))
    except Exception:
        return None, None
    if d.get("Response") == "False":
        return None, None
    ratings = {r["Source"]: r["Value"] for r in d.get("Ratings", [])}
    mc = ratings.get("Metacritic")
    return ratings.get("Rotten Tomatoes"), mc.split("/")[0] if mc else None


# ---------- films ----------
def film_details(movie_id, region, today):
    d = tmdb(f"/movie/{movie_id}", append_to_response="credits,release_dates,external_ids")
    rel = next((r for r in d["release_dates"]["results"] if r["iso_3166_1"] == region), None)
    dates = rel["release_dates"] if rel else []
    cert = next((x["certification"] for x in dates if x.get("certification")), None)
    theatrical = [x for x in dates if x.get("type") in (2, 3)]
    date = (theatrical[0]["release_date"] if theatrical else d.get("release_date") or today)[:10]
    rt, mc = critics(d.get("external_ids", {}).get("imdb_id") or d.get("imdb_id"))
    director = next((c["name"] for c in d["credits"]["crew"] if c.get("job") == "Director"), None)
    return {
        "id": d["id"], "title": d["title"], "date": date, "cert": cert,
        "cast": [c["name"] for c in d["credits"]["cast"][:3]], "director": director,
        "pred": predict(d["credits"], today),
        "user": d.get("vote_average") or None, "votes": d.get("vote_count") or 0,
        "rt": rt, "mc": mc, "popularity": d.get("popularity", 0),
    }


def upcoming(region, start, end, limit):
    found = []
    for page in (1, 2):
        data = tmdb("/discover/movie", region=region, page=page, sort_by="popularity.desc",
                    with_release_type="2|3", include_adult="false",
                    **{"release_date.gte": start, "release_date.lte": end})
        found += data["results"]
        if page >= data.get("total_pages", 1):
            break
    films = []
    for m in found[:limit]:
        try:
            films.append(film_details(m["id"], region, start))
        except Exception as e:
            print(f"Skipped {m.get('title')}: {e}", file=sys.stderr)
    return sorted(films, key=lambda f: (f["date"], -f["popularity"]))


# ---------- message ----------
def nice_date(s):
    d = dt.date.fromisoformat(s)
    return f"{d:%a} {d:%b} {d.day}"


def film_block(f, site_url):
    e = html.escape
    title = f"<b>{e(f['title'])}</b>" + (f" ({e(f['cert'])})" if f["cert"] else " (not yet rated)")
    lines = [f"{title} · {nice_date(f['date'])}"]
    scores = []
    if f["pred"] is not None:
        scores.append(f"Predicted {f['pred']:.1f}")
    if f["user"] and f["votes"] >= 5:
        scores.append(f"Users {f['user']:.1f} ({f['votes']} votes)")
    if f["rt"]:
        scores.append(f"RT {e(f['rt'])}")
    if f["mc"]:
        scores.append(f"Metacritic {e(f['mc'])}")
    if not (f["user"] and f["votes"] >= 5) and not f["rt"] and not f["mc"]:
        scores.append("Not yet reviewed")
    lines.append(" · ".join(scores))
    people = []
    if f["cast"]:
        people.append("Starring " + e(", ".join(f["cast"])))
    if f["director"]:
        people.append("Dir. " + e(f["director"]))
    if people:
        lines.append(" · ".join(people))
    if site_url:
        url = site_url.rstrip("/") + f"/#film-{f['id']}"
        lines.append(f'<a href="{e(url, quote=True)}">Details</a>')
    return "\n".join(lines)


def build_messages(films, region, start, end, site_url):
    """Returns one or more messages, each under Telegram's 4096-character limit."""
    head = f"<b>Movie Maniac · opening this week ({html.escape(region)})</b>\n{nice_date(start)} to {nice_date(end)}"
    if not films:
        return [head + "\n\nNo cinema releases found for this week."]
    messages, current = [], head
    for f in films:
        block = film_block(f, site_url)
        if len(current) + len(block) + 2 > 4000:
            messages.append(current)
            current = block
        else:
            current += "\n\n" + block
    messages.append(current)
    return messages


def send(text):
    token = env("TELEGRAM_BOT_TOKEN", required=True)
    body = urllib.parse.urlencode({
        "chat_id": env("TELEGRAM_CHAT_ID", required=True), "text": text,
        "parse_mode": "HTML", "disable_web_page_preview": "true",
    }).encode()
    req = urllib.request.Request(f"https://api.telegram.org/bot{token}/sendMessage", data=body)
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
            json.load(r)
    except urllib.error.HTTPError as e:
        # Telegram explains the problem (wrong chat id, bot not started, ...) in the response body
        sys.exit(f"Telegram refused the message: {e.read().decode(errors='replace')}")


def main():
    dry = "--dry-run" in sys.argv
    region = env("REGION", "US").upper()
    limit = int(env("MAX_FILMS", "10"))
    today = dt.date.today()
    start, end = today.isoformat(), (today + dt.timedelta(days=6)).isoformat()
    films = upcoming(region, start, end, limit)
    for text in build_messages(films, region, start, end, env("SITE_URL")):
        if dry:
            print(text, end="\n\n---\n\n")
        else:
            send(text)
    print(f"{'Printed' if dry else 'Sent'} update with {len(films)} films for {region}.")


if __name__ == "__main__":
    main()
