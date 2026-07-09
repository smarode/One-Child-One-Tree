-- Migration: create hospitals table
-- Project: One Child One Tree

CREATE TABLE IF NOT EXISTS hospitals (
    hospital_id   SERIAL PRIMARY KEY,
    hospital_name VARCHAR(150) NOT NULL,
    address       TEXT,
    city          VARCHAR(100),
    state         VARCHAR(100),
    phone         VARCHAR(15),
    qr_code       TEXT,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
