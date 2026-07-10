# Stage 1: Base & Prune
FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
WORKDIR /app
RUN pnpm add -g turbo

# Stage 2: Prune workspace for course-service
FROM base AS pruner
COPY . .
RUN turbo prune course-service --docker

# Stage 3: Installer
FROM base AS installer
# Copy pruned lockfile and package.json files
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
RUN pnpm install --frozen-lockfile

# Stage 4: Builder
FROM base AS builder
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/pnpm-lock.yaml ./pnpm-lock.yaml
COPY --from=installer /app/node_modules ./node_modules
# Copy actual sources (pruned)
COPY --from=pruner /app/out/full/ .
# Generate prisma client first, then build
RUN pnpm --filter course-service db:generate
RUN pnpm turbo run build --filter=course-service

# Stage 5: Runner
FROM node:22-alpine AS runner
WORKDIR /app

# Create a non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 expressjs
USER expressjs

# Copy runtime files
COPY --from=builder /app/apps/course-service/package.json ./apps/course-service/package.json
COPY --from=builder /app/apps/course-service/dist ./apps/course-service/dist
COPY --from=builder /app/apps/course-service/node_modules ./apps/course-service/node_modules
COPY --from=builder /app/apps/course-service/prisma ./apps/course-service/prisma
COPY --from=builder /app/packages ./packages
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

ENV NODE_ENV=production
ENV PORT=3003
EXPOSE 3003

CMD ["node", "apps/course-service/dist/index.js"]
