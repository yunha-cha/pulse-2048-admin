import { loadEnvFile } from 'node:process';
import { createPool } from 'mysql2/promise';

try {
  loadEnvFile();
} catch (error) {
  if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
}

export function createCatalogPool() {
  if (!process.env.DB_USER) throw new Error('Set DB_USER in the project .env.');
  return createPool({
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    database: process.env.DB_NAME ?? 'pulse-db',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    charset: 'utf8mb4',
    timezone: 'Z',
    decimalNumbers: true,
    namedPlaceholders: true,
    connectionLimit: 5,
    connectTimeout: 5000,
  });
}
