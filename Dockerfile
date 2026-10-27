# syntax=docker/dockerfile:1

# Production image for the website and admin: Next.js `output: 'standalone'`, run as a non-root user.
# NEXT_PUBLIC_* values are compiled into the browser bundle, so they are build arguments; API_URL (the address
# the server uses to reach the API, may be internal) is read at runtime. See docs/deployment.md.

ARG NODE_IMAGE=node:24.22.1-alpine

FROM ${NODE_IMAGE} AS deps
WORKDIR /app
ENV HUSKY=0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
# The pnpm version comes from `packageManager` in package.json, the same pin local installs and CI use.
RUN npm install --global --no-audit --no-fund "$(node -p "require('./package.json').packageManager")" \
  && pnpm install --frozen-lockfile

FROM deps AS build
ARG NEXT_PUBLIC_SITE_URL=https://mrittikacateringservice.com
ARG NEXT_PUBLIC_API_URL=https://api.mrittikacateringservice.com/api/v1
ARG NEXT_PUBLIC_MEDIA_BASE_URL=https://media.mrittikacateringservice.com/mrittika-media
ARG NEXT_PUBLIC_DEFAULT_LOCALE=bn
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL} \
  NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} \
  NEXT_PUBLIC_MEDIA_BASE_URL=${NEXT_PUBLIC_MEDIA_BASE_URL} \
  NEXT_PUBLIC_DEFAULT_LOCALE=${NEXT_PUBLIC_DEFAULT_LOCALE} \
  NEXT_TELEMETRY_DISABLED=1
COPY . .
RUN pnpm build

FROM ${NODE_IMAGE} AS runtime
WORKDIR /app
ENV NODE_ENV=production \
  NEXT_TELEMETRY_DISABLED=1 \
  HOSTNAME=0.0.0.0 \
  PORT=3000
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:' + process.env.PORT + '/bn').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]
CMD ["node", "server.js"]
