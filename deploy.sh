#!/usr/bin/env sh
# Deployment auf dem Server: Datenbank starten, Image bauen (Migration + Seed + Build), App starten.
set -eu
cd "$(dirname "$0")"
[ -f .env ] || { echo ".env fehlt – cp .env.example .env und Werte eintragen"; exit 1; }
set -a; . ./.env; set +a
: "${POSTGRES_PASSWORD:?POSTGRES_PASSWORD fehlt in .env}"
: "${SESSION_SECRET:?SESSION_SECRET fehlt in .env}"

docker compose up -d --wait db
export BUILD_DATABASE_URL="postgresql://moradi:${POSTGRES_PASSWORD}@127.0.0.1:5432/moradi"
docker compose build web
docker compose up -d web
docker compose ps
