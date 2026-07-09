-- Migration: create volunteers and link to child_registrations
-- Project: One Child One Tree

CREATE TABLE IF NOT EXISTS volunteers (
    volunteer_id  SERIAL PRIMARY KEY,
    full_name     VARCHAR(100) NOT NULL,
    phone         VARCHAR(15),
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_volunteers_is_active
    ON volunteers (is_active);

INSERT INTO volunteers (full_name, phone) VALUES
    ('Rahul Sharma', '9876500001'),
    ('Priya Deshmukh', '9876500002'),
    ('Amit Patil', '9876500003'),
    ('Sneha Kulkarni', '9876500004'),
    ('Vikram Joshi', '9876500005');

ALTER TABLE child_registrations
    ADD COLUMN IF NOT EXISTS assigned_volunteer_id INTEGER,
    ADD CONSTRAINT fk_assigned_volunteer
        FOREIGN KEY (assigned_volunteer_id)
        REFERENCES volunteers (volunteer_id)
        ON DELETE SET NULL
        ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS idx_child_registrations_assigned_volunteer
    ON child_registrations (assigned_volunteer_id);
