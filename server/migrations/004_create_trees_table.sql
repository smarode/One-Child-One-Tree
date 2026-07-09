-- Migration: create trees table
-- Project: One Child One Tree
-- Stores the tree assigned to a child once the registration is approved
-- and the payment is successful.

CREATE TABLE IF NOT EXISTS trees (
    -- Primary key: auto-incrementing tree id
    tree_id          SERIAL PRIMARY KEY,

    -- Foreign key to the related child registration
    registration_id  INTEGER NOT NULL,

    -- Tree details
    tree_species     VARCHAR(100) NOT NULL,
    planted_date     DATE,
    planted_by       VARCHAR(100),

    -- Location details
    location_name    VARCHAR(200) NOT NULL,
    latitude         DECIMAL(10, 7),
    longitude        DECIMAL(10, 7),
    photo_url        TEXT,

    -- Lifecycle tracking
    tree_status      VARCHAR(20) NOT NULL DEFAULT 'Planted',
    last_updated     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Restrict tree_status to the defined lifecycle states
    CONSTRAINT chk_tree_status CHECK (
        tree_status IN ('Planted', 'Growing', 'Healthy', 'Needs Attention', 'Dead')
    ),

    -- Link to child_registrations; cascade updates and deletes to keep data consistent
    CONSTRAINT fk_registration_tree
        FOREIGN KEY (registration_id)
        REFERENCES child_registrations (registration_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- Indexes to speed up common lookups and filters
CREATE INDEX IF NOT EXISTS idx_trees_registration_id
    ON trees (registration_id);

CREATE INDEX IF NOT EXISTS idx_trees_tree_status
    ON trees (tree_status);

CREATE INDEX IF NOT EXISTS idx_trees_planted_date
    ON trees (planted_date);
