-- Write your migration SQL here
--
-- Example:
--   CREATE TABLE IF NOT EXISTS users (
--     id SERIAL PRIMARY KEY,
--     name TEXT NOT NULL,
--     created_at TIMESTAMP DEFAULT NOW()
--   );

ALTER TABLE items
ADD COLUMN category TEXT,
ADD COLUMN ingredients TEXT,
ADD COLUMN instructions TEXT,
ADD COLUMN servings INTEGER;