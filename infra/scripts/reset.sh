#!/bin/bash
# ===========================================
# Zanzà Reset Script
# ===========================================
# Destroys all volumes and restores clean state
# Usage: ./infra/scripts/reset.sh
# ===========================================

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

cd "$PROJECT_ROOT"

echo -e "${RED}"
echo "╔══════════════════════════════════════════╗"
echo "║           ⚠ WARNING ⚠                    ║"
echo "║                                          ║"
echo "║  This will DELETE ALL DATA including:    ║"
echo "║  - Database data                         ║"
echo "║  - Redis cache                           ║"
echo "║  - Meilisearch indexes                   ║"
echo "║  - MinIO stored files                    ║"
echo "║  - All uploaded documents                ║"
echo "║                                          ║"
echo "║  This action CANNOT be undone!           ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"

read -p "Are you absolutely sure you want to continue? Type 'yes' to confirm: " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "Cancelled."
    exit 0
fi

echo -e "\n${BLUE}▸ Stopping all containers...${NC}"
docker compose -f infra/docker-compose.yml down

echo -e "\n${BLUE}▸ Removing Docker volumes...${NC}"
docker compose -f infra/docker-compose.yml down -v

echo -e "\n${BLUE}▸ Removing any orphan containers...${NC}"
docker compose -f infra/docker-compose.yml down --remove-orphans

echo -e "\n${BLUE}▸ Cleaning node_modules cache...${NC}"
rm -rf node_modules/.cache

echo -e "\n${BLUE}▸ Starting fresh containers...${NC}"
docker compose -f infra/docker-compose.yml up -d

echo -e "\n${BLUE}▸ Waiting for services to be healthy...${NC}"
sleep 10

# Wait for PostgreSQL
MAX_RETRIES=30
RETRY_COUNT=0
until docker compose -f infra/docker-compose.yml exec -T postgres pg_isready -U zanza -d zanza_dev &> /dev/null; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        echo -e "${RED}✗ PostgreSQL failed to start${NC}"
        exit 1
    fi
    echo "Waiting for PostgreSQL... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
done

echo -e "\n${BLUE}▸ Applying database migrations...${NC}"
pnpm db:migrate 2>/dev/null || echo "No migrations to apply yet"

echo -e "\n${BLUE}▸ Seeding demo data...${NC}"
pnpm db:seed 2>/dev/null || echo "No seed script yet"

echo -e "\n${GREEN}"
echo "╔══════════════════════════════════════════╗"
echo "║         Reset completed!                 ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"
echo "All data has been cleared and the environment is ready."
