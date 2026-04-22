#!/bin/bash
# ===========================================
# Zanzà Database Seed Script
# ===========================================
# Populates the database with demo data
# Usage: ./infra/scripts/seed.sh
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

# Load environment
if [ -f ".env" ]; then
    export $(cat .env | grep -v '^#' | xargs)
fi

echo -e "${BLUE}▸ Seeding database with demo data...${NC}"

# Run seed script
cd packages/database
pnpm prisma db seed

echo -e "${GREEN}✓ Database seeded successfully${NC}"
echo ""
echo "Demo accounts created:"
echo "  Admin:     admin@zanza.local / Admin123!"
echo "  Moderator: moderator@zanza.local / Mod123!"
echo "  Skilled:   skilled1@example.com / Skilled123!"
echo "  Scout:     scout1@example.com / Scout123!"
echo ""
echo "Demo data includes:"
echo "  - 5 Skilled users"
echo "  - 3 Scout users"
echo "  - 1 Moderator"
echo "  - 1 Admin"
echo "  - 10 real estate listings"
echo "  - 3 deals in various states"
