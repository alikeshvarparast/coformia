# Coformia (Docker)

Static site + contact API on loopback **8102** (`coformia-web` + `coformia-api`), served publicly via its dedicated `cloudflared-coformia` tunnel (`coformia.com`, `www.coformia.com`, `keshvarco.com`, `www.keshvarco.com` → `http://127.0.0.1:8102`). Independent of CountIn.

## Run

```bash
cd /opt/docker/coformia
cp .env.example .env   # fill TURNSTILE_SECRET + Resend or SMTP
docker compose up -d --build
curl -sS http://127.0.0.1:8102/api/health
```

## Email

Set **one** of:

- `RESEND_API_KEY` — Resend, domain `coformia.com` verified
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` — e.g. Gmail app password

`MAIL_TO=info@coformia.com` (Cloudflare Email Routing → Gmail inbox).

## Turnstile

Site key is in HTML (`0x4AAAAAAFFvq98oyGzG7UCt`). Copy matching **secret** from Cloudflare Turnstile dashboard into `TURNSTILE_SECRET` (same value as Worker secret if still deployed).

## Leave Cloudflare Workers

In Cloudflare: remove or disable **keshvarco** Worker routes for `coformia.com` / aliases, then point DNS to this server (tunnel or A record). Until then, production HTML may still come from Workers.

## Deploy / Rebuild

Public webhook proxying from `coformia-web` to CountIn `:8096` has been removed (decoupled per `CFM-003` / `CTN-049`). Rebuild manually or from CI on the host:

```bash
/opt/docker/coformia/scripts/rebuild-from-github.sh
```

## Cache and HTML assembly

HTML responses use `Cache-Control: no-cache`. Shared chrome lives in `partials/` and is written into pages by `scripts/assemble-html.mjs` (also run from the rebuild script). `asset-version.txt` is the `?v=` query on CSS and JS. Change that query whenever those file bytes change so Cloudflare does not keep an old script. `site.js`, `ambient.js`, `nav.js`, and `home.js` are also `no-cache` at nginx. Optional: purge old `?v=` URLs in Cloudflare after a bad cache hit.

After a performance change, run a mobile Lighthouse pass on `https://coformia.com/` and note LCP and CLS. There is no Lighthouse CI in this repo.

Content-Security-Policy is **report-only** until Turnstile and Plausible are confirmed in a real browser.

## Preview stack

`preview/docker-compose.yml` is superseded by root `docker-compose.yml` (same port 8102).
