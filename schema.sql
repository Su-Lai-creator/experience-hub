-- Experience Hub — D1 schema
-- Run against the database after creating it:
--   npx wrangler d1 create experience-hub-db
--   npx wrangler d1 execute experience-hub-db --file=schema.sql
--   npx wrangler d1 execute experience-hub-db --file=schema.sql --remote
-- (The --remote run applies it to the live database; without it, it applies
-- to the local dev database.)

-- Question bank. One row per question.
-- options is a JSON array of 4 strings; answer is the 0-based index
-- of the correct option.
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  trainer TEXT NOT NULL,
  question TEXT NOT NULL,
  options TEXT NOT NULL,
  answer INTEGER NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'easy',
  source TEXT NOT NULL DEFAULT 'seed',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Scores saved by players (used from Step 2, leaderboard).
CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  trainer TEXT NOT NULL,
  score INTEGER NOT NULL,
  played_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Saved Book of Shapes pieces (rework R1). One row per saved piece;
-- svg holds the full generated SVG so the gallery can render it.
CREATE TABLE IF NOT EXISTS creations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT 'Untitled',
  svg TEXT NOT NULL,
  seed TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Seed: the 24 bundled quiz questions (same set as public/trainers/quiz.html
-- and src/worker.js, so the API returns identical data from D1 or bundled).
INSERT INTO questions (trainer, question, options, answer, difficulty) VALUES
('quiz', 'Which planet is known as the Red Planet?', '["Venus", "Mars", "Jupiter", "Saturn"]', 1, 'easy'),
('quiz', 'What is the capital of Japan?', '["Kyoto", "Osaka", "Tokyo", "Seoul"]', 2, 'easy'),
('quiz', 'How many sides does a hexagon have?', '["5", "6", "7", "8"]', 1, 'easy'),
('quiz', 'What is the chemical symbol for gold?', '["Ag", "Gd", "Go", "Au"]', 3, 'medium'),
('quiz', 'Who wrote Romeo and Juliet?', '["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"]', 1, 'easy'),
('quiz', 'What is the largest ocean on Earth?', '["Atlantic", "Indian", "Pacific", "Arctic"]', 2, 'easy'),
('quiz', 'How many minutes are in 2 hours?', '["60", "90", "120", "180"]', 2, 'easy'),
('quiz', 'What gas do plants absorb from the air?', '["Oxygen", "Carbon dioxide", "Nitrogen", "Hydrogen"]', 1, 'easy'),
('quiz', 'Which animal is the largest land mammal?', '["Giraffe", "Hippopotamus", "African elephant", "Polar bear"]', 2, 'medium'),
('quiz', 'What is 15 + 27?', '["40", "41", "42", "43"]', 2, 'easy'),
('quiz', 'Which language is spoken in Brazil?', '["Spanish", "Portuguese", "French", "Italian"]', 1, 'easy'),
('quiz', 'What is the smallest prime number?', '["0", "1", "2", "3"]', 2, 'medium'),
('quiz', 'Which instrument has 88 keys?', '["Guitar", "Piano", "Violin", "Harp"]', 1, 'easy'),
('quiz', 'What is the capital of Australia?', '["Sydney", "Melbourne", "Canberra", "Perth"]', 2, 'medium'),
('quiz', 'How many days are in a leap year?', '["364", "365", "366", "367"]', 2, 'easy'),
('quiz', 'What is the main ingredient in guacamole?', '["Tomato", "Avocado", "Onion", "Lime"]', 1, 'easy'),
('quiz', 'Which metal is liquid at room temperature?', '["Iron", "Mercury", "Copper", "Aluminium"]', 1, 'medium'),
('quiz', 'What is the largest hot desert in the world?', '["Gobi", "Sahara", "Arabian", "Kalahari"]', 1, 'medium'),
('quiz', 'How many colours are in a rainbow?', '["5", "6", "7", "8"]', 2, 'easy'),
('quiz', 'Which organ pumps blood around the human body?', '["Liver", "Heart", "Lung", "Brain"]', 1, 'easy'),
('quiz', 'What is the square root of 144?', '["11", "12", "14", "16"]', 1, 'medium'),
('quiz', 'Which country is home to the kangaroo?', '["India", "Australia", "Kenya", "Brazil"]', 1, 'easy'),
('quiz', 'What do bees produce?', '["Milk", "Honey", "Silk", "Wool"]', 1, 'easy'),
('quiz', 'Which season follows summer?', '["Winter", "Autumn", "Spring", "Summer"]', 1, 'easy');
