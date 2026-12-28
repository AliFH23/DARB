CREATE TABLE city_distances (
  city_a       VARCHAR(30) NOT NULL,
  city_b       VARCHAR(30) NOT NULL,
  distance_km  INTEGER NOT NULL,
  PRIMARY KEY (city_a, city_b),
  CONSTRAINT chk_city_pair_order CHECK (city_a < city_b),
  CONSTRAINT chk_distance_positive CHECK (distance_km > 0)
);

INSERT INTO city_distances (city_a, city_b, distance_km) VALUES
  ('Amman', 'Aqaba', 330),
  ('Amman', 'Irbid', 85),
  ('Amman', 'Zarqa', 25),
  ('Aqaba', 'Irbid', 410),
  ('Aqaba', 'Zarqa', 345),
  ('Irbid', 'Zarqa', 75);

ALTER TABLE truck_categories
  ADD COLUMN price_factor NUMERIC(4, 2) NOT NULL DEFAULT 1.00,
  ADD CONSTRAINT chk_price_factor CHECK (price_factor BETWEEN 0.5 AND 3);