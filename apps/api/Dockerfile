# syntax=docker/dockerfile:1

# ---------- Base ----------
FROM node:24-alpine AS base

RUN corepack enable

ENV CI=true

WORKDIR /app

# ---------- Dependencies ----------
FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/package.json
COPY packages/database/package.json ./packages/database/package.json

# Устанавливаем все зависимости, включая devDependencies
RUN pnpm install --frozen-lockfile

# ---------- Build ----------
FROM deps AS builder

COPY . .

# Generate Prisma Client and build NestJS
RUN pnpm --filter api build

# ---------- Production dependencies ----------
FROM base AS production-deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/package.json
COPY packages/database/package.json ./packages/database/package.json

# Только production-зависимости, без lifecycle scripts (Husky)
RUN pnpm install --frozen-lockfile --prod --ignore-scripts

# ---------- Production ----------
FROM base AS runner

ENV NODE_ENV=production
ENV PORT=8000

WORKDIR /app

# Production dependencies
COPY --from=production-deps /app/node_modules ./node_modules
COPY --from=production-deps /app/apps/api/node_modules ./apps/api/node_modules

# Application
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/package.json ./apps/api/package.json

# Prisma package and generated client
COPY --from=builder /app/packages/database ./packages/database

WORKDIR /app/apps/api

EXPOSE 8000

CMD ["node", "dist/main.js"]