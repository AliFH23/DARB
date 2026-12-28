CREATE TABLE trips (
  id                     SERIAL PRIMARY KEY,
  carrier_id             INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  truck_id               INTEGER NOT NULL REFERENCES trucks(id) ON DELETE CASCADE,
  origin_city            VARCHAR(30) NOT NULL,
  destination_city       VARCHAR(30) NOT NULL,
  departure_date         DATE NOT NULL,
  flex_days              SMALLINT NOT NULL DEFAULT 1,
  available_capacity_kg  INTEGER NOT NULL,
  min_price              NUMERIC(10, 2),
  note                   VARCHAR(300),
  status                 VARCHAR(20) NOT NULL DEFAULT 'active',
  created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_trip_cities CHECK (origin_city <> destination_city),
  CONSTRAINT chk_trip_capacity CHECK (available_capacity_kg > 0),
  CONSTRAINT chk_trip_flex CHECK (flex_days BETWEEN 0 AND 7),
  CONSTRAINT chk_trip_min_price CHECK (min_price IS NULL OR min_price > 0),
  CONSTRAINT chk_trip_status CHECK (status IN ('active', 'cancelled', 'completed'))
);

CREATE INDEX idx_trips_active_route
  ON trips (origin_city, destination_city, departure_date)
  WHERE status = 'active';

ALTER TABLE notifications
  DROP CONSTRAINT chk_notification_type,
  ADD CONSTRAINT chk_notification_type CHECK (type IN (
    'bid_placed', 'bid_withdrawn', 'bid_accepted', 'bid_rejected',
    'transit_started', 'delivery_attempt_failed', 'delivered',
    'otp_regenerated', 'cancelled', 'admin_status_changed', 'rated',
    'trip_match'
  ));