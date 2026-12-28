ALTER TABLE shipments
  ADD COLUMN trip_id INTEGER REFERENCES trips(id) ON DELETE SET NULL;

CREATE INDEX idx_shipments_delivered_backhaul
  ON shipments (delivered_at)
  WHERE status = 'delivered' AND trip_id IS NOT NULL;