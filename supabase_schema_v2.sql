-- Users are handled by Supabase Auth automatically

-- Shelves table
CREATE TABLE shelves (
  id          TEXT PRIMARY KEY,
  status      TEXT NOT NULL DEFAULT 'ACTIVE',  -- 'ACTIVE' | 'RESERVED' | 'EXCESS'
  temperature NUMERIC NOT NULL DEFAULT 0,
  humidity    NUMERIC NOT NULL DEFAULT 0,
  water_leak  BOOLEAN NOT NULL DEFAULT false,
  flame_alert BOOLEAN NOT NULL DEFAULT false,
  locked      BOOLEAN NOT NULL DEFAULT true,
  last_ping   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Telemetry / activity feed
CREATE TABLE activity_feed (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  action     TEXT NOT NULL,
  detail     TEXT NOT NULL,
  user_email TEXT,
  type       TEXT NOT NULL  -- 'add' | 'alert' | 'info' | 'remove'
);

-- Seed initial shelf data for your ESP32 setup (Shelf 1 and Shelf 2)
INSERT INTO shelves (id, status, temperature, humidity, water_leak, flame_alert, locked) VALUES
  ('Shelf 1', 'ACTIVE', 24.5, 50.0, false, false, true),
  ('Shelf 2', 'ACTIVE', 25.0, 52.0, false, false, true);

-- Enable Row Level Security
ALTER TABLE shelves ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_feed ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read shelves
CREATE POLICY "Authenticated read shelves"
  ON shelves FOR SELECT
  TO authenticated USING (true);

-- Allow all authenticated users to update shelves
CREATE POLICY "Authenticated update shelves"
  ON shelves FOR UPDATE
  TO authenticated USING (true);

-- Allow all authenticated users to read activity
CREATE POLICY "Authenticated read activity"
  ON activity_feed FOR SELECT
  TO authenticated USING (true);

-- Allow service role to insert activity (backend only)
CREATE POLICY "Service insert activity"
  ON activity_feed FOR INSERT
  TO service_role WITH CHECK (true);

-- ── Stock Items ────────────────────────────────────────────────────────────────
-- Stores detailed stock/product records assigned to a specific shelf
CREATE TABLE stock_items (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  name             TEXT NOT NULL,
  sku              TEXT,
  category         TEXT,
  shelf_id         TEXT NOT NULL REFERENCES shelves(id),
  quantity         INTEGER NOT NULL DEFAULT 0,
  unit             TEXT NOT NULL DEFAULT 'units',
  batch_number     TEXT,
  manufacture_date DATE,
  expiry_date      DATE,
  supplier         TEXT,
  notes            TEXT,
  status           TEXT NOT NULL DEFAULT 'ACTIVE'  -- 'ACTIVE' | 'EXPIRING' | 'EMPTY'
);

-- Enable Row Level Security
ALTER TABLE stock_items ENABLE ROW LEVEL SECURITY;

-- Allow service role full access (backend operations)
CREATE POLICY "Service role full access on stock_items"
  ON stock_items FOR ALL
  TO service_role USING (true) WITH CHECK (true);
