import { randomUUID } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import catalog from '../data/tracks.json';
import { Body, Controller, FormField, Get, Patch, Path, Post, Route, SuccessResponse, Tags, UploadedFile } from 'tsoa';
import { inspectAudio } from '../inspectAudio';
import type { BulkUnlockRequest, BulkUnlockUpdate, Track, TrackEdit, TrackPublication } from '../track';
import { trackAudioUrl } from '../trackMedia';
import { trackAssetsDir, trackRepository } from '../repositories/trackRepository';

@Route('tracks')
@Tags('Tracks')
export class TracksController extends Controller {
  @Get()
  public async list(): Promise<Track[]> {
    return trackRepository.list();
  }

  @Patch('bulk/unlock-level')
  public async bulkUnlock(@Body() request: BulkUnlockRequest): Promise<{ updates: BulkUnlockUpdate[] } | { message: string }> {
    const { tracks, unlock_level: level } = request;
    const slugs = tracks.map(track => track.slug);
    if (!Number.isInteger(level) || level < 1 || level > 99 || slugs.length < 1 || slugs.length > 100
      || slugs.some(slug => !/^[a-z0-9-]{1,80}$/.test(slug)) || new Set(slugs).size !== slugs.length) {
      this.setStatus(422);
      return { message: '중복 없이 1~100곡을 선택하고 해금 레벨을 1~99로 입력해 주세요.' };
    }
    const updates = await trackRepository.setUnlockLevels(tracks, level);
    if (!updates) {
      this.setStatus(409);
      return { message: '선택한 곡 중 변경되거나 사라진 곡이 있어요. 목록을 새로고침한 뒤 다시 확인해 주세요.' };
    }
    return { updates };
  }

  @Patch('{slug}/publication')
  public async publication(@Path() slug: string, @Body() request: TrackPublication): Promise<Track | { message: string }> {
    const existing = (await trackRepository.list()).find(track => track.slug === slug);
    if (!existing) {
      this.setStatus(404);
      return { message: '곡을 찾지 못했어요.' };
    }
    if (existing.updated_at !== request.expected_updated_at) {
      this.setStatus(409);
      return { message: '곡 정보가 변경됐어요. 화면을 새로고침한 뒤 다시 시도해 주세요.' };
    }
    if (existing.status === request.status) return existing;
    if (request.status === 'hidden' && existing.status !== 'published') {
      this.setStatus(422);
      return { message: '공개된 곡만 비공개로 전환할 수 있어요.' };
    }
    if (request.status === 'published') {
      const source = trackAudioUrl(existing);
      const file = source && await stat(join(trackAssetsDir, source.slice('/api/track-assets/'.length))).catch(() => undefined);
      if (!file || !file.isFile() || file.size === 0 || ![existing.bpm, existing.first_beat_ms, existing.end_ms].every(Number.isFinite)
        || existing.bpm <= 0 || existing.first_beat_ms < 0 || existing.end_ms <= existing.first_beat_ms) {
        this.setStatus(422);
        return { message: '공개 전에 음원 파일과 플레이 설정을 확인해 주세요.' };
      }
    }
    const updatedAt = new Date(Math.max(Date.now(), existing.updated_at ? Date.parse(existing.updated_at) + 1 : 0)).toISOString();
    if (!(await trackRepository.setPublication(slug, request, updatedAt))) {
      this.setStatus(409);
      return { message: '곡 정보가 변경됐어요. 화면을 새로고침한 뒤 다시 시도해 주세요.' };
    }
    return { ...existing, status: request.status, updated_at: updatedAt };
  }

  @Patch('{slug}')
  public async edit(@Path() slug: string, @Body() settings: TrackEdit): Promise<Track | { message: string }> {
    const existing = (await trackRepository.list()).find(track => track.slug === slug);
    if (!existing) {
      this.setStatus(404);
      return { message: '곡을 찾지 못했어요.' };
    }
    if (existing.updated_at !== settings.expected_updated_at) {
      this.setStatus(409);
      return { message: '다른 변경사항이 있어요. 화면을 새로고침한 뒤 다시 수정해 주세요.' };
    }

    const { title, artist, bpm, first_beat_ms, end_ms, difficulty_stars, unlock_level, sort_order } = settings;
    const invalid = !title.trim() || title.trim().length > 160 || artist.trim().length > 160
      || ![bpm, first_beat_ms, end_ms].every(Number.isFinite) || bpm < 40 || bpm > 240
      || first_beat_ms < 0 || end_ms <= first_beat_ms || end_ms >= 1_000_000_000
      || (difficulty_stars !== undefined && (!Number.isInteger(difficulty_stars) || difficulty_stars < 1 || difficulty_stars > 10))
      || !Number.isInteger(unlock_level) || unlock_level < 1 || unlock_level > 99
      || !Number.isInteger(sort_order) || sort_order < 0 || sort_order > 4294967295;
    if (invalid) {
      this.setStatus(422);
      return { message: '곡명, BPM, 플레이 구간 또는 해금 설정을 확인해 주세요.' };
    }

    if (end_ms > existing.end_ms) {
      const uploaded = /^\/api\/track-assets\/([0-9a-f-]{36}\.(?:mp3|wav))$/.exec(existing.audio_key);
      const limit = uploaded
        ? (await inspectAudio(await readFile(join(trackAssetsDir, uploaded[1]))))?.durationMs
        : catalog.find(track => track.slug === slug)?.end_ms;
      if (limit === undefined || end_ms > limit) {
        this.setStatus(422);
        return { message: '곡 종료 지점이 확인된 음원 구간을 넘어설 수 없어요.' };
      }
    }

    const track: Track = {
      ...existing,
      title: title.trim(), artist: artist.trim() || undefined, bpm, first_beat_ms, end_ms,
      difficulty_stars, unlock_level, sort_order,
      practice_bpm: bpm === existing.bpm ? existing.practice_bpm : Number((bpm * 0.8).toFixed(2)),
      updated_at: new Date().toISOString(),
    };
    if (!(await trackRepository.editDetails(track, existing.updated_at))) {
      this.setStatus(409);
      return { message: '다른 변경사항이 있어요. 화면을 새로고침한 뒤 다시 수정해 주세요.' };
    }
    return track;
  }

  @Post('drafts')
  @SuccessResponse('201', 'Created')
  public async saveDraft(
    @UploadedFile() audio: Express.Multer.File,
    @FormField() title: string,
    @FormField() bpm: number,
    @FormField() firstBeatMs: number,
    @FormField() endMs: number,
    @FormField() artist?: string,
    @FormField() trackSlug?: string,
    @FormField() difficultyStars?: number,
  ): Promise<Track | { message: string }> {
    const tracks = await trackRepository.list();
    const existing = tracks.find(track => track.slug === trackSlug);
    if (trackSlug && !existing) {
      this.setStatus(404);
      return { message: '음원을 교체할 곡을 찾지 못했어요.' };
    }

    const uploaded = await inspectAudio(audio.buffer);
    if (!uploaded || !title.trim() || title.trim().length > 160 || (artist?.trim().length ?? 0) > 160 ||
      ![bpm, firstBeatMs, endMs].every(Number.isFinite) || bpm < 40 || bpm > 240 ||
      (difficultyStars !== undefined && (!Number.isInteger(difficultyStars) || difficultyStars < 1 || difficultyStars > 10)) ||
      firstBeatMs < 0 || endMs <= firstBeatMs || endMs > uploaded.durationMs) {
      this.setStatus(422);
      return { message: '음원, 곡명, BPM 또는 플레이 구간을 확인해 주세요.' };
    }

    const id = randomUUID();
    const audioName = id + '.' + uploaded.extension;
    const assets: { filename: string; data: Uint8Array }[] = [{ filename: audioName, data: audio.buffer }];
    let coverKey = existing?.cover_key;
    if (uploaded.cover) {
      const extension = uploaded.cover.format === 'image/jpeg' ? 'jpg' : uploaded.cover.format.split('/')[1];
      const coverName = id + '.' + extension;
      assets.push({ filename: coverName, data: uploaded.cover.data });
      coverKey = '/api/track-assets/' + coverName;
    }
    const slug = existing?.slug ?? 'track-' + id;
    const now = new Date().toISOString();
    const draft: Track = {
      slug, client_key: existing?.client_key ?? slug, title: title.trim(), artist: artist?.trim() || undefined,
      audio_format: uploaded.extension, difficulty_stars: difficultyStars ?? existing?.difficulty_stars,
      created_at: existing ? existing.created_at : now, updated_at: now,
      audio_key: '/api/track-assets/' + audioName, cover_key: coverKey,
      sort_order: existing?.sort_order ?? Math.max(-1, ...tracks.map(track => track.sort_order)) + 1,
      unlock_level: existing?.unlock_level ?? 1,
      bpm, practice_bpm: Number((bpm * 0.8).toFixed(2)), first_beat_ms: firstBeatMs,
      end_ms: endMs, status: 'draft',
    };
    await trackRepository.saveDraft(draft, assets);
    this.setStatus(201);
    return draft;
  }
}
