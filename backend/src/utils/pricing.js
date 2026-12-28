export const PRICING = {
  baseFee: 40,
  perKm: 0.4,
  perKmPerTon: 0.04,
  rangeSpread: 0.15,
  minHistorySamples: 3,
  historyDays: 180,
};

export const roundTo = (value, step) => Math.round(value / step) * step;