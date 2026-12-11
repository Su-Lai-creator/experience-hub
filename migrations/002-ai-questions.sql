-- Migration 002 — Workers AI quiz questions (Step R2).
-- Run ONLY this file against the live database in the D1 console:
-- the live database already has the seeded questions, so running the
-- whole schema again would re-insert the 24 seed questions.
-- Paste this file's contents into D1 -> experience-hub-db -> Console
-- and press Execute. Run it once (ALTER TABLE ADD COLUMN errors if the
-- column already exists, which is harmless — nothing is changed).
--
-- source: 'seed' for the original 24, 'ai' for Workers AI questions.
-- created_at: set explicitly on insert for AI rows; existing rows get
-- '' because SQLite does not allow a datetime('now') default in
-- ADD COLUMN. The daily AI guard counts source='ai' rows by date, so
-- the empty value on seed rows never affects it.

ALTER TABLE questions ADD COLUMN source TEXT NOT NULL DEFAULT 'seed';
ALTER TABLE questions ADD COLUMN created_at TEXT NOT NULL DEFAULT '';
