# syntax=docker/dockerfile:1.7
# Moradi – Produktions-Image. Der Build braucht Zugriff auf die Datenbank, weil Next.js
# die Katalogseiten beim Build vorrendert (siehe deploy.sh).

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

FROM node:22-alpine AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
# Die Datenbank-URL kommt als BuildKit-Secret und landet nicht in den Image-Layern.
RUN --mount=type=secret,id=database_url \
    export DATABASE_URL="$(cat /run/secrets/database_url)" \
 && npx prisma generate \
 && npx prisma migrate deploy \
 && npx prisma db seed \
 && npx next build \
 && npm prune --omit=dev --ignore-scripts

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000
COPY --from=build --chown=node:node /app/package.json /app/prisma.config.ts ./
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/prisma ./prisma
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build --chown=node:node /app/next.config.ts ./
USER node
EXPOSE 3000
CMD ["node_modules/.bin/next", "start", "-p", "3000"]
