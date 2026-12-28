import { query } from '../config/db.js';
import env from '../config/env.js';

const FUEL_LITERS_PER_KM = 0.25;
const CO2_KG_PER_LITER = 2.68;
const CACHE_MS = env.nodeEnv === 'test' ? 0 : 5 * 60 * 1000;

let publicCache = { value: null, expiresAt: 0 };

const calculate = async (carrierId = null) => {
  const { rows } = await query(
    `SELECT COUNT(*)::int AS deliveries, COALESCE(SUM(cd.distance_km), 0)::int AS km
     FROM shipments s
     JOIN city_distances cd
       ON cd.city_a = LEAST(s.origin_city, s.destination_city)
      AND cd.city_b = GREATEST(s.origin_city, s.destination_city)
     WHERE s.status = 'delivered'
       AND s.trip_id IS NOT NULL
       AND ($1::int IS NULL OR s.carrier_id = $1::int)`,
    [carrierId],
  );

  const { deliveries, km } = rows[0];
  const fuelLiters = km * FUEL_LITERS_PER_KM;

  return {
    backhaulDeliveries: deliveries,
    emptyKmSaved: km,
    fuelSavedLiters: Math.round(fuelLiters),
    co2SavedKg: Math.round(fuelLiters * CO2_KG_PER_LITER),
  };
};

export const getPublic = async () => {
  if (publicCache.value && Date.now() < publicCache.expiresAt) {
    return publicCache.value;
  }

  const value = await calculate();
  publicCache = { value, expiresAt: Date.now() + CACHE_MS };
  return value;
};

export const getForCarrier = (carrierId) => calculate(carrierId);