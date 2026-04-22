#!/bin/bash
# ===========================================
# Zanzà Database Backup Script
# ===========================================
# Creates timestamped PostgreSQL backups with rotation
# Usage: ./infra/scripts/backup.sh [backup_dir]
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

# Configuration
BACKUP_DIR="${1:-$PROJECT_ROOT/backups}"
RETENTION_DAYS=30
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="zanza_backup_${TIMESTAMP}.sql.gz"

# Database settings from env
DB_HOST="${POSTGRES_HOST:-localhost}"
DB_PORT="${POSTGRES_PORT:-5432}"
DB_NAME="${POSTGRES_DB:-zanza_dev}"
DB_USER="${POSTGRES_USER:-zanza}"

echo -e "${BLUE}▸ Creating backup directory...${NC}"
mkdir -p "$BACKUP_DIR"

echo -e "${BLUE}▸ Backing up database: $DB_NAME${NC}"

# Create backup using Docker
docker compose -f infra/docker-compose.yml exec -T postgres \
    pg_dump -U "$DB_USER" -d "$DB_NAME" --no-owner --no-acl | \
    gzip > "$BACKUP_DIR/$BACKUP_FILE"

# Check if backup was successful
if [ -f "$BACKUP_DIR/$BACKUP_FILE" ] && [ -s "$BACKUP_DIR/$BACKUP_FILE" ]; then
    BACKUP_SIZE=$(du -h "$BACKUP_DIR/$BACKUP_FILE" | cut -f1)
    echo -e "${GREEN}✓ Backup created: $BACKUP_FILE ($BACKUP_SIZE)${NC}"
else
    echo -e "${RED}✗ Backup failed${NC}"
    exit 1
fi

# Rotate old backups
echo -e "${BLUE}▸ Rotating old backups (keeping last $RETENTION_DAYS days)...${NC}"
find "$BACKUP_DIR" -name "zanza_backup_*.sql.gz" -type f -mtime +$RETENTION_DAYS -delete

# Count remaining backups
BACKUP_COUNT=$(find "$BACKUP_DIR" -name "zanza_backup_*.sql.gz" -type f | wc -l)
echo -e "${GREEN}✓ $BACKUP_COUNT backup(s) retained${NC}"

# Create latest symlink
ln -sf "$BACKUP_FILE" "$BACKUP_DIR/zanza_backup_latest.sql.gz"
echo -e "${GREEN}✓ Updated latest symlink${NC}"

echo ""
echo "Backup location: $BACKUP_DIR/$BACKUP_FILE"
echo ""
echo "To restore this backup:"
echo "  gunzip -c $BACKUP_DIR/$BACKUP_FILE | docker compose -f infra/docker-compose.yml exec -T postgres psql -U $DB_USER -d $DB_NAME"
