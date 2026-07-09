-- Migration: replace Approved status with Assigned
-- Project: One Child One Tree

ALTER TABLE child_registrations
    DROP CONSTRAINT IF EXISTS chk_status;

UPDATE child_registrations
SET status = 'Assigned'
WHERE status = 'Approved';

ALTER TABLE child_registrations
    ADD CONSTRAINT chk_status CHECK (
        status IN ('Pending', 'Assigned', 'Rejected', 'Tree Planted', 'Completed')
    );
