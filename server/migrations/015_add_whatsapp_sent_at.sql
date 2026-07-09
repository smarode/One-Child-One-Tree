-- Migration: track when planting WhatsApp was sent
ALTER TABLE trees
    ADD COLUMN IF NOT EXISTS whatsapp_sent_at TIMESTAMP;
