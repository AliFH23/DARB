CREATE TABLE verification_documents (
  id                SERIAL PRIMARY KEY,
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type              VARCHAR(30) NOT NULL,
  file_name         VARCHAR(100) NOT NULL UNIQUE,
  mime_type         VARCHAR(50) NOT NULL,
  expires_at        DATE,
  status            VARCHAR(20) NOT NULL DEFAULT 'pending',
  rejection_reason  VARCHAR(300),
  reviewed_by       INTEGER REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at       TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_document_type CHECK (type IN ('driver_license', 'truck_registration')),
  CONSTRAINT chk_document_status CHECK (status IN ('pending', 'approved', 'rejected')),
  CONSTRAINT chk_rejection_has_reason CHECK (status <> 'rejected' OR rejection_reason IS NOT NULL),
  CONSTRAINT chk_review_fields CHECK ((status = 'pending') = (reviewed_at IS NULL))
);

CREATE UNIQUE INDEX uq_one_pending_document_per_type
  ON verification_documents (user_id, type)
  WHERE status = 'pending';

ALTER TABLE notifications
  DROP CONSTRAINT chk_notification_type,
  ADD CONSTRAINT chk_notification_type CHECK (type IN (
    'bid_placed', 'bid_withdrawn', 'bid_accepted', 'bid_rejected',
    'transit_started', 'delivery_attempt_failed', 'delivered',
    'otp_regenerated', 'cancelled', 'admin_status_changed', 'rated',
    'trip_match', 'document_approved', 'document_rejected'
  ));