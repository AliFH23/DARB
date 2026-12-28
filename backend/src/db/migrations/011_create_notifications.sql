CREATE TABLE notifications (
  id           BIGSERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type         VARCHAR(40) NOT NULL,
  shipment_id  INTEGER REFERENCES shipments(id) ON DELETE CASCADE,
  event_id     BIGINT REFERENCES shipment_events(id) ON DELETE CASCADE,
  metadata     JSONB NOT NULL DEFAULT '{}',
  read_at      TIMESTAMPTZ,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_notification_type CHECK (type IN (
    'bid_placed', 'bid_withdrawn', 'bid_accepted', 'bid_rejected',
    'transit_started', 'delivery_attempt_failed', 'delivered',
    'otp_regenerated', 'cancelled', 'admin_status_changed'
  ))
);

CREATE INDEX idx_notifications_user ON notifications (user_id, created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications (user_id) WHERE read_at IS NULL;

CREATE FUNCTION broadcast_notification() RETURNS TRIGGER AS $$
BEGIN
  PERFORM pg_notify(
    'new_notification',
    json_build_object('id', NEW.id, 'userId', NEW.user_id)::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_notifications_broadcast
  AFTER INSERT ON notifications
  FOR EACH ROW EXECUTE FUNCTION broadcast_notification();