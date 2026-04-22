# Zanzà

> **Knowledge has value** | *La conoscenza ha valore*

Zanzà è un marketplace orizzontale dell'informazione di valore. Una piattaforma dove chi possiede informazioni preziose (Skilled) può monetizzarle vendendole a chi le cerca (Scout), attraverso un meccanismo di disclosure progressiva, escrow vincolato all'esito reale, contrattualizzazione automatica e reputazione bilaterale.

## Quick Start

### Prerequisiti

- Node.js >= 20.0.0
- pnpm >= 9.0.0
- Docker >= 24.0.0
- Docker Compose >= 2.0.0

### Setup in 5 minuti

```bash
# 1. Clona il repository
git clone https://github.com/your-org/zanza.git
cd zanza

# 2. Esegui lo script di bootstrap
./infra/scripts/bootstrap.sh

# 3. Accedi all'applicazione
# Web: http://zanza.local
# Admin: http://admin.zanza.local
# API: http://api.zanza.local
# API Docs: http://api.zanza.local/docs
```

### Setup manuale

```bash
# 1. Copia e configura le variabili d'ambiente
cp .env.example .env

# 2. Installa le dipendenze
pnpm install

# 3. Avvia i servizi Docker
docker compose -f infra/docker-compose.yml up -d

# 4. Applica le migration del database
pnpm db:migrate

# 5. Popola con dati demo (opzionale)
pnpm db:seed

# 6. Avvia l'applicazione in development
pnpm dev
```

### Configura hosts locali

Aggiungi queste righe a `/etc/hosts` (Linux/Mac) o `C:\Windows\System32\drivers\etc\hosts` (Windows):

```
127.0.0.1 zanza.local
127.0.0.1 admin.zanza.local
127.0.0.1 api.zanza.local
```

## Struttura del Repository

```
zanza/
├── apps/
│   ├── api/          # Backend NestJS (porta 3001)
│   ├── web/          # Frontend Next.js pubblico (porta 3000)
│   ├── admin/        # Dashboard admin Next.js (porta 3002)
│   └── mobile/       # App React Native (scaffold)
├── packages/
│   ├── database/     # Schema Prisma e client
│   ├── shared/       # Tipi, validatori Zod, costanti
│   ├── ui/           # Design system (shadcn/ui + Tailwind)
│   ├── config/       # Configurazioni condivise
│   └── api-client/   # Client API tipizzato
├── infra/
│   ├── docker/       # Dockerfile per ogni servizio
│   ├── nginx/        # Configurazioni reverse proxy
│   └── scripts/      # Script di automazione
└── docs/             # Documentazione tecnica
```

## Stack Tecnologico

| Layer | Tecnologia |
|-------|------------|
| **Backend** | NestJS 10+ con TypeScript 5.4+ |
| **Database** | PostgreSQL 16 + PostGIS + pg_trgm |
| **ORM** | Prisma 5+ |
| **Search** | Meilisearch 1.6+ |
| **Cache/Queue** | Redis 7 + BullMQ |
| **Storage** | MinIO (dev) / S3 (prod) |
| **Web Frontend** | Next.js 15 (App Router) |
| **Admin** | Next.js 15 (separato) |
| **Mobile** | React Native 0.74+ |
| **UI** | shadcn/ui + Tailwind CSS 3 |
| **State** | Zustand + TanStack Query |

## Comandi Principali

```bash
# Sviluppo
pnpm dev              # Avvia tutti i servizi in dev mode
pnpm build            # Build di produzione
pnpm test             # Esegui test unitari
pnpm test:e2e         # Esegui test end-to-end
pnpm lint             # Linting

# Database
pnpm db:generate      # Genera client Prisma
pnpm db:push          # Push schema al database
pnpm db:migrate       # Applica migration
pnpm db:seed          # Popola dati demo
pnpm db:studio        # Apri Prisma Studio

# Docker
pnpm docker:up        # Avvia servizi Docker
pnpm docker:down      # Ferma servizi Docker
pnpm docker:logs      # Visualizza log
pnpm docker:reset     # Reset completo (cancella volumi)
```

## Servizi Docker (Development)

| Servizio | Porta | Descrizione |
|----------|-------|-------------|
| PostgreSQL | 5432 | Database principale con PostGIS |
| Redis | 6379 | Cache e code BullMQ |
| Meilisearch | 7700 | Motore di ricerca |
| MinIO | 9000/9001 | Object storage S3-compatible |
| Mailhog | 1025/8025 | Email testing (SMTP/Web UI) |
| pgAdmin | 5050 | Database admin (opzionale) |
| Redis Commander | 8081 | Redis admin (opzionale) |

Per attivare i tool opzionali:
```bash
docker compose -f infra/docker-compose.yml --profile tools up -d
```

## Credenziali Demo (dopo seed)

| Ruolo | Email | Password |
|-------|-------|----------|
| Admin | admin@zanza.local | Admin123! |
| Moderator | moderator@zanza.local | Mod123! |
| Skilled | skilled1@example.com | Skilled123! |
| Scout | scout1@example.com | Scout123! |

## Verticali Supportati

- **Immobiliare** (attivo al lancio) - Segnalazioni di opportunità immobiliari residenziali
- *Veicoli rari* (predisposto)
- *Recruiting* (predisposto)
- *Contatti specialistici* (predisposto)
- *Collezionismo* (predisposto)

## Documentazione

- [Architettura](./docs/architecture.md) - Diagrammi C4 e bounded context
- [API Reference](./docs/api.md) - Documentazione API e esempi
- [Runbook](./docs/runbook.md) - Procedure operative
- [Security](./docs/security.md) - Checklist sicurezza e threat model
- [Development](./docs/development.md) - Guida per sviluppatori
- [ADR](./docs/adr/) - Architecture Decision Records

## Deploy in Produzione

```bash
# Deploy su server remoto
./infra/scripts/deploy.sh production
```

Requisiti server minimi:
- 4 vCPU
- 8 GB RAM
- 80 GB SSD
- Ubuntu 22.04 LTS
- Docker 24+

Per istruzioni dettagliate, consulta [docs/runbook.md](./docs/runbook.md).

## Licenza

Tutti i diritti riservati. Software proprietario.

---

**Zanzà** - *La conoscenza ha valore*
