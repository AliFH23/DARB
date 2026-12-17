CREATE TABLE trucks (
  id           INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  owner_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id  INTEGER NOT NULL REFERENCES truck_categories(id) ON DELETE RESTRICT,
  plate_number VARCHAR(20) NOT NULL UNIQUE,
  model        VARCHAR(100),
  capacity_kg  INTEGER NOT NULL CHECK (capacity_kg > 0),
  image_url    TEXT,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_trucks_owner_id ON trucks(owner_id);
CREATE INDEX idx_trucks_category_id ON trucks(category_id);

CREATE TRIGGER trg_trucks_updated_at
  BEFORE UPDATE ON trucks
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();