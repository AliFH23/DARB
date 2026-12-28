import bcrypt from 'bcryptjs';
import env from '../config/env.js';
import pool from '../config/db.js';
import { categories, users, trucks, shipments } from './seeds/data.js';

const USER_PASSWORD = 'Password123!';
const ADMIN_PASSWORD = 'Admin123!';

const PLATFORM_SETTINGS = [{ key: 'commission_rate', value: 0.05 }];

async function seed() {
  if (env.isProduction) {
    throw new Error('Seeding is disabled in production');
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await client.query(`
      TRUNCATE bids, shipments, trucks, truck_categories, refresh_tokens, platform_settings, users
      RESTART IDENTITY CASCADE
    `);

    for (const setting of PLATFORM_SETTINGS) {
      await client.query('INSERT INTO platform_settings (key, value) VALUES ($1, $2)', [
        setting.key,
        setting.value,
      ]);
    }

    const categoryIds = {};
    for (const category of categories) {
      const { rows } = await client.query(
        'INSERT INTO truck_categories (name, description, price_factor) VALUES ($1, $2, $3) RETURNING id',
        [category.name, category.description, category.priceFactor ?? 1],
      );
      categoryIds[category.name] = rows[0].id;
    }

    const [userHash, adminHash] = await Promise.all([
      bcrypt.hash(USER_PASSWORD, 10),
      bcrypt.hash(ADMIN_PASSWORD, 10),
    ]);

    const userIds = {};
    for (const user of users) {
      const { rows } = await client.query(
        `INSERT INTO users (full_name, email, password_hash, phone, city, role, status, is_verified)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
        [
          user.fullName,
          user.email,
          user.role === 'admin' ? adminHash : userHash,
          user.phone,
          user.city,
          user.role,
          user.status ?? 'active',
          user.isVerified,
        ],
      );
      userIds[user.email] = rows[0].id;
    }

    const truckIds = {};
    for (const truck of trucks) {
      const { rows } = await client.query(
        `INSERT INTO trucks (owner_id, category_id, plate_number, model, capacity_kg)
         VALUES ($1, $2, $3, $4, $5) RETURNING id`,
        [userIds[truck.ownerEmail], categoryIds[truck.category], truck.plate, truck.model, truck.capacityKg],
      );
      truckIds[truck.plate] = rows[0].id;
    }

    for (const shipment of shipments) {
      const isAssigned = Boolean(shipment.carrierEmail);

      const { rows } = await client.query(
        `INSERT INTO shipments (
           shipper_id, carrier_id, truck_id, category_id, title, description,
           cargo_weight_kg, origin_city, destination_city, pickup_date,
           budget, agreed_price, status, delivery_otp, accepted_at, delivered_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
         RETURNING id`,
        [
          userIds[shipment.shipperEmail],
          isAssigned ? userIds[shipment.carrierEmail] : null,
          isAssigned ? truckIds[shipment.plate] : null,
          categoryIds[shipment.category],
          shipment.title,
          shipment.description,
          shipment.weightKg,
          shipment.from,
          shipment.to,
          shipment.pickupDate,
          shipment.budget,
          shipment.agreedPrice ?? null,
          shipment.status,
          shipment.otp ?? null,
          isAssigned ? new Date() : null,
          shipment.status === 'delivered' ? new Date() : null,
        ],
      );

      for (const bid of shipment.bids) {
        await client.query(
          `INSERT INTO bids (shipment_id, carrier_id, truck_id, amount, note, status)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [rows[0].id, userIds[bid.carrierEmail], truckIds[bid.plate] ?? null, bid.amount, bid.note, bid.status],
        );
      }
    }

    await client.query('COMMIT');
    console.info('🌱 Seed completed');
    console.info(`   Admin: admin@darb.jo / ${ADMIN_PASSWORD}`);
    console.info(`   Users: lina@darb.jo, rami@darb.jo, omar@darb.jo, sami@darb.jo / ${USER_PASSWORD}`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch((error) => {
  console.error('❌ Seed error:', error.message);
  process.exitCode = 1;
});