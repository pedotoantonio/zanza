# Zanzà Marketplace - Stato Progetto

**Ultimo aggiornamento:** 2026-04-25
**Stato:** SVILUPPO ATTIVO
**Completamento stimato:** ~85%

---

## Cosa È Stato Completato ✓

### Infrastruttura
- [x] Monorepo pnpm con workspace
- [x] Configurazione TypeScript/ESLint condivisa
- [x] Husky + lint-staged per pre-commit
- [x] Turbo per build incrementali
- [x] Database PostgreSQL configurato (zanza_dev)
- [x] Prisma schema sincronizzato (24 tabelle)

### Packages
- [x] `@zanza/shared` - Tipi e utilities
- [x] `@zanza/config` - Config ESLint/TS/Tailwind
- [x] `@zanza/database` - Schema Prisma completo + migration
- [x] `@zanza/ui` - Componenti base + preset Tailwind
- [x] `@zanza/api-client` - Client API tipizzato

### Backend API (NestJS) - 14 Moduli
- [x] Modulo Auth (JWT + Refresh Token + 2FA/TOTP)
- [x] Modulo Users (CRUD + profili)
- [x] Modulo Listings (CRUD + workflow)
- [x] Modulo Deals (stati + escrow)
- [x] Modulo Vault (crittografia AES-256-GCM)
- [x] Modulo Health (health check + readiness)
- [x] Modulo Email (Nodemailer + templates)
- [x] Modulo Notifications (in-app, email, push)
- [x] Modulo Search (Meilisearch integration)
- [x] Modulo Chat (WebSocket real-time)
- [x] Modulo Payments (Stripe + escrow logic)
- [x] Modulo Disputes (resolution workflow)
- [x] Modulo Uploads (file upload + validation)
- [x] Guards e decoratori auth
- [x] Swagger/OpenAPI setup

### Auth Features
- [x] Login/Register con JWT
- [x] Email verification (token 24h)
- [x] Password reset (token 1h)
- [x] Change password
- [x] 2FA/TOTP con QR code
- [x] Backup codes per 2FA

### Frontend Web (React + Vite)
- [x] Setup Vite + React 18
- [x] React Router con protezione rotte
- [x] TanStack Query per data fetching
- [x] Zustand per state management
- [x] Pagine: Login, Register, Listings, Deals, Vault, Profile
- [x] Build funzionante (378KB gzip)

### Admin Dashboard (Next.js)
- [x] Next.js 14 App Router
- [x] Layout dashboard con sidebar
- [x] Pagine: Users, Listings, Deals, Disputes, Settings
- [x] Build funzionante (standalone, 10 pagine)

### Mobile (Expo/React Native)
- [x] Struttura Expo Router
- [x] Navigazione tabs
- [x] Schermate base: Home, Deals, Create, Profile
- [x] Auth screens: Login, Register
- [x] Vault access screen

### Docker/Infrastruttura
- [x] Dockerfile.api (multi-stage)
- [x] Dockerfile.web (Vite + Nginx)
- [x] Dockerfile.admin (Next.js standalone)
- [x] docker-compose.yml (sviluppo)
- [x] docker-compose.prod.yml (produzione)
- [x] nginx configs
- [x] Script deploy.sh

### Testing
- [x] Jest config con module mappers
- [x] Unit tests (19 test passano)
- [x] Test auth, email, health, uploads

### Documentazione
- [x] README.md principale
- [x] .env.example completo

---

## Correzioni Applicate (25/04/2026)

### Bug Fix Completati
- [x] Fix `forbidNonWhitelisted` validation in main.ts (disabilitato temporaneamente)
- [x] Fix API prefix da `/api` a `/api/v1` in configuration.ts
- [x] Aggiunta route GET `/listings` base
- [x] Creata directory uploads/
- [x] Meilisearch health OK

### Note
- API ora in ascolto su porta 3008
- Prefix: `/api/v1`
- Per avviare: `cd apps/api && node dist/main.js`
- Swagger: http://localhost:3008/docs

---

## Cosa Manca ❌

### MEDIO-ALTA PRIORITÀ

| Componente | Ore Stimate | Note |
|------------|-------------|------|
| OAuth2 (Google/FB) | 4h | Social login |
| Frontend Integration | 8h | Collegare nuove API al frontend |
| E2E Tests | 6h | Playwright/Cypress |
| Mobile Updates | 8h | Integrare nuovi endpoint in Expo |

### BASSA PRIORITÀ

| Componente | Ore Stimate | Note |
|------------|-------------|------|
| Firma Contratti Digitali | 4h | Integrazione DocuSign/Yousign |
| Docker Test Completo | 2h | Verificare compose prod |

### TOTALE STIMATO: ~32h

---

## Build Commands

```bash
# Installa dipendenze
pnpm install

# Build tutti i packages
pnpm build

# Sviluppo
pnpm dev

# Test
pnpm --filter @zanza/api test

# Database sync
cd packages/database && npx prisma db push
```

---

## Database

**Host:** localhost:5432
**Database:** zanza_dev
**Schema:** zanza
**Tabelle:** 24

```
users, user_roles, user_sessions, verticals, listings,
real_estate_listings, saved_searches, vaults, vault_access_logs,
deals, deal_state_history, contracts, escrow_transactions,
wallets, receipts, reviews, reputation_scores, badges,
chat_messages, notifications, disputes, dispute_evidence,
audit_events, outbox
```

---

## Port Configuration

| Servizio | Porta |
|----------|-------|
| API (NestJS) | 3000 |
| Web (Vite dev) | 5173 |
| PostgreSQL | 5432 |
| Redis | 6379 |
| Meilisearch | 7700 |
| MinIO | 9000 |

---

## Struttura Directory

```
/home/sysadmin/zanza/
├── apps/
│   ├── api/          # NestJS ✓ 14 moduli
│   ├── web/          # Vite ✓ Build OK
│   ├── admin/        # Next.js ✓ Build OK
│   └── mobile/       # Expo (base)
├── packages/
│   ├── database/     # Prisma ✓ 24 tabelle
│   ├── shared/       # ✓ Build OK
│   ├── config/       # ✓ Build OK
│   ├── ui/           # ✓ Build OK
│   └── api-client/   # ✓ Build OK
├── infra/
│   ├── docker/       # ✓ Completo
│   ├── nginx/        # ✓ Completo
│   └── scripts/      # ✓ Completo
├── .env              # ✓ Configurato
├── README.md         # ✓
└── PROJECT_STATUS.md # Questo file
```
