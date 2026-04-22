#!/bin/bash
# ===========================================
# Zanzà Database Migration Script
# ===========================================
# Usage: ./infra/scripts/migrate.sh [dev|deploy|reset|status]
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

print_step() {
    echo -e "\n${BLUE}▸ $1${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
    exit 1
}

# Default action
ACTION=${1:-dev}

case $ACTION in
    dev)
        print_step "Running development migration..."
        cd packages/database
        pnpm prisma migrate dev
        print_success "Migration completed"
        ;;

    deploy)
        print_step "Running production migration..."
        cd packages/database
        pnpm prisma migrate deploy
        print_success "Production migration completed"
        ;;

    reset)
        print_step "Resetting database..."
        echo -e "${YELLOW}⚠ This will DELETE all data in the database!${NC}"
        read -p "Are you sure? (y/N) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            cd packages/database
            pnpm prisma migrate reset --force
            print_success "Database reset completed"
        else
            echo "Cancelled"
        fi
        ;;

    status)
        print_step "Checking migration status..."
        cd packages/database
        pnpm prisma migrate status
        ;;

    generate)
        print_step "Generating Prisma client..."
        cd packages/database
        pnpm prisma generate
        print_success "Prisma client generated"
        ;;

    *)
        echo "Usage: $0 [dev|deploy|reset|status|generate]"
        echo ""
        echo "Commands:"
        echo "  dev      - Run migrations in development mode (creates migration files)"
        echo "  deploy   - Run migrations in production mode (applies pending migrations)"
        echo "  reset    - Reset database (WARNING: deletes all data)"
        echo "  status   - Check migration status"
        echo "  generate - Generate Prisma client"
        exit 1
        ;;
esac
