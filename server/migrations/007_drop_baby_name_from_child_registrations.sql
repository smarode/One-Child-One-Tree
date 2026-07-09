-- Migration: remove baby_name from child_registrations
-- Project: One Child One Tree

ALTER TABLE child_registrations
    DROP COLUMN IF EXISTS baby_name;
