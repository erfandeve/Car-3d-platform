# Car 3D Platform – Online-Shop für Autoersatzteile

Online-Shop für den Autoteilehändler „لوازم یدکی مرادی“ (Persisch, RTL) mit einem interaktiven 3D-Hero:
Ein IKCO Dena (links, für Iran Khodro) und ein Saipa 111 (rechts, für Saipa) stehen sich gegenüber. Klickt man auf einen Bereich
(Motorhaube, Rad, Scheinwerfer, Scheibe, Auspuff), fährt die Kamera heran, die Haube öffnet sich bzw. das Rad wird
herausgezogen, und es werden nur die Teile angezeigt, die zum gewählten Fahrzeug passen.

## Tech-Stack

- **Next.js 16** (App Router, Cache Components / Partial Prerendering), **React 19**, **TypeScript**
- **PostgreSQL** mit **Prisma 7** (Treiber-Adapter `@prisma/adapter-pg`)
- **Tailwind CSS v4**, Schrift Vazirmatn (lokal eingebunden)
- **Three.js** mit **@react-three/fiber** und **@react-three/drei** für den 3D-Hero
- **zustand** (Warenkorb, Merkliste), **zod** + **react-hook-form** (Validierung), **jose** (signierte Sessions)

## Funktionen

**Shop**
- Startseite mit 3D-Hero, Fahrzeugsuche, Kategorien und Produkt-Slidern
- Menü nach Hersteller (Iran Khodro / Saipa) mit Fahrzeugen und meistverkauften Teilen
- Produktliste mit Filtern (Kategorie, Fahrzeug, Hersteller, Marke, Preis) und Sortierung, Produktseite
- Warenkorb, Checkout mit Gutscheincodes, Online-Zahlung über **ZarinPal** oder Zahlung bei Lieferung
- Login per Passwort oder SMS-Einmalcode (**Kavenegar**), Registrierung, Kundenkonto mit Bestellhistorie
- Kontaktformular (Nachrichten landen im Admin-Bereich)

**Admin-Bereich (`/admin`)**
- Dashboard: Umsatz der letzten 30 Tage, offene Bestellungen, Teile mit geringem Bestand, ungelesene Nachrichten
- Bestellungen: Filter nach Status, Suche, Detailansicht, Statuswechsel (Stornierung bucht den Bestand zurück)
- Produkte: anlegen, bearbeiten, ausblenden; Änderungen erscheinen sofort im Shop (`updateTag`)
- Benutzer: Übersicht mit Umsatz, Admin-Rechte vergeben/entziehen; Kontaktnachrichten

**Backend-Logik**
- Preise und Rabatte werden nur serverseitig aus der Datenbank berechnet
- Bestand wird beim Bestellen atomar reserviert (keine Überverkäufe bei gleichzeitigen Bestellungen)
- Zahlung gilt erst nach serverseitiger Verifizierung bei ZarinPal (Authority + Betrag) als bezahlt
- Einmalcodes werden nur gehasht gespeichert, max. 5 Versuche, 2 Minuten gültig, max. 3 SMS pro 10 Minuten

**SEO und Sicherheit**
- Metadaten, JSON-LD (Store, Product, Breadcrumb), Sitemap, robots.txt, Web-Manifest
- CSP und Security-Header, httpOnly-Session-Cookie, Same-Origin-Prüfung, Rate-Limiting,
  zod-Validierung, scrypt-Passwort-Hashing; Admin-Rechte werden bei jedem Zugriff in der Datenbank geprüft

## Lokal starten

Voraussetzung: Node.js 22+ und ein laufendes PostgreSQL.

```bash
cp .env.example .env      # DATABASE_URL, SESSION_SECRET, ADMIN_PHONE/ADMIN_PASSWORD eintragen
npm install
npx prisma migrate dev    # Tabellen anlegen
npm run db:seed           # Beispielkatalog + Admin-Konto
npm run dev
```

Ohne `ZARINPAL_MERCHANT_ID` wird die Online-Zahlung lokal simuliert, ohne `KAVENEGAR_API_KEY` erscheint der
Einmalcode im Server-Log. In Produktion sind beide Simulationen gesperrt.

## Produktion / Server

### Mit Docker (empfohlen)

```bash
cp .env.example .env      # alle Werte setzen, inkl. POSTGRES_PASSWORD
./deploy.sh
```

`deploy.sh` startet PostgreSQL, baut das Image (Migration, Seed und `next build` laufen beim Build, weil die
Katalogseiten vorgerendert werden) und startet die App auf `127.0.0.1:3000`. Davor gehört ein Reverse-Proxy
(nginx/Caddy) mit HTTPS. Updates: `git pull && ./deploy.sh`.

### Ohne Docker

```bash
npm ci
npm run db:migrate
npm run db:seed
npm run build
npm start                 # Port über PORT=3000 änderbar
```

### Umgebungsvariablen

| Variable | Pflicht | Beschreibung |
| --- | --- | --- |
| `DATABASE_URL` | ja | PostgreSQL-Verbindung (auch beim Build nötig) |
| `SESSION_SECRET` | ja | Mindestens 32 zufällige Zeichen, z. B. `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | ja | Öffentliche URL, z. B. `https://example.ir` (Canonical-Links, Sitemap, Zahlungs-Callback) |
| `ADMIN_PHONE`, `ADMIN_PASSWORD` | für Seed | Admin-Konto, das `db:seed` anlegt bzw. zum Admin befördert |
| `ZARINPAL_MERCHANT_ID` | für Online-Zahlung | Merchant-ID aus dem ZarinPal-Panel; `ZARINPAL_SANDBOX=1` für Tests |
| `KAVENEGAR_API_KEY`, `KAVENEGAR_TEMPLATE` | für SMS-Login | API-Schlüssel und Verify-Vorlage (Platzhalter `%token`) |
| `POSTGRES_PASSWORD` | nur Docker | Passwort der Datenbank im Compose-Setup |

Die Callback-Adresse für ZarinPal ist `${NEXT_PUBLIC_SITE_URL}/api/payment/callback`.
Das Rate-Limiting ist prozesslokal; bei mehreren App-Instanzen sollte es auf Redis umgestellt werden.

## Projektstruktur (Backend)

- `prisma/schema.prisma` – Datenmodell (User, Product, Order, OrderItem, Otp, ContactMessage), `prisma/seed.ts`
- `src/lib/catalog.ts` – Katalogabfragen mit `'use cache'` und Cache-Tag `products`
- `src/lib/server/` – Datenbank-Client, Benutzer/Bestellungen (`store.ts`), Session, ZarinPal, SMS, Admin-Prüfung
- `src/app/api/` – Auth, Bestellungen, Zahlungs-Callback, Kontakt
- `src/app/admin/` – Admin-Bereich mit Server Actions

## 3D-Modelle

- Bereiche, Kamerapositionen und Produktkategorien des Heros: `src/components/hero/zones.ts`
  (Fahrzeuge in `HERO_CARS`, inkl. Modelldatei und Skalierung der Bereiche)
- Beide Fahrzeuge rendert `src/components/hero/GlbCar.tsx`; die Modelle (`public/models/dena.glb`, 0,4 MB,
  und `public/models/saipa-111.glb`, 0,3 MB) werden mit `scripts/prepare-model.mjs` aus den Draco-Dateien erzeugt:
  in das Koordinatensystem des Heros gedreht, in Haube, Räder und Karosserie aufgeteilt und mit meshopt komprimiert:

  ```bash
  node scripts/prepare-model.mjs pfad/zu/dena.glb public/models/dena.glb
  node scripts/prepare-model.mjs pfad/zu/saipa111.glb public/models/saipa-111.glb
  ```
