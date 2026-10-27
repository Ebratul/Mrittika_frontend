# Deployment (frontend)

The website and admin run as one Docker image next to the API on a VPS, behind Nginx with Let's Encrypt
certificates. This page covers the frontend image only. The full stack (Docker Compose file, Nginx config,
Postgres, Redis, MinIO, first run, backups) is described in the backend repo's
[docs/deployment.md](https://github.com/muhammadMilon/Mrittika-Backend/blob/main/docs/deployment.md).

| Host                              | Serves                                    |
| --------------------------------- | ----------------------------------------- |
| `mrittikacateringservice.com`     | this image (website `/bn`, `/en`, admin)  |
| `api.mrittikacateringservice.com` | the API (`/api/v1/...`)                   |
| media host                        | public images from the MinIO media bucket |

## The image

The [Dockerfile](../Dockerfile) builds with the pinned pnpm from `packageManager` (`pnpm install
--frozen-lockfile`, `pnpm build`) and copies only Next.js's standalone server, `.next/static` and `public/` into
the runtime stage. The container runs as the unprivileged `node` user, listens on port 3000 and reports healthy
when `GET /bn` answers 200. The page shell renders even when the API is unreachable (the error is logged), so the
healthcheck tracks the web server, not the API.

### Build locally

```bash
docker build -t mrittika-frontend \
  --build-arg NEXT_PUBLIC_SITE_URL=https://mrittikacateringservice.com \
  --build-arg NEXT_PUBLIC_API_URL=https://api.mrittikacateringservice.com/api/v1 \
  --build-arg NEXT_PUBLIC_MEDIA_BASE_URL=https://media.mrittikacateringservice.com/mrittika-media \
  .
docker run --rm -p 3000:3000 -e API_URL=http://api:4000/api/v1 mrittika-frontend
```

### Release

Pushing a tag `vX.Y.Z` runs [release.yml](../.github/workflows/release.yml), which builds the image and pushes it
to `ghcr.io/muhammadmilon/mrittika-frontend` with the tags `X.Y.Z` and `latest` (pre-release tags such as
`v1.1.0-rc.1` do not move `latest`).

```bash
git tag -a v1.0.0 -m "v1.0.0"
git push origin v1.0.0
```

The build arguments come from repository variables (Settings → Secrets and variables → Actions → Variables) of the
same names; when a variable is unset the production value is used.

## Environment

`NEXT_PUBLIC_*` values are compiled into the browser bundle, so they are fixed when the image is built; changing
one means building a new image. Only `API_URL` is read when the container starts. None of them is a secret.

| Key                          | When    | Purpose                                                                                           |
| ---------------------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`       | build   | Public site origin for canonical links, hreflang, sitemap and OpenGraph                           |
| `NEXT_PUBLIC_API_URL`        | build   | API base URL the browser calls; its origin is allowed in the CSP `connect-src`                    |
| `NEXT_PUBLIC_MEDIA_BASE_URL` | build   | Public base of the media bucket, equal to the API's `MEDIA_PUBLIC_BASE_URL`; allowed in `img-src` |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | build   | Default locale (`bn`)                                                                             |
| `API_URL`                    | runtime | API base URL for server rendering; may be the internal Compose address (`http://api:4000/api/v1`) |
| `PORT`, `HOSTNAME`           | runtime | Listen port and address; the image sets `3000` and `0.0.0.0`                                      |

## Behind Nginx

Nginx terminates TLS for both hosts and proxies `mrittikacateringservice.com` to the frontend container on port
3000 (`proxy_set_header Host`, `X-Forwarded-For` and `X-Forwarded-Proto`). The frontend sets its own security
headers (CSP, HSTS, frame and referrer policy) in `next.config.ts`; Nginx should not add a second, different CSP.
Publish the container's port on `127.0.0.1` only, so the site is reached through Nginx.

The API must allow the website in CORS (`CORS_ORIGINS=https://mrittikacateringservice.com`) and set its cookies
for the parent domain:

- `COOKIE_DOMAIN=.mrittikacateringservice.com` and `COOKIE_SECURE=true` on the API. The refresh cookies stay
  httpOnly and scoped to the API's auth path; the session hint cookies `mcs_staff` and `mcs_customer` (value `1`,
  path `/`, they grant nothing) are read by the website's proxy to decide whether to send a visitor to sign-in
  before rendering the admin or account pages. With the API host as the cookie domain the website never sees
  them, and signed-in staff are sent back to the admin login page in a loop.

## Update and rollback

On the VPS, in the Compose project directory:

```bash
docker compose pull frontend          # the tag in the compose file, e.g. 1.0.1 or latest
docker compose up -d frontend
docker compose ps frontend            # wait for "healthy"
```

Pin a version tag in the Compose file for production, so an update is a deliberate change. To roll back, set the
previous tag (every release stays in GHCR), then `docker compose up -d frontend` again. The frontend keeps no state,
so a rollback needs nothing else, as long as the API still serves the endpoints that version uses.
