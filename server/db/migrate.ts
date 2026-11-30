import type { RowDataPacket } from 'mysql2/promise';
import { readFile } from 'node:fs/promises';
import { createCatalogPool } from './mysql';
import { trackStatement } from './trackMapper';

async function migrate() {
  const pool = createCatalogPool();
  try {
    const ddl = await readFile('database/001-tracks.mysql.sql', 'utf8');
    for (const statement of ddl.split(';').map(sql => sql.trim()).filter(Boolean)) {
      await pool.query(statement);
    }

    const [columns] = await pool.execute<RowDataPacket[]>(trackStatement('getClientKeyLength'));
    if (Number(columns[0]?.max_length) < 64) {
      await pool.query(trackStatement('widenClientKey'));
    }

    const seed = await readFile('database/track-seed.mysql.sql', 'utf8');
    const connection = await pool.getConnection();
    try {
      for (const statement of seed.split(';').map(sql => sql.trim()).filter(Boolean)) {
        await connection.query(statement);
      }
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    console.log('MySQL catalog ready.');
  } finally {
    await pool.end();
  }
}

void migrate().catch((error: Error & { code?: string }) => {
  console.error(error.code ? `MySQL migration failed (${error.code}).` : error.message);
  process.exitCode = 1;
});
