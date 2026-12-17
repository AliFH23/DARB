CREATE TABLE truck_categories (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_truck_categories_updated_at
  BEFORE UPDATE ON truck_categories
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();