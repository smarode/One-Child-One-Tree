-- Migration: create admins table
-- Project: One Child One Tree
-- Stores login credentials and profile information for administrators.

CREATE TABLE IF NOT EXISTS admins (
    -- Primary key: auto-incrementing admin id
    admin_id       SERIAL PRIMARY KEY,

    -- Profile information
    full_name      VARCHAR(100) NOT NULL,

    -- Login email; must be unique across all admins
    email          VARCHAR(100) NOT NULL UNIQUE,

    -- Only ever store a hashed password (e.g. bcrypt/argon2), never plain text
    password_hash  TEXT NOT NULL,

    -- Access level for the admin; used for authorization checks
    role           VARCHAR(20) NOT NULL DEFAULT 'admin',

    -- Bookkeeping
    created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes to speed up common lookups and filters
-- Note: the UNIQUE constraint on email already creates an index; this explicit
-- index is added to match the requirement.
CREATE INDEX IF NOT EXISTS idx_admins_email
    ON admins (email);

CREATE INDEX IF NOT EXISTS idx_admins_role
    ON admins (role);
