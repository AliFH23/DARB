import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { buildUpdateSet } from '../utils/sql.js';
import { deleteUploadedFile } from '../utils/files.js';

const COLUMNS = {
  categoryId: 'category_id',
  plateNumber: 'plate_number',
  model: 'model',
  capacityKg: 'capacity_kg',
  isActive: 'is_active',
  imageUrl: 'image_url',
};

const TRUCK_SELECT = `
  SELECT t.id, t.owner_id, t.category_id, c.name AS category_name,
         t.plate_number, t.model, t.capacity_kg, t.image_url, t.is_active,
         t.created_at, t.updated_at
  FROM trucks t
  JOIN truck_categories c ON c.id = t.category_id`;

const findById = async (id) => {
  const { rows } = await query(`${TRUCK_SELECT} WHERE t.id = $1`, [id]);
  return rows[0];
};

const getOwnedTruck = async (id, userId) => {
  const truck = await findById(id);

  if (!truck) {
    throw ApiError.notFound('Truck not found');
  }

  if (truck.owner_id !== userId) {
    throw ApiError.forbidden('You can only manage your own trucks');
  }

  return truck;
};

export const listMine = async (ownerId) => {
  const { rows } = await query(`${TRUCK_SELECT} WHERE t.owner_id = $1 ORDER BY t.created_at DESC`, [
    ownerId,
  ]);
  return rows;
};

export const create = async (ownerId, { categoryId, plateNumber, model, capacityKg }, imageUrl) => {
  const { rows } = await query(
    `INSERT INTO trucks (owner_id, category_id, plate_number, model, capacity_kg, image_url)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [ownerId, categoryId, plateNumber, model || null, capacityKg, imageUrl ?? null],
  );
  return findById(rows[0].id);
};

export const update = async (id, userId, data, imageUrl) => {
  const existing = await getOwnedTruck(id, userId);
  const { set, values } = buildUpdateSet({ ...data, imageUrl }, COLUMNS);

  if (!set) {
    return existing;
  }

  await query(`UPDATE trucks SET ${set} WHERE id = $${values.length + 1}`, [...values, id]);

  if (imageUrl && existing.image_url) {
    await deleteUploadedFile(existing.image_url);
  }

  return findById(id);
};

export const remove = async (id, userId) => {
  const existing = await getOwnedTruck(id, userId);
  await query('DELETE FROM trucks WHERE id = $1', [id]);
  await deleteUploadedFile(existing.image_url);
};