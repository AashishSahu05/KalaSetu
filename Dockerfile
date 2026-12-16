# Production Multi-Stage Dockerfile for कलाSetu Marketplace (Next.js 15 + Prisma)
FROM node:22-alpine AS base
WORKDIR /app

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate && npm run build

FROM base AS runner
ENV NODE_ENV=production
RUN addgroup -S kalasetu && adduser -S kalasetu -G kalasetu
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/package-lock.json ./package-lock.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/next.config.ts ./next.config.ts

RUN mkdir -p /app/public/uploads && chown -R kalasetu:kalasetu /app
USER kalasetu
EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && npm run start"]
