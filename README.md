# Zanzà Marketplace

Marketplace P2P sicuro per la compravendita di beni e servizi con sistema di escrow integrato e vault crittografato per lo scambio di informazioni sensibili.

## Stack Tecnologico

| Layer | Tecnologia |
|-------|------------|
| **Backend** | NestJS + TypeScript + Prisma |
| **Frontend Web** | React 18 + Vite + TailwindCSS |
| **Admin Dashboard** | Next.js 14 + React Query |
| **Mobile** | React Native (Expo) |
| **Database** | PostgreSQL 16 |
| **Cache** | Redis 7 |
| **Search** | Elasticsearch (opzionale) |

## Struttura Progetto

```
zanza/
├── apps/
│   ├── api/              # NestJS Backend API
│   ├── web/              # React + Vite Frontend
│   ├── admin/            # Next.js Admin Dashboard
│   └── mobile/           # React Native (Expo)
├── packages/
│   ├── database/         # Prisma schema e client
│   ├── shared/           # Tipi e utilities condivise
│   ├── ui/               # Componenti UI + Tailwind preset
│   ├── config/           # Configurazioni ESLint/TS
│   └── api-client/       # Client API tipizzato
├── infra/
│   ├── docker/           # Docker Compose + Dockerfiles
│   ├── nginx/            # Configurazioni Nginx
│   └── scripts/          # Script di deployment
└── docs/                 # Documentazione
```

## Quick Start

### Prerequisiti

- Node.js 20+
- pnpm 9+
- Docker e Docker Compose
- PostgreSQL 16 (o usa Docker)

### Installazione

```bash
# Clona il repository
git clone https://github.com/your-org/zanza.git
cd zanza

# Installa le dipendenze
pnpm install

# Configura l'ambiente
cp .env.example .env
# Modifica .env con le tue credenziali

# Avvia il database con Docker
docker compose -f infra/docker/docker-compose.yml up -d postgres redis

# Esegui le migrazioni
pnpm --filter @zanza/database prisma:migrate

# Seed del database (opzionale)
pnpm --filter @zanza/database prisma:seed
```

### Sviluppo

```bash
# Avvia tutti i servizi in parallelo
pnpm dev

# Oppure avvia singolarmente
pnpm --filter @zanza/api dev        # API su http://localhost:3000
pnpm --filter @zanza/web dev        # Web su http://localhost:5173
pnpm --filter @zanza/admin dev      # Admin su http://localhost:3002
```

### Build

```bash
# Build di tutti i pacchetti
pnpm build

# Build singoli
pnpm --filter @zanza/api build
pnpm --filter @zanza/web build
pnpm --filter @zanza/admin build
```

### Docker (Produzione)

```bash
# Build e avvia tutti i container
docker compose -f infra/docker/docker-compose.prod.yml up -d --build

# Verifica lo stato
docker compose -f infra/docker/docker-compose.prod.yml ps

# Logs
docker compose -f infra/docker/docker-compose.prod.yml logs -f api
```

## Funzionalità Principali

### Autenticazione
- JWT + Refresh Token
- OAuth2 (Google, Facebook)
- Verifica email
- 2FA (TOTP)

### Listings (Annunci)
- Creazione annunci con foto
- Categorie e tag
- Ricerca full-text
- Filtri avanzati
- Geolocalizzazione

### Deals (Transazioni)
- Sistema escrow multi-stato
- Chat in tempo reale
- Dispute resolution
- Storico transazioni

### Vault (Cassaforte)
- Crittografia end-to-end AES-256-GCM
- Envelope encryption con chiave derivata
- Accesso controllato per deal
- Audit log completo

### Admin Dashboard
- Gestione utenti
- Moderazione annunci
- Risoluzione dispute
- Analytics e report
- Configurazione piattaforma

## API Endpoints

Base URL: `/api/v1`

| Endpoint | Descrizione |
|----------|-------------|
| `POST /auth/register` | Registrazione utente |
| `POST /auth/login` | Login |
| `POST /auth/refresh` | Refresh token |
| `GET /users/me` | Profilo utente |
| `GET /listings` | Lista annunci |
| `POST /listings` | Crea annuncio |
| `GET /listings/:id` | Dettaglio annuncio |
| `POST /deals` | Avvia deal |
| `PUT /deals/:id/status` | Aggiorna stato deal |
| `POST /vault/:listingId` | Accedi al vault |
| `GET /health` | Health check |

Documentazione API completa: `/api/docs` (Swagger)

## Variabili d'Ambiente

Vedi `.env.example` per la lista completa. Le principali:

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/zanza

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

# Vault
VAULT_MASTER_KEY=your_256_bit_hex_key
```

## Script Utili

```bash
# Reset completo database
pnpm --filter @zanza/database prisma:reset

# Generare client Prisma
pnpm --filter @zanza/database prisma:generate

# Lint tutto il progetto
pnpm lint

# Test
pnpm test

# Type check
pnpm typecheck
```

## Deployment

### Staging
```bash
./infra/scripts/deploy.sh staging
```

### Production
```bash
./infra/scripts/deploy.sh production
```

## Architettura

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │     │   Client    │     │   Client    │
│  (Browser)  │     │  (Mobile)   │     │   (Admin)   │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                   │
       └───────────────────┼───────────────────┘
                           │
                    ┌──────▼──────┐
                    │    Nginx    │
                    │   (Proxy)   │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
       ┌──────▼──────┐  ┌──▼───┐  ┌────▼─────┐
       │   Web App   │  │ API  │  │  Admin   │
       │   (Vite)    │  │(Nest)│  │ (Next)   │
       └─────────────┘  └──┬───┘  └──────────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
       ┌──────▼──────┐  ┌──▼───┐  ┌────▼─────┐
       │ PostgreSQL  │  │Redis │  │Elastic   │
       │  (Primary)  │  │Cache │  │ Search   │
       └─────────────┘  └──────┘  └──────────┘
```

## Sicurezza

- **Autenticazione**: JWT con refresh token rotation
- **Crittografia Vault**: AES-256-GCM con envelope encryption
- **Password**: Bcrypt con salt
- **Rate Limiting**: Per IP e per utente
- **CORS**: Configurato per domini specifici
- **CSP**: Content Security Policy headers
- **SQL Injection**: Protezione via Prisma ORM
- **XSS**: Sanitizzazione input

## Licenza

Proprietario - Tutti i diritti riservati.

## Contatti

Per supporto tecnico: support@zanza.it
