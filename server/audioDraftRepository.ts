import { randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { AudioDraft } from './audioDraft';

export const audioDraftRoot = resolve(process.env.PULSE_AUDIO_DRAFTS_DIR ?? '.data/audio-drafts');

export function draftDirectory(id: string): string {
  return resolve(audioDraftRoot, id);
}

export async function readDraft(id: string): Promise<AudioDraft | undefined> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return undefined;
  try {
    return JSON.parse(await readFile(resolve(draftDirectory(id), 'draft.json'), 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}

export async function listDrafts(): Promise<AudioDraft[]> {
  await mkdir(audioDraftRoot, { recursive: true });
  const entries = await readdir(audioDraftRoot, { withFileTypes: true });
  const drafts = await Promise.all(entries.filter(entry => entry.isDirectory()).map(entry => readDraft(entry.name)));
  return drafts.filter(draft => draft !== undefined).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function writeDraft(draft: AudioDraft): Promise<void> {
  const directory = draftDirectory(draft.id);
  const pending = resolve(directory, randomUUID() + '.tmp');
  await writeFile(pending, JSON.stringify(draft), { flag: 'wx' });
  try {
    await rename(pending, resolve(directory, 'draft.json'));
  } finally {
    await rm(pending, { force: true });
  }
}
