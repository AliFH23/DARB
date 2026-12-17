CREATE TABLE bids (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  shipment_id INTEGER NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  carrier_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  truck_id    INTEGER REFERENCES trucks(id) ON DELETE SET NULL,
  amount      NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  note        TEXT,
  status      VARCHAR(20) NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  CONSTRAINT uq_one_bid_per_carrier UNIQUE (shipment_id, carrier_id)
);

CREATE UNIQUE INDEX uq_one_accepted_bid_per_shipment
  ON bids(shipment_id) WHERE status = 'accepted';

CREATE INDEX idx_bids_carrier_id ON bids(carrier_id);

CREATE TRIGGER trg_bids_updated_at
  BEFORE UPDATE ON bids
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();