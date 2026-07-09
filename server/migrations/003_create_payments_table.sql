-- Migration: create payments table
-- Project: One Child One Tree
-- Records payments made against a child registration.

CREATE TABLE IF NOT EXISTS payments (
    -- Primary key: auto-incrementing payment id
    payment_id       SERIAL PRIMARY KEY,

    -- Foreign key to the related child registration
    registration_id  INTEGER NOT NULL,

    -- Payment details
    amount           DECIMAL(10, 2) NOT NULL,
    payment_method   VARCHAR(30) NOT NULL,
    transaction_id   VARCHAR(100) NOT NULL UNIQUE,
    gateway_name     VARCHAR(50),
    payment_status   VARCHAR(20) NOT NULL DEFAULT 'Pending',
    payment_date     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Amount must be a positive value
    CONSTRAINT chk_amount_positive CHECK (amount > 0),

    -- Restrict payment_method to accepted options
    CONSTRAINT chk_payment_method CHECK (
        payment_method IN ('UPI', 'Credit Card', 'Debit Card', 'Net Banking', 'Cash')
    ),

    -- Restrict payment_status to the defined workflow states
    CONSTRAINT chk_payment_status CHECK (
        payment_status IN ('Pending', 'Paid', 'Failed', 'Refunded')
    ),

    -- Link to child_registrations; cascade updates and deletes to keep data consistent
    CONSTRAINT fk_registration
        FOREIGN KEY (registration_id)
        REFERENCES child_registrations (registration_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- Indexes to speed up common lookups and filters
CREATE INDEX IF NOT EXISTS idx_payments_registration_id
    ON payments (registration_id);

CREATE INDEX IF NOT EXISTS idx_payments_payment_status
    ON payments (payment_status);

-- transaction_id already has a UNIQUE index from the constraint above;
-- this explicit index is created for consistency with the requirement.
CREATE INDEX IF NOT EXISTS idx_payments_transaction_id
    ON payments (transaction_id);
