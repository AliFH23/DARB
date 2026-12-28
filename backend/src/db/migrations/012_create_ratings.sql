CREATE TABLE ratings (
  id           SERIAL PRIMARY KEY,
  shipment_id  INTEGER NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  rater_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ratee_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score        SMALLINT NOT NULL,
  comment      VARCHAR(500),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_rating_score CHECK (score BETWEEN 1 AND 5),
  CONSTRAINT chk_not_self_rating CHECK (rater_id <> ratee_id),
  CONSTRAINT uq_one_rating_per_party UNIQUE (shipment_id, rater_id)
);

CREATE INDEX idx_ratings_ratee ON ratings (ratee_id, created_at DESC);

ALTER TABLE shipment_events
  DROP CONSTRAINT chk_shipment_event_type,
  ADD CONSTRAINT chk_shipment_event_type CHECK (type IN (
    'created', 'updated', 'bid_placed', 'bid_withdrawn', 'bid_accepted',
    'transit_started', 'otp_regenerated', 'delivery_attempt_failed',
    'delivered', 'cancelled', 'admin_status_changed', 'rated'
  ));

ALTER TABLE notifications
  DROP CONSTRAINT chk_notification_type,
  ADD CONSTRAINT chk_notification_type CHECK (type IN (
    'bid_placed', 'bid_withdrawn', 'bid_accepted', 'bid_rejected',
    'transit_started', 'delivery_attempt_failed', 'delivered',
    'otp_regenerated', 'cancelled', 'admin_status_changed', 'rated'
  ));