-- Migration: add Send Message status to registration workflow

ALTER TABLE child_registrations
    DROP CONSTRAINT IF EXISTS chk_status;

ALTER TABLE child_registrations
    ADD CONSTRAINT chk_status CHECK (
        status IN ('Pending', 'Assigned', 'Send Message', 'Rejected', 'Tree Planted', 'Completed')
    );
