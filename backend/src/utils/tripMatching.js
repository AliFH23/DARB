export const TRIP_MATCH_CONDITIONS = `
  s.status = 'pending'
  AND t.status = 'active'
  AND tr.is_active
  AND s.origin_city = t.origin_city
  AND s.destination_city = t.destination_city
  AND s.pickup_date BETWEEN t.departure_date - t.flex_days AND t.departure_date + t.flex_days
  AND t.departure_date + t.flex_days >= CURRENT_DATE
  AND s.cargo_weight_kg <= t.available_capacity_kg
  AND (s.category_id IS NULL OR s.category_id = tr.category_id)
  AND s.shipper_id <> t.carrier_id
  AND EXISTS (SELECT 1 FROM users cu WHERE cu.id = t.carrier_id AND cu.status = 'active')`;