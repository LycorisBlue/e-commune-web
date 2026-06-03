# ─────────────────────────────────────────────────────────────────────────────
# Stage 1 — base : image commune avec pnpm activé
# ─────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate

# ─────────────────────────────────────────────────────────────────────────────
# Stage 2 — deps : installation des dépendances (couche cachée séparément)
# ─────────────────────────────────────────────────────────────────────────────
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# ─────────────────────────────────────────────────────────────────────────────
# Stage 3 — builder : compilation Next.js
# ─────────────────────────────────────────────────────────────────────────────
FROM base AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# API_BASE_URL est lue côté serveur à chaque requête (process.env) — pas inlinée.
# NEXT_PUBLIC_* serait inlinée dans le bundle client : passer --build-arg si besoin.
ARG API_BASE_URL=http://api:3000/v1
ENV API_BASE_URL=$API_BASE_URL
ENV NEXT_TELEMETRY_DISABLED=1

RUN pnpm build

# ─────────────────────────────────────────────────────────────────────────────
# Stage 4 — runner : image minimale de production (standalone)
# ─────────────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# Écoute sur toutes les interfaces (requis dans un conteneur)
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# Utilisateur non-root pour la sécurité
RUN addgroup --system --gid 1001 nodejs \
 && adduser  --system --uid 1001 nextjs

# Fichiers statiques publics
COPY --from=builder /app/public ./public

# Serveur standalone (seul le minimum de node_modules est inclus)
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
# Assets statiques générés (.next/static)
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD wget -qO- http://localhost:3000/ > /dev/null 2>&1 || exit 1

# Le serveur standalone est lancé directement avec Node (sans pnpm)
CMD ["node", "server.js"]
