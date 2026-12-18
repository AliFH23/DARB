import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';

export const findAll = async () => {
  const { rows } = await query(`
    SELECT c.id, c.name, c.description, c.created_at,
           COUNT(t.id)::int AS trucks_count
    FROM truck_categories c
    LEFT JOIN trucks t ON t.category_id = c.id
    GROUP BY c.id
    ORDER BY c.name
  `);
  return rows;
};

export const findById = async (id) => {
  const { rows } = await query(
    'SELECT id, name, description, created_at, updated_at FROM truck_categories WHERE id = $1',
    [id],
  );

  if (!rows[0]) {
    throw ApiError.notFound('Category not found');
  }

  return rows[0];
};