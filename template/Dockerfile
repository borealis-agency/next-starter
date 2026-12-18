# syntax=docker/dockerfile:1

# Image that runs the app with Next.js standalone output (`output: "standalone"` in `next.config.ts`). See "Docker" in README.md.
#
# Environment variables (details in "Environment variables in Docker" in README.md):
# - Variables read during `next build` are build arguments (see `ARG` below): `NEXT_PUBLIC_*`, everything `next.config.ts` reads
#   and everything server code of statically prerendered pages reads. Setting them only on the running container has no effect.
# - Variables read by the server while it handles requests are set on the running container (for example `docker run -e NAME=value`).
# - Never pass secrets as build arguments, because anyone with the image can read them. Use BuildKit secrets for secrets the build needs.
# - `.env` and `.env*.local` files are not copied into the image (see `.dockerignore`).

# ============================================
# Build stage
# ============================================

FROM ghcr.io/jdx/mise:2026.12.10-debian AS build
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1
# By default, mise doesn't read versions from package.json
ENV MISE_IDIOMATIC_VERSION_FILE_ENABLE_TOOLS=node,npm

# Install Node.js and npm versions from `devEngines` in package.json, the same way as on your computer and in GitHub Actions.
# Node.js binary is also copied to a fixed path, so the run stage below can use it and there is no second Node.js version to keep in sync.
COPY package.json package-lock.json .npmrc ./
RUN mise install && cp "$(mise which node)" /usr/local/bin/node

# Install all dependencies, because dev dependencies are needed for the build too (e.g. pathpida, cross-env)
# npm cache is kept between builds on the same machine, so packages aren't downloaded every time
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund

COPY . .

# Add `NEXT_PUBLIC_*` variables your app needs here. Build arguments are available as environment variables while the app is built. For example:
# ARG NEXT_PUBLIC_API_URL
# The app would build without it, but it wouldn't work, so fail the build if it is missing:
# RUN : "${NEXT_PUBLIC_API_URL:?is required}"

RUN npm run build

# ============================================
# Run stage
# ============================================

# Same Debian version as the build stage, so Node.js binary copied from it works here
FROM debian:13.8-slim AS run
WORKDIR /app

# Node.js needs libatomic1, which isn't included in slim Debian image
RUN apt-get update \
    && apt-get install --yes --no-install-recommends libatomic1 \
    && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
# Listen on all network interfaces, otherwise the app isn't reachable from outside of the container
ENV HOSTNAME=0.0.0.0

# Don't run the app as root
RUN groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=build /usr/local/bin/node /usr/local/bin/node

# Standalone output has `server.js` and only those files from `node_modules` that the app uses.
# It doesn't include static files (`.next/static` and `public`), so they are copied next to it, where `server.js` serves them from.
# Files are owned by the app user, because Next.js writes its cache into `.next/cache` while it runs.
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/public ./public

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
