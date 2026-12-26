# syntax=docker/dockerfile:1

# ---- Stage 1: Install all deps & compile TypeScript ----
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build

# ---- Stage 2: Install production-only dependencies ----
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ---- Stage 3: Minimal, hardened production runtime (no package managers, non-root) ----
FROM node:22-alpine AS runner

ARG APP_VERSION=1.0.0
ARG GIT_SHA=unknown

LABEL org.opencontainers.image.title="Sprout Up CI/CD Demo" \
      org.opencontainers.image.description="Mini course catalog API & live status dashboard for Sprout Up" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${GIT_SHA}"

ENV NODE_ENV=production \
    PORT=3000 \
    APP_ENV=production \
    APP_VERSION=${APP_VERSION} \
    GIT_SHA=${GIT_SHA}

WORKDIR /app

# Patch Alpine OS packages and strip unused package managers (npm/npx/corepack/yarn)
# to reduce image size and remove their bundled CVEs from the runtime container.
RUN apk upgrade --no-cache && \
    rm -rf /usr/local/lib/node_modules/npm \
           /usr/local/lib/node_modules/corepack \
           /usr/local/bin/npm \
           /usr/local/bin/npx \
           /usr/local/bin/corepack \
           /opt/yarn* \
           /usr/local/bin/yarn \
           /usr/local/bin/yarnpkg

COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY --from=builder /app/dist ./dist
COPY public ./public

# Use built-in non-root node user instead of root
USER node

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health | grep -q '"status":"ok"' || exit 1

CMD ["node", "dist/server.js"]
