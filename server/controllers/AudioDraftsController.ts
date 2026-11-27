import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { parse, resolve } from 'node:path';
import { Body, Controller, FormField, Get, Path, Post, Put, Route, SuccessResponse, UploadedFile } from 'tsoa';
import type { AudioDraft, DraftSettings } from '../audioDraft';
import { draftDirectory, listDrafts, readDraft, writeDraft } from '../audioDraftRepository';
import { trackRepository } from '../trackRepository';

interface Problem { message: string }

@Route('audio-drafts')
export class AudioDraftsController extends Controller {
  @Get()
  public async list(): Promise<AudioDraft[]> {
    return listDrafts();
  }

  @Post()
  @SuccessResponse('201', 'Created')
  public async create(
    @UploadedFile() audio: Express.Multer.File,
    @FormField() trackSlug?: string,
    @FormField() proposedBpm?: number,
    @FormField() proposedFirstBeatMs?: number,
  ): Promise<AudioDraft | Problem> {
    const track = trackSlug ? (await trackRepository.list()).find(item => item.slug === trackSlug) : undefined;
    if (trackSlug && !track) {
      this.setStatus(404);
      return { message: '교체할 곡을 찾지 못했어요.' };
    }

    const { parseBuffer } = await import('music-metadata');
    const metadata = await parseBuffer(audio.buffer, undefined, { duration: true }).catch(() => undefined);
    const format = metadata?.format;
    const mime = format?.container === 'WAVE' ? 'audio/wav'
      : format?.container === 'MPEG' && format.codec?.includes('Layer 3') ? 'audio/mpeg' : undefined;
    if (!metadata || !mime || !format?.duration || !Number.isFinite(format.duration)) {
      this.setStatus(422);
      return { message: '재생할 수 있는 MP3 또는 WAV 파일을 선택해 주세요.' };
    }
    const durationMs = Math.round(format.duration * 1000);
    if (durationMs < 1) {
      this.setStatus(422);
      return { message: '음원 길이를 확인해 주세요.' };
    }
    const bpm = proposedBpm && proposedBpm >= 40 && proposedBpm <= 240 ? proposedBpm : undefined;
    const firstBeat = bpm && proposedFirstBeatMs !== undefined && proposedFirstBeatMs >= 0 && proposedFirstBeatMs < durationMs
      ? proposedFirstBeatMs : undefined;
    const { title, artist, bpm: taggedBpm, picture } = metadata.common;
    const cover = picture?.find(item => ['image/jpeg', 'image/png', 'image/webp'].includes(item.format));
    const draft: AudioDraft = {
      id: randomUUID(), trackSlug, filename: audio.originalname, mime, durationMs, hasCover: !!cover, coverMime: cover?.format,
      detectedTitle: title, detectedArtist: artist, taggedBpm, proposedBpm: bpm,
      proposedFirstBeatMs: firstBeat, title: (track?.title || title?.trim() || parse(audio.originalname).name).slice(0, 160),
      artist: !track ? artist?.slice(0, 160) : undefined, bpm: track ? undefined : bpm,
      firstBeatMs: track ? undefined : firstBeat, endMs: durationMs, createdAt: new Date().toISOString(),
    };
    const directory = draftDirectory(draft.id);
    await mkdir(directory, { recursive: true });
    await writeFile(resolve(directory, 'audio'), audio.buffer, { flag: 'wx' });
    if (cover) await writeFile(resolve(directory, 'cover'), cover.data, { flag: 'wx' });
    await writeDraft(draft);
    this.setStatus(201);
    return draft;
  }

  @Put('{id}')
  public async update(@Path() id: string, @Body() settings: DraftSettings): Promise<AudioDraft | Problem> {
    const draft = await readDraft(id);
    if (!draft) {
      this.setStatus(404);
      return { message: '초안을 찾지 못했어요.' };
    }
    const title = settings.title.trim();
    if (!title || title.length > 160 || (settings.artist?.length ?? 0) > 160 ||
        settings.endMs <= (settings.firstBeatMs ?? 0) || settings.endMs > draft.durationMs ||
        (settings.bpm !== undefined && (settings.bpm < 40 || settings.bpm > 240)) ||
        (settings.firstBeatMs !== undefined && settings.firstBeatMs < 0)) {
      this.setStatus(422);
      return { message: '곡명, BPM 또는 플레이 구간을 확인해 주세요.' };
    }
    const updated = { ...draft, ...settings, title, bpm: settings.bpm, firstBeatMs: settings.firstBeatMs, artist: settings.artist };
    await writeDraft(updated);
    return updated;
  }
}
