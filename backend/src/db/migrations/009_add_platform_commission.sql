CREATE TABLE platform_settings (
  key         VARCHAR(50) PRIMARY KEY,
  value       NUMERIC(10, 4) NOT NULL,
  updated_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_commission_setting_range
    CHECK (key <> 'commission_rate' OR value BETWEEN 0 AND 0.20)
);

INSERT INTO platform_settings (key, value) VALUES ('commission_rate', 0.05);

ALTER TABLE shipments
  ADD COLUMN commission_rate NUMERIC(5, 4),
  ADD COLUMN platform_fee NUMERIC(10, 2)
    GENERATED ALWAYS AS (ROUND(agreed_price * commission_rate, 2)) STORED,
  ADD COLUMN carrier_payout NUMERIC(10, 2)
    GENERATED ALWAYS AS (agreed_price - ROUND(agreed_price * commission_rate, 2)) STORED;

CREATE FUNCTION set_commission_rate() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.agreed_price IS NULL THEN
    NEW.commission_rate := NULL;
  ELSIF NEW.commission_rate IS NULL THEN
    SELECT value INTO NEW.commission_rate
    FROM platform_settings
    WHERE key = 'commission_rate';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_shipments_commission
  BEFORE INSERT OR UPDATE OF agreed_price ON shipments
  FOR EACH ROW EXECUTE FUNCTION set_commission_rate();

UPDATE shipments
SET commission_rate = (SELECT value FROM platform_settings WHERE key = 'commission_rate')
WHERE agreed_price IS NOT NULL;

ALTER TABLE shipments
  ADD CONSTRAINT chk_commission_rate_range
    CHECK (commission_rate IS NULL OR commission_rate BETWEEN 0 AND 0.20),
  ADD CONSTRAINT chk_commission_with_price
    CHECK ((agreed_price IS NULL) = (commission_rate IS NULL));