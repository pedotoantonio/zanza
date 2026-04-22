-- Zanzà Database Initialization Script
-- This script runs automatically when the PostgreSQL container starts for the first time

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- Create application schema
CREATE SCHEMA IF NOT EXISTS zanza;

-- Set default search path
ALTER DATABASE zanza_dev SET search_path TO zanza, public;

-- Grant permissions
GRANT ALL PRIVILEGES ON SCHEMA zanza TO zanza;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA zanza TO zanza;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA zanza TO zanza;

-- Create audit log table (append-only, no UPDATE/DELETE permissions for app user)
-- This will be managed by Prisma migrations but we set up permissions here
-- Note: actual table creation happens via Prisma migration

-- Log initialization
DO $$
BEGIN
    RAISE NOTICE 'Zanzà database initialized successfully';
    RAISE NOTICE 'Extensions enabled: uuid-ossp, postgis, pg_trgm, btree_gin, btree_gist';
END $$;
