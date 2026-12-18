import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { buildUpdateSet } from '../utils/sql.js';
import { getOffset, splitTotal, buildMeta } from '../utils/pagination.js';

const COLUMNS = { name: 'name', description: 'description' };

export const findAll = async ({ search = '', page = 1, limit = 10 } = {}) => {
  const { rows } = await query(
    `SELECT c.id, c.name, c.description, c.created_at, c.updated_at,
            COUNT(t.id)::int AS trucks_count,
            COUNT(*) OVER()::int AS total_count
     FROM truck_categories c
     LEFT JOIN trucks t ON t.category_id = c.id
     WHERE c.name ILIKE $1
     GROUP BY c.id
     ORDER BY c.name
     LIMIT $2 OFFSET $3`,
    [`%${search}%`, limit, getOffset(page, limit)],
  );

  const { items, total } = splitTotal(rows);
  return { items, meta: buildMeta({ page, limit, total }) };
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

export const create = async ({ name, description }) => {
  const { rows } = await query(
    `INSERT INTO truck_categories (name, description)
     VALUES ($1, $2)
     RETURNING id, name, description, created_at, updated_at`,
    [name, description ?? null],
  );
  return rows[0];
};

export const update = async (id, data) => {
  const { set, values } = buildUpdateSet(data, COLUMNS);

  const { rows } = await query(
    `UPDATE truck_categories SET ${set}
     WHERE id = $${values.length + 1}
     RETURNING id, name, description, created_at, updated_at`,
    [...values, id],
  );

  if (!rows[0]) {
    throw ApiError.notFound('Category not found');
  }

  return rows[0];
};

export const remove = async (id) => {
  try {
    const { rowCount } = await query('DELETE FROM truck_categories WHERE id = $1', [id]);

    if (!rowCount) {
      throw ApiError.notFound('Category not found');
    }
  } catch (error) {
    if (error.code === '23503') {
      throw ApiError.conflict('Cannot delete a category that is used by trucks or shipments');
    }
    throw error;
  }
};