export interface Track {
  slug: string;
  client_key: string;
  title: string;
  audio_key: string;
  sort_order: number;
  unlock_level: number;
  bpm: number;
  practice_bpm: number;
  first_beat_ms: number;
  end_ms: number;
  status: 'draft' | 'published' | 'hidden';
}
