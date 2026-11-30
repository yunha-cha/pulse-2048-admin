export interface Track {
  slug: string;
  client_key: string;
  title: string;
  audio_key: string;
  artist?: string;
  cover_key?: string;
  audio_format?: 'mp3' | 'wav';
  difficulty_stars?: number;
  created_at?: string;
  updated_at?: string;
  sort_order: number;
  unlock_level: number;
  bpm: number;
  practice_bpm: number;
  first_beat_ms: number;
  end_ms: number;
  status: 'draft' | 'published' | 'hidden';
}
export interface TrackEdit {
  title: string;
  artist: string;
  bpm: number;
  first_beat_ms: number;
  end_ms: number;
  difficulty_stars?: number;
  unlock_level: number;
  sort_order: number;
  expected_updated_at?: string;
}

export interface BulkUnlockTarget {
  slug: string;
  expected_updated_at?: string;
}

export interface BulkUnlockRequest {
  tracks: BulkUnlockTarget[];
  unlock_level: number;
}

export interface BulkUnlockUpdate {
  slug: string;
  unlock_level: number;
  updated_at: string;
}

export interface TrackPublication {
  status: 'published' | 'hidden';
  expected_updated_at?: string;
}
