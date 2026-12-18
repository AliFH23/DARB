export const getOffset = (page, limit) => (page - 1) * limit;

export const splitTotal = (rows) => ({
  items: rows.map(({ total_count: _total, ...row }) => row),
  total: rows[0]?.total_count ?? 0,
});

export const buildMeta = ({ page, limit, total }) => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});