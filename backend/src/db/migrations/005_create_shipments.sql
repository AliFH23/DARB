CREATE TABLE shipments (
  id               INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  shipper_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  carrier_id       INTEGER REFERENCES users(id) ON DELETE RESTRICT,
  truck_id         INTEGER REFERENCES trucks(id) ON DELETE SET NULL,
  category_id      INTEGER REFERENCES truck_categories(id) ON DELETE RESTRICT,
  title            VARCHAR(150) NOT NULL,
  description      TEXT,
  cargo_weight_kg  INTEGER NOT NULL CHECK (cargo_weight_kg > 0),
  origin_city      VARCHAR(50) NOT NULL,
  destination_city VARCHAR(50) NOT NULL,
  pickup_date      DATE NOT NULL,
  budget           NUMERIC(10, 2) CHECK (budget > 0),
  agreed_price     NUMERIC(10, 2) CHECK (agreed_price > 0),
  image_url        TEXT,
  status           VARCHAR(20) NOT NULL DEFAULT 'pending'
                   CHECK (status IN ('pending', 'accepted', 'in_transit', 'delivered', 'cancelled')),
  delivery_otp     CHAR(4) CHECK (delivery_otp ~ '^[0-9]{4}$'),
  accepted_at      TIMESTAMPTZ,
  delivered_at     TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT chk_different_cities
    CHECK (origin_city <> destination_city),
  CONSTRAINT chk_carrier_required
    CHECK (status IN ('pending', 'cancelled') OR carrier_id IS NOT NULL),
  CONSTRAINT chk_not_self_carry
    CHECK (carrier_id IS NULL OR carrier_id <> shipper_id),
  CONSTRAINT chk_otp_cleared_on_delivery
    CHECK (status <> 'delivered' OR delivery_otp IS NULL)
);

CREATE INDEX idx_shipments_shipper_id ON shipments(shipper_id);
CREATE INDEX idx_shipments_carrier_id ON shipments(carrier_id);
CREATE INDEX idx_shipments_status ON shipments(status);
CREATE INDEX idx_shipments_route ON shipments(origin_city, destination_city);

CREATE TRIGGER trg_shipments_updated_at
  BEFORE UPDATE ON shipments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();