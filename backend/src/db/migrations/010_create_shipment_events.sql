CREATE TABLE shipment_events (
  id           BIGSERIAL PRIMARY KEY,
  shipment_id  INTEGER NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  actor_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
  type         VARCHAR(40) NOT NULL,
  metadata     JSONB NOT NULL DEFAULT '{}',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_shipment_event_type CHECK (type IN (
    'created', 'updated', 'bid_placed', 'bid_withdrawn', 'bid_accepted',
    'transit_started', 'otp_regenerated', 'delivery_attempt_failed',
    'delivered', 'cancelled', 'admin_status_changed'
  ))
);

CREATE INDEX idx_shipment_events_shipment ON shipment_events (shipment_id, created_at, id);

CREATE FUNCTION prevent_event_update() RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'shipment_events is append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_shipment_events_append_only
  BEFORE UPDATE ON shipment_events
  FOR EACH ROW EXECUTE FUNCTION prevent_event_update();