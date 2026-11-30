CREATE TABLE IF NOT EXISTS tracks (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(80) NOT NULL UNIQUE,
  client_key VARCHAR(64) NOT NULL UNIQUE,
  title VARCHAR(160) NOT NULL,
  artist VARCHAR(160) NULL,
  audio_key VARCHAR(512) NOT NULL,
  cover_key VARCHAR(512) NULL,
  audio_format ENUM('mp3','wav') NULL,
  difficulty_stars TINYINT UNSIGNED NULL CHECK (difficulty_stars BETWEEN 1 AND 10),
  created_at DATETIME(3) NULL,
  updated_at DATETIME(3) NULL,
  preview_start_ms INT UNSIGNED NULL,
  preview_end_ms INT UNSIGNED NULL,
  status ENUM('draft','published','hidden') NOT NULL DEFAULT 'draft',
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  unlock_level TINYINT UNSIGNED NOT NULL DEFAULT 1,
  INDEX tracks_sort (sort_order, slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS track_play_settings (
  track_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  bpm DECIMAL(9,4) NOT NULL,
  practice_bpm DECIMAL(9,4) NOT NULL,
  first_beat_ms DECIMAL(12,3) NOT NULL,
  end_ms DECIMAL(12,3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
