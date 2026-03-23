# ============================================================
# Launchpad Backend — Multi-stage Dockerfile
# ============================================================

# ── Stage 1: Base ────────────────────────────────────────────
FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache \
    git \
    docker-cli \
    python3 \
    make \
    g++
COPY package*.json ./

# ── Stage 2: Development ─────────────────────────────────────
FROM base AS development
ENV NODE_ENV=development
RUN npm install
COPY . .
EXPOSE 4000
CMD ["npm", "run", "dev"]

# ── Stage 3: Builder ─────────────────────────────────────────
FROM base AS builder
RUN npm ci --only=production
COPY . .
RUN npm run build

# ── Stage 4: Production ──────────────────────────────────────
FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

# Only copy what we need
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./

# Non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodeuser -u 1001
USER nodeuser

EXPOSE 4000
CMD ["node", "dist/index.js"]
