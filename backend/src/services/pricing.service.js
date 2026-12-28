import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { PRICING, roundTo } from '../utils/pricing.js';

const getDistance = async (originCity, destinationCity) => {
  const { rows } = await query(
    `SELECT distance_km FROM city_distances
     WHERE city_a = LEAST($1::text, $2::text) AND city_b = GREATEST($1::text, $2::text)`,
    [originCity, destinationCity],
  );

  if (!rows[0]) {
    throw ApiError.notFound('No distance data for this route yet');
  }

  return rows[0].distance_km;
};

const getCategoryFactor = async (categoryId) => {
  if (!categoryId) {
    return 1;
  }

  const { rows } = await query('SELECT price_factor FROM truck_categories WHERE id = $1', [
    categoryId,
  ]);

  if (!rows[0]) {
    throw ApiError.badRequest('Unknown truck category');
  }

  return rows[0].price_factor;
};

const getMarketHistory = async ({ originCity, destinationCity, cargoWeightKg, categoryId }) => {
  const { rows } = await query(
    `SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY agreed_price) AS median,
            COUNT(*)::int AS samples
     FROM shipments
     WHERE origin_city = $1::text
       AND destination_city = $2::text
       AND agreed_price IS NOT NULL
       AND cargo_weight_kg BETWEEN $3::int * 0.5 AND $3::int * 2
       AND accepted_at >= NOW() - make_interval(days => $5::int)
       AND ($4::int IS NULL OR category_id = $4::int)`,
    [originCity, destinationCity, cargoWeightKg, categoryId ?? null, PRICING.historyDays],
  );

  return rows[0];
};

export const estimate = async ({ originCity, destinationCity, cargoWeightKg, categoryId }) => {
  const [distanceKm, factor, history] = await Promise.all([
    getDistance(originCity, destinationCity),
    getCategoryFactor(categoryId),
    getMarketHistory({ originCity, destinationCity, cargoWeightKg, categoryId }),
  ]);

  const tons = cargoWeightKg / 1000;
  const formulaPrice =
    PRICING.baseFee + distanceKm * (PRICING.perKm + PRICING.perKmPerTon * tons) * factor;

  const useHistory = history.samples >= PRICING.minHistorySamples;
  const suggested = useHistory ? (formulaPrice + history.median) / 2 : formulaPrice;

  return {
    suggestedPrice: roundTo(suggested, 5),
    range: {
      low: roundTo(suggested * (1 - PRICING.rangeSpread), 5),
      high: roundTo(suggested * (1 + PRICING.rangeSpread), 5),
    },
    distanceKm,
    basis: useHistory ? 'distance_and_history' : 'distance',
    historySamples: useHistory ? history.samples : 0,
  };
};