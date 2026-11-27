export interface AudioDraft {
  id: string;
  trackSlug?: string;
  filename: string;
  mime: 'audio/mpeg' | 'audio/wav';
  durationMs: number;
  hasCover: boolean;
  coverMime?: string;
  detectedTitle?: string;
  detectedArtist?: string;
  taggedBpm?: number;
  proposedBpm?: number;
  proposedFirstBeatMs?: number;
  title: string;
  artist?: string;
  bpm?: number;
  firstBeatMs?: number;
  endMs: number;
  createdAt: string;
}

export interface DraftSettings {
  title: string;
  artist?: string;
  bpm?: number;
  firstBeatMs?: number;
  endMs: number;
}
