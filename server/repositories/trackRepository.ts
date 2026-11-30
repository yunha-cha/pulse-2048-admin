import { mkdir, open, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { createCatalogPool } from '../db/mysql';
import { trackStatement } from '../db/trackMapper';
import type { BulkUnlockTarget, BulkUnlockUpdate, Track, TrackPublication } from '../track';

const root = resolve(process.env.PULSE_TRACK_DATA_DIR ?? '.data/tracks');
const pool = createCatalogPool();
export const trackAssetsDir = resolve(root, 'assets');

type TrackRow = Omit<Track, 'created_at' | 'updated_at'> & RowDataPacket & {
  created_at: Date | null;
  updated_at: Date | null;
};

async function listMysqlTracks(): Promise<Track[]> {
  const [rows] = await pool.execute<TrackRow[]>(trackStatement('list'));
  return rows.map(({ artist, cover_key, audio_format, difficulty_stars, created_at, updated_at, ...track }) => ({
    ...track, artist: artist ?? undefined, cover_key: cover_key ?? undefined,
    audio_format: audio_format ?? undefined, difficulty_stars: difficulty_stars ?? undefined,
    created_at: created_at?.toISOString(), updated_at: updated_at?.toISOString(),
  }));
}

async function storeMysqlTrack(connection: PoolConnection, track: Track): Promise<void> {
  const identity = { slug: track.slug, clientKey: track.client_key };
  const [found] = await connection.execute<RowDataPacket[]>(trackStatement('findIdentityForUpdate'), identity);
  if (found.length > 1 || (found[0] && (found[0].slug !== track.slug || found[0].client_key !== track.client_key))) {
    throw new Error('Track slug and client key identify different records.');
  }
  await connection.execute(trackStatement(found.length ? 'update' : 'insert'), {
    ...identity,
    title: track.title,
    artist: track.artist ?? null,
    audioKey: track.audio_key,
    coverKey: track.cover_key ?? null,
    status: track.status,
    sortOrder: track.sort_order,
    unlockLevel: track.unlock_level,
    audioFormat: track.audio_format ?? null,
    difficultyStars: track.difficulty_stars ?? null,
    createdAt: track.created_at ? new Date(track.created_at) : null,
    updatedAt: track.updated_at ? new Date(track.updated_at) : null,
  });
  await connection.execute(trackStatement('upsertPlaySettings'), {
    slug: track.slug,
    bpm: track.bpm,
    practiceBpm: track.practice_bpm,
    firstBeatMs: track.first_beat_ms,
    endMs: track.end_ms,
  });
}

export interface TrackRepository {
  list(): Promise<Track[]>;
  setUnlockLevels(targets: BulkUnlockTarget[], level: number): Promise<BulkUnlockUpdate[] | undefined>;
  editDetails(track: Track, expectedUpdatedAt?: string): Promise<boolean>;
  setPublication(slug: string, request: TrackPublication, updatedAt: string): Promise<boolean>;
  saveDraft(track: Track, assets: { filename: string; data: Uint8Array }[]): Promise<void>;
}

export const trackRepository: TrackRepository = {
  list: listMysqlTracks,

  async setUnlockLevels(targets, level) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const changes: { slug: string; updatedAt: number }[] = [];
      const ordered = [...targets].sort((a, b) => a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0);
      for (const target of ordered) {
        const [rows] = await connection.execute<(RowDataPacket & { unlock_level: number; updated_at: Date | null })[]>(
          trackStatement('lockUnlockLevel'), { slug: target.slug },
        );
        const track = rows[0];
        if (!track || track.updated_at?.toISOString() !== target.expected_updated_at) {
          await connection.rollback();
          return undefined;
        }
        if (track.unlock_level !== level) {
          changes.push({ slug: target.slug, updatedAt: track.updated_at?.getTime() ?? 0 });
        }
      }
      const updatedAt = new Date(Math.max(Date.now(), ...changes.map(change => change.updatedAt + 1)));
      for (const { slug } of changes) {
        await connection.execute(trackStatement('setUnlockLevel'), { slug, unlockLevel: level, updatedAt });
      }
      await connection.commit();
      return changes.map(({ slug }) => ({ slug, unlock_level: level, updated_at: updatedAt.toISOString() }));
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  async setPublication(slug, request, updatedAt) {
    const [result] = await pool.execute<ResultSetHeader>(trackStatement('setPublication'), {
      slug, status: request.status, updatedAt: new Date(updatedAt),
      expectedUpdatedAt: request.expected_updated_at ? new Date(request.expected_updated_at) : null,
    });
    return result.affectedRows === 1;
  },

  async editDetails(track, expectedUpdatedAt) {
    const [result] = await pool.execute<ResultSetHeader>(trackStatement('editDetails'), {
      slug: track.slug, title: track.title, artist: track.artist ?? null,
      difficultyStars: track.difficulty_stars ?? null, unlockLevel: track.unlock_level, sortOrder: track.sort_order,
      updatedAt: track.updated_at ? new Date(track.updated_at) : null,
      expectedUpdatedAt: expectedUpdatedAt ? new Date(expectedUpdatedAt) : null,
      bpm: track.bpm, practiceBpm: track.practice_bpm, firstBeatMs: track.first_beat_ms, endMs: track.end_ms,
    });
    return result.affectedRows > 0;
  },

  async saveDraft(track, assets) {
    await mkdir(trackAssetsDir, { recursive: true });
    const written: string[] = [];
    try {
      for (const asset of assets) {
        const destination = resolve(trackAssetsDir, asset.filename);
        const file = await open(destination, 'wx');
        written.push(destination);
        try { await file.writeFile(asset.data); } finally { await file.close(); }
      }
      const connection = await pool.getConnection();
      try {
        await connection.beginTransaction();
        await storeMysqlTrack(connection, track);
        await connection.commit();
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }
    } catch (error) {
      await Promise.allSettled(written.map(path => rm(path, { force: true })));
      throw error;
    }
  },
};
