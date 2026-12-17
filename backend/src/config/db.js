import dotenv from 'dotenv';
import pg from 'pg';

dotenv.config({quiet: true});

const { Pool } = pg;

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    max: 20,
});

export const query =(text,params) => pool.query(text,params);

export default pool;