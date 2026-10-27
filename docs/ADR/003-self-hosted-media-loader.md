# 003. next/image loader for self-hosted media

- Status: Accepted
- Date: 2026-10-27

## Context

The backend stores images in its own S3-compatible bucket (MinIO; backend ADR 0009) instead of an image CDN. On
upload it writes WebP variants 400, 800 and 1600 px wide, and the API returns them as
`image.variants[{ width, url }]` under `MEDIA_PUBLIC_BASE_URL`. Next's default optimiser would fetch and re-encode
every image on our server, duplicating work the backend already did.

## Decision

- `images.loader: 'custom'` with `src/lib/images/loader.ts`: for a URL ending in `/<width>.webp` it returns the
  smallest stored variant at least as wide as the width Next asks for (capped at 1600); other URLs are returned
  unchanged.
- `remotePatterns` and the CSP `img-src` allow only the origin and path of `NEXT_PUBLIC_MEDIA_BASE_URL`.
- Until the owner's photos are uploaded, components show `PlaceholderImage`: a rice-coloured block with a pot icon
  and the words "ছবি শিগগির আসছে" / "Photo coming soon". No generated food pictures.

## Consequences

- No image processing in the Next server; the bucket (or a CDN in front of it) serves files directly.
- Widths between variants download the next larger file; acceptable for three steps.
- A new variant width needs a backend change and an update to `VARIANT_WIDTHS`.
