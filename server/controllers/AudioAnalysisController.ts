import { inspectAudio } from '../inspectAudio';
import { parse } from 'node:path';
import { Controller, FormField, Post, Route, UploadedFile } from 'tsoa';
import type { AudioAnalysis } from '../audioAnalysis';

@Route('audio-analysis')
export class AudioAnalysisController extends Controller {
  @Post()
  public async analyze(
    @UploadedFile() audio: Express.Multer.File,
    @FormField() proposedBpm?: number,
    @FormField() proposedFirstBeatMs?: number,
  ): Promise<AudioAnalysis | { message: string }> {
    const uploaded = await inspectAudio(audio.buffer);
    if (!uploaded) {
      this.setStatus(422);
      return { message: '재생할 수 있는 MP3 또는 WAV 파일을 선택해 주세요.' };
    }
    const { durationMs, title, artist, cover } = uploaded;
    const bpm = proposedBpm !== undefined && proposedBpm >= 40 && proposedBpm <= 240 ? proposedBpm : undefined;
    const firstBeat = bpm !== undefined && proposedFirstBeatMs !== undefined &&
      proposedFirstBeatMs >= 0 && proposedFirstBeatMs < durationMs ? proposedFirstBeatMs : undefined;
    return {
      title: (title?.trim() || parse(audio.originalname).name).slice(0, 160),
      artist: artist?.slice(0, 160),
      durationMs,
      coverDataUrl: cover && `data:${cover.format};base64,${Buffer.from(cover.data).toString('base64')}`,
      proposedBpm: bpm,
      proposedFirstBeatMs: firstBeat,
    };
  }
}
