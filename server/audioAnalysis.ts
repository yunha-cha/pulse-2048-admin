export interface AudioAnalysis {
  title: string;
  artist?: string;
  durationMs: number;
  coverDataUrl?: string;
  proposedBpm?: number;
  proposedFirstBeatMs?: number;
}
