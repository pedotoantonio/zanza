#!/bin/bash
# ===========================================
# Zanzà Bootstrap Script
# ===========================================
# This script sets up the development environment
# Usage: ./infra/scripts/bootstrap.sh
# ===========================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

echo -e "${BLUE}"
echo "╔══════════════════════════════════════════╗"
echo "║           Zanzà Bootstrap                ║"
echo "║     Knowledge has value                  ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"

# Function to check command exists
check_command() {
    if ! command -v "$1" &> /dev/null; then
        echo -e "${RED}✗ $1 is not installed${NC}"
        return 1
    else
        echo -e "${GREEN}✓ $1 is installed${NC}"
        return 0
    fi
}

# Function to print step
print_step() {
    echo -e "\n${BLUE}▸ $1${NC}"
}

# Function to print success
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

# Function to print warning
print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Function to print error and exit
print_error() {
    echo -e "${RED}✗ $1${NC}"
    exit 1
}

# ===========================================
# Step 1: Check prerequisites
# ===========================================
print_step "Checking prerequisites..."

MISSING_DEPS=0

check_command "node" || MISSING_DEPS=1
check_command "pnpm" || MISSING_DEPS=1
check_command "docker" || MISSING_DEPS=1
check_command "docker" && docker compose version &> /dev/null && echo -e "${GREEN}✓ docker compose is available${NC}" || { echo -e "${RED}✗ docker compose is not available${NC}"; MISSING_DEPS=1; }

if [ $MISSING_DEPS -eq 1 ]; then
    print_error "Please install missing dependencies and try again"
fi

# Check Node.js version
NODE_VERSION=$(node -v | sed 's/v//' | cut -d. -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
    print_error "Node.js version 20 or higher is required (found: $(node -v))"
fi
print_success "Node.js version $(node -v) is compatible"

# Check if Docker is running
if ! docker info &> /dev/null; then
    print_error "Docker is not running. Please start Docker and try again"
fi
print_success "Docker is running"

# ===========================================
# Step 2: Setup environment
# ===========================================
print_step "Setting up environment..."

cd "$PROJECT_ROOT"

# Create .env from .env.example if it doesn't exist
if [ ! -f ".env" ]; then
    if [ -f ".env.example" ]; then
        cp .env.example .env
        print_success "Created .env from .env.example"

        # Generate secure secrets
        JWT_SECRET=$(openssl rand -base64 48 2>/dev/null || head -c 48 /dev/urandom | base64)
        JWT_REFRESH_SECRET=$(openssl rand -base64 48 2>/dev/null || head -c 48 /dev/urandom | base64)
        KMS_MASTER_KEY=$(openssl rand -hex 32 2>/dev/null || head -c 32 /dev/urandom | xxd -p)
        SESSION_SECRET=$(openssl rand -base64 48 2>/dev/null || head -c 48 /dev/urandom | base64)

        # Update .env with generated secrets
        if [[ "$OSTYPE" == "darwin"* ]]; then
            # macOS
            sed -i '' "s|your_jwt_secret_key_here_minimum_32_characters_long|$JWT_SECRET|g" .env
            sed -i '' "s|your_jwt_refresh_secret_key_here_minimum_32_characters|$JWT_REFRESH_SECRET|g" .env
            sed -i '' "s|your_32_byte_hex_master_key_here_64_characters|$KMS_MASTER_KEY|g" .env
            sed -i '' "s|your_session_secret_here_minimum_32_characters|$SESSION_SECRET|g" .env
        else
            # Linux
            sed -i "s|your_jwt_secret_key_here_minimum_32_characters_long|$JWT_SECRET|g" .env
            sed -i "s|your_jwt_refresh_secret_key_here_minimum_32_characters|$JWT_REFRESH_SECRET|g" .env
            sed -i "s|your_32_byte_hex_master_key_here_64_characters|$KMS_MASTER_KEY|g" .env
            sed -i "s|your_session_secret_here_minimum_32_characters|$SESSION_SECRET|g" .env
        fi

        print_success "Generated secure secrets in .env"
    else
        print_error ".env.example not found"
    fi
else
    print_warning ".env already exists, skipping"
fi

# ===========================================
# Step 3: Install dependencies
# ===========================================
print_step "Installing dependencies..."

pnpm install

print_success "Dependencies installed"

# ===========================================
# Step 4: Start Docker services
# ===========================================
print_step "Starting Docker services..."

docker compose -f infra/docker-compose.yml up -d

# Wait for services to be healthy
echo "Waiting for services to be healthy..."
sleep 5

# Check PostgreSQL
MAX_RETRIES=30
RETRY_COUNT=0
until docker compose -f infra/docker-compose.yml exec -T postgres pg_isready -U zanza -d zanza_dev &> /dev/null; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        print_error "PostgreSQL failed to start"
    fi
    echo "Waiting for PostgreSQL... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
done
print_success "PostgreSQL is ready"

# Check Redis
RETRY_COUNT=0
until docker compose -f infra/docker-compose.yml exec -T redis redis-cli ping &> /dev/null; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        print_error "Redis failed to start"
    fi
    echo "Waiting for Redis... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
done
print_success "Redis is ready"

# Check Meilisearch
RETRY_COUNT=0
until curl -s http://localhost:7700/health | grep -q "available" &> /dev/null; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        print_error "Meilisearch failed to start"
    fi
    echo "Waiting for Meilisearch... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
done
print_success "Meilisearch is ready"

# Check MinIO
RETRY_COUNT=0
until curl -s http://localhost:9000/minio/health/live &> /dev/null; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        print_error "MinIO failed to start"
    fi
    echo "Waiting for MinIO... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
done
print_success "MinIO is ready"

# Check Mailhog
RETRY_COUNT=0
until curl -s http://localhost:8025 &> /dev/null; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -ge $MAX_RETRIES ]; then
        print_warning "Mailhog may not be ready yet"
        break
    fi
    echo "Waiting for Mailhog... ($RETRY_COUNT/$MAX_RETRIES)"
    sleep 2
done
print_success "Mailhog is ready"

# ===========================================
# Step 5: Setup database
# ===========================================
print_step "Setting up database..."

# Generate Prisma client
pnpm db:generate 2>/dev/null || print_warning "Prisma generate skipped (schema may not exist yet)"

# Apply migrations
pnpm db:migrate 2>/dev/null || print_warning "Migrations skipped (no migrations yet)"

# Seed demo data
pnpm db:seed 2>/dev/null || print_warning "Seed skipped (seed script may not exist yet)"

# ===========================================
# Step 6: Build shared packages
# ===========================================
print_step "Building shared packages..."

pnpm build --filter="./packages/*" 2>/dev/null || print_warning "Package builds skipped (packages may not be set up yet)"

# ===========================================
# Step 7: Configure hosts
# ===========================================
print_step "Checking hosts configuration..."

HOSTS_CONFIGURED=true
grep -q "zanza.local" /etc/hosts 2>/dev/null || HOSTS_CONFIGURED=false

if [ "$HOSTS_CONFIGURED" = false ]; then
    print_warning "Please add the following lines to /etc/hosts:"
    echo ""
    echo "127.0.0.1 zanza.local"
    echo "127.0.0.1 admin.zanza.local"
    echo "127.0.0.1 api.zanza.local"
    echo ""
    echo "You can do this by running:"
    echo "sudo sh -c 'echo \"127.0.0.1 zanza.local admin.zanza.local api.zanza.local\" >> /etc/hosts'"
else
    print_success "Hosts are configured"
fi

# ===========================================
# Done!
# ===========================================
echo -e "\n${GREEN}"
echo "╔══════════════════════════════════════════╗"
echo "║       Bootstrap completed!               ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"

echo -e "You can now start development with:"
echo -e "  ${BLUE}pnpm dev${NC}"
echo ""
echo -e "Access the application at:"
echo -e "  Web:      ${BLUE}http://zanza.local${NC}"
echo -e "  Admin:    ${BLUE}http://admin.zanza.local${NC}"
echo -e "  API:      ${BLUE}http://api.zanza.local${NC}"
echo -e "  API Docs: ${BLUE}http://api.zanza.local/docs${NC}"
echo ""
echo -e "Development tools:"
echo -e "  Mailhog:  ${BLUE}http://localhost:8025${NC}"
echo -e "  MinIO:    ${BLUE}http://localhost:9001${NC}"
echo ""
echo -e "Happy coding! 🚀"
