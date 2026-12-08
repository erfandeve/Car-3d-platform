# Car 3D Platform – Online-Shop für Autoersatzteile

Online-Shop für den Autoteilehändler „لوازم یدکی مرادی“ (Persisch, RTL) mit einem interaktiven 3D-Hero:
Ein Peugeot 405 lässt sich drehen. Klickt man auf einen Bereich (Motorhaube, Rad, Scheinwerfer, Scheibe, Auspuff),
fährt die Kamera heran, die Haube öffnet sich bzw. das Rad wird herausgezogen, und die passenden Produkte werden angezeigt.

## Tech-Stack

- **Next.js 16** (App Router, Cache Components / Partial Prerendering), **React 19**, **TypeScript**
- **Tailwind CSS v4**, Schrift Vazirmatn (lokal eingebunden)
- **Three.js** mit **@react-three/fiber** und **@react-three/drei** für den 3D-Hero
- **zustand** (Warenkorb, Merkliste), **zod** + **react-hook-form** (Validierung), **jose** (signierte Sessions)

## Funktionen

- Startseite mit 3D-Hero, Fahrzeugsuche, Kategorien und Produkt-Slidern
- Produktliste mit Filtern (Kategorie, Fahrzeug, Marke, Preis) und Sortierung, Kategorieseiten, Produktseite
- Warenkorb, Checkout mit Gutscheincodes, Zahlungsseite (Mock-Gateway), Bestellübersicht
- Login per Passwort oder Einmalcode, Registrierung, Kundenkonto, Merkliste, Kontaktformular
- SEO: Metadaten, JSON-LD (Store, Product, Breadcrumb), Sitemap, robots.txt, Web-Manifest
- Sicherheit: CSP und Security-Header, httpOnly-Session-Cookie, Same-Origin-Prüfung, Rate-Limiting,
  serverseitige Validierung und Preisberechnung, scrypt-Passwort-Hashing

## Lokal starten

```bash
npm install
npm run dev
```

## Produktion / Server

```bash
npm ci
npm run build
npm start          # Port über PORT=3000 änderbar
```

Umgebungsvariablen:

| Variable | Pflicht | Beschreibung |
| --- | --- | --- |
| `SESSION_SECRET` | ja | Mindestens 32 zufällige Zeichen, z. B. `openssl rand -base64 48` |
| `NEXT_PUBLIC_SITE_URL` | empfohlen | Öffentliche URL, z. B. `https://example.com` (für Canonical-Links, Sitemap, Same-Origin-Prüfung) |

Die App sollte hinter HTTPS laufen (Reverse-Proxy wie nginx), da das Session-Cookie in Produktion `secure` ist.

## Noch Mock (Backend folgt)

- Produkte: statische Daten in `src/lib/data/` – Zugriff gekapselt in `src/lib/catalog.ts`
- Benutzer und Bestellungen: In-Memory in `src/lib/server/mock-db.ts` (gehen beim Neustart verloren)
- Zahlungsgateway simuliert; Einmalcode wird nur im Entwicklungsmodus im Server-Log ausgegeben

Für ein echtes Backend müssen nur `catalog.ts` und `mock-db.ts` durch API-Aufrufe ersetzt werden.

## 3D-Modell

- Bereiche, Kamerapositionen und Produktkategorien des Heros: `src/components/hero/zones.ts`
- Das Modell wurde mit `scripts/optimize-car.mjs` von 115 MB auf 1,2 MB reduziert und in
  Haube, Räder und Karosserie aufgeteilt:

  ```bash
  node scripts/optimize-car.mjs pfad/zum/peugeot_405.glb public/models/peugeot-405.glb
  ```

„Peugeot 405 GLX 1987“ von [Mpgs Studios](https://sketchfab.com/3d-models/peugeot-405-glx-1987-3cecab982cd14218b5447f69cb0603fb),
lizenziert unter [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
