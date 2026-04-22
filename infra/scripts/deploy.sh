#!/bin/bash
# ===========================================
# Zanzà Deployment Script
# ===========================================
# Deploys the application to a remote server
# Usage: ./infra/scripts/deploy.sh [environment]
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

# Configuration
ENVIRONMENT="${1:-staging}"
DEPLOY_CONFIG_FILE="$PROJECT_ROOT/.deploy.config"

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

print_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

echo -e "${BLUE}"
echo "╔══════════════════════════════════════════╗"
echo "║         Zanzà Deployment                 ║"
echo "║         Environment: $ENVIRONMENT               ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"

# Load deployment config
if [ ! -f "$DEPLOY_CONFIG_FILE" ]; then
    echo "Creating deployment configuration template..."
    cat > "$DEPLOY_CONFIG_FILE" << 'EOF'
# Zanzà Deployment Configuration
# Copy this file and fill in your values

# Staging environment
STAGING_HOST=staging.zanza.it
STAGING_USER=deploy
STAGING_PATH=/var/www/zanza
STAGING_SSH_KEY=~/.ssh/zanza_deploy

# Production environment
PRODUCTION_HOST=zanza.it
PRODUCTION_USER=deploy
PRODUCTION_PATH=/var/www/zanza
PRODUCTION_SSH_KEY=~/.ssh/zanza_deploy

# Git settings
GIT_BRANCH_STAGING=develop
GIT_BRANCH_PRODUCTION=main
EOF
    print_warning "Created $DEPLOY_CONFIG_FILE - please configure and run again"
    exit 0
fi

source "$DEPLOY_CONFIG_FILE"

# Set environment-specific variables
case $ENVIRONMENT in
    staging)
        DEPLOY_HOST=$STAGING_HOST
        DEPLOY_USER=$STAGING_USER
        DEPLOY_PATH=$STAGING_PATH
        SSH_KEY=$STAGING_SSH_KEY
        GIT_BRANCH=$GIT_BRANCH_STAGING
        ;;
    production)
        DEPLOY_HOST=$PRODUCTION_HOST
        DEPLOY_USER=$PRODUCTION_USER
        DEPLOY_PATH=$PRODUCTION_PATH
        SSH_KEY=$PRODUCTION_SSH_KEY
        GIT_BRANCH=$GIT_BRANCH_PRODUCTION

        echo -e "${RED}"
        echo "╔══════════════════════════════════════════╗"
        echo "║       ⚠ PRODUCTION DEPLOYMENT ⚠          ║"
        echo "╚══════════════════════════════════════════╝"
        echo -e "${NC}"
        read -p "Are you sure you want to deploy to PRODUCTION? (y/N) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            echo "Cancelled."
            exit 0
        fi
        ;;
    *)
        print_error "Unknown environment: $ENVIRONMENT. Use 'staging' or 'production'."
        ;;
esac

# Validate configuration
[ -z "$DEPLOY_HOST" ] && print_error "DEPLOY_HOST not configured"
[ -z "$DEPLOY_USER" ] && print_error "DEPLOY_USER not configured"
[ -z "$DEPLOY_PATH" ] && print_error "DEPLOY_PATH not configured"

# Build SSH command
SSH_CMD="ssh"
if [ -n "$SSH_KEY" ] && [ -f "$SSH_KEY" ]; then
    SSH_CMD="ssh -i $SSH_KEY"
fi

REMOTE="$DEPLOY_USER@$DEPLOY_HOST"

# ===========================================
# Step 1: Pre-deployment checks
# ===========================================
print_step "Running pre-deployment checks..."

# Check if working directory is clean
if [ -n "$(git status --porcelain)" ]; then
    print_warning "Working directory has uncommitted changes"
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 0
    fi
fi

# Run tests
print_step "Running tests..."
pnpm test || print_warning "Some tests failed"

# ===========================================
# Step 2: Connect to server
# ===========================================
print_step "Connecting to $REMOTE..."

$SSH_CMD $REMOTE "echo 'Connected successfully'" || print_error "Cannot connect to server"

# ===========================================
# Step 3: Pull latest code
# ===========================================
print_step "Pulling latest code on server..."

$SSH_CMD $REMOTE << EOF
    cd $DEPLOY_PATH
    git fetch origin
    git checkout $GIT_BRANCH
    git pull origin $GIT_BRANCH
EOF

print_success "Code updated on server"

# ===========================================
# Step 4: Copy environment file
# ===========================================
print_step "Checking environment file..."

ENV_FILE="$PROJECT_ROOT/.env.$ENVIRONMENT"
if [ -f "$ENV_FILE" ]; then
    echo "Uploading environment file..."
    scp ${SSH_KEY:+-i $SSH_KEY} "$ENV_FILE" "$REMOTE:$DEPLOY_PATH/.env"
    print_success "Environment file uploaded"
else
    print_warning "No .env.$ENVIRONMENT file found. Using existing .env on server."
fi

# ===========================================
# Step 5: Build and deploy
# ===========================================
print_step "Building and deploying application..."

$SSH_CMD $REMOTE << EOF
    cd $DEPLOY_PATH

    # Pull new Docker images
    echo "Pulling Docker images..."
    docker compose -f infra/docker-compose.prod.yml pull

    # Build application images
    echo "Building application..."
    docker compose -f infra/docker-compose.prod.yml build

    # Run database migrations
    echo "Running migrations..."
    docker compose -f infra/docker-compose.prod.yml exec -T api npx prisma migrate deploy || true

    # Restart services with zero downtime
    echo "Restarting services..."
    docker compose -f infra/docker-compose.prod.yml up -d --no-deps --build api web admin

    # Wait for health checks
    echo "Waiting for services to be healthy..."
    sleep 10

    # Verify deployment
    echo "Verifying deployment..."
    docker compose -f infra/docker-compose.prod.yml ps
EOF

# ===========================================
# Step 6: Health checks
# ===========================================
print_step "Running health checks..."

# Check API health
API_URL="https://api.${DEPLOY_HOST}/health"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_URL" 2>/dev/null || echo "000")

if [ "$HTTP_CODE" = "200" ]; then
    print_success "API is healthy"
else
    print_warning "API health check returned: $HTTP_CODE"
fi

# Check web health
WEB_URL="https://${DEPLOY_HOST}"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$WEB_URL" 2>/dev/null || echo "000")

if [ "$HTTP_CODE" = "200" ]; then
    print_success "Web app is healthy"
else
    print_warning "Web health check returned: $HTTP_CODE"
fi

# ===========================================
# Step 7: Cleanup
# ===========================================
print_step "Cleaning up..."

$SSH_CMD $REMOTE << EOF
    cd $DEPLOY_PATH
    # Remove unused Docker images
    docker image prune -f
    # Remove unused volumes (be careful with this in production)
    # docker volume prune -f
EOF

# ===========================================
# Done!
# ===========================================
echo -e "\n${GREEN}"
echo "╔══════════════════════════════════════════╗"
echo "║      Deployment completed!               ║"
echo "╚══════════════════════════════════════════╝"
echo -e "${NC}"

echo "Deployed to: $ENVIRONMENT"
echo "Server: $DEPLOY_HOST"
echo "Branch: $GIT_BRANCH"
echo ""
echo "URLs:"
echo "  Web:   https://${DEPLOY_HOST}"
echo "  Admin: https://admin.${DEPLOY_HOST}"
echo "  API:   https://api.${DEPLOY_HOST}"

# Send notification (optional)
# curl -X POST "https://hooks.slack.com/your-webhook" \
#     -H "Content-Type: application/json" \
#     -d "{\"text\":\"Zanzà deployed to $ENVIRONMENT successfully\"}"
