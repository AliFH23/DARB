CREATE TABLE messages (
  id            BIGSERIAL PRIMARY KEY,
  shipment_id   INTEGER NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  sender_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  recipient_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body          VARCHAR(1000) NOT NULL,
  read_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_message_body CHECK (length(btrim(body)) > 0),
  CONSTRAINT chk_message_not_self CHECK (sender_id <> recipient_id)
);

CREATE INDEX idx_messages_shipment ON messages (shipment_id, id DESC);
CREATE INDEX idx_messages_unread ON messages (recipient_id, shipment_id) WHERE read_at IS NULL;

CREATE FUNCTION broadcast_message() RETURNS TRIGGER AS $$
BEGIN
  PERFORM pg_notify(
    'new_message',
    json_build_object('id', NEW.id, 'senderId', NEW.sender_id, 'recipientId', NEW.recipient_id)::text
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_messages_broadcast
  AFTER INSERT ON messages
  FOR EACH ROW EXECUTE FUNCTION broadcast_message();