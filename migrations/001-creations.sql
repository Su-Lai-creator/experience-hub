-- Migration 001 — Book of Shapes gallery (rework R1).
-- Run ONLY this file against the live database in the D1 console:
-- the live database already has questions + scores from schema.sql,
-- so running the whole schema again would re-insert the 24 questions.
-- Paste this file's contents into D1 -> experience-hub-db -> Console
-- and press Execute. Safe to run twice (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS creations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT 'Untitled',
  svg TEXT NOT NULL,
  seed TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
