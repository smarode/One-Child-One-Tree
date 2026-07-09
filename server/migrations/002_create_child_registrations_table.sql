-- Migration: create child_registrations table
-- Project: One Child One Tree
-- Links each baby registration to a hospital and a chosen tree species.

CREATE TABLE IF NOT EXISTS child_registrations (
    -- Primary key: auto-incrementing registration id
    registration_id       SERIAL PRIMARY KEY,

    -- Foreign key to the hospital where the child was registered
    hospital_id           INTEGER NOT NULL,

    -- Child details
    date_of_birth         DATE NOT NULL,

    -- Parent / guardian contact details
    parent_name           VARCHAR(100) NOT NULL,
    phone                 VARCHAR(15) NOT NULL,
    email                 VARCHAR(100),
    city                  TEXT,
    area                  TEXT,

    -- Tree assigned to the child
    selected_tree_species VARCHAR(100) NOT NULL,

    -- Bookkeeping
    registration_date     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status                VARCHAR(20) NOT NULL DEFAULT 'Pending',

    -- Restrict status to the defined workflow states
    CONSTRAINT chk_status CHECK (
        status IN ('Pending', 'Assigned', 'Rejected', 'Tree Planted', 'Completed')
    ),

    -- Link to hospitals; cascade updates and deletes to keep data consistent
    CONSTRAINT fk_hospital
        FOREIGN KEY (hospital_id)
        REFERENCES hospitals (hospital_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- Indexes to speed up common lookups and filters
CREATE INDEX IF NOT EXISTS idx_child_registrations_hospital_id
    ON child_registrations (hospital_id);

CREATE INDEX IF NOT EXISTS idx_child_registrations_phone
    ON child_registrations (phone);

CREATE INDEX IF NOT EXISTS idx_child_registrations_status
    ON child_registrations (status);
