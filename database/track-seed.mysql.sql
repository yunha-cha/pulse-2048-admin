-- PULSE:2048 initial track catalog for MySQL 8.
-- Requires the tracks and track_play_settings tables from the approved ERD.
-- Existing rows stay intact. Audio keys point to the original HTML and do not upload audio.
-- Import as draft until playable assets are connected.
START TRANSACTION;

-- Neon Blade Rush
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x6e656f6e2d626c6164652d72757368 USING utf8mb4), CONVERT(0x6e656f6e USING utf8mb4), CONVERT(0x4e656f6e20426c6164652052757368 USING utf8mb4), CONVERT(0x656d6265646465643a6e656f6e USING utf8mb4), 'draft', 0, 1, 'wav', 4
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x6e656f6e2d626c6164652d72757368 USING utf8mb4) AND client_key = CONVERT(0x6e656f6e USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 104.4230, 83.5384, 175.923, 143960.000
FROM tracks t WHERE t.slug = CONVERT(0x6e656f6e2d626c6164652d72757368 USING utf8mb4) AND t.client_key = CONVERT(0x6e656f6e USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- ミラーボール TIME
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x6d6972726f7262616c6c2d74696d65 USING utf8mb4), CONVERT(0x6d6972726f72 USING utf8mb4), CONVERT(0xe3839fe383a9e383bce3839ce383bce383ab2054494d45 USING utf8mb4), CONVERT(0x656d6265646465643a6d6972726f72 USING utf8mb4), 'draft', 1, 1, 'mp3', 3
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x6d6972726f7262616c6c2d74696d65 USING utf8mb4) AND client_key = CONVERT(0x6d6972726f72 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 100.0000, 80.0000, 195.000, 190995.000
FROM tracks t WHERE t.slug = CONVERT(0x6d6972726f7262616c6c2d74696d65 USING utf8mb4) AND t.client_key = CONVERT(0x6d6972726f72 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- ぐるぐる TIME
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x67757275677572752d74696d65 USING utf8mb4), CONVERT(0x6775727567757275 USING utf8mb4), CONVERT(0xe38190e3828be38190e3828b2054494d45 USING utf8mb4), CONVERT(0x656d6265646465643a6775727567757275 USING utf8mb4), 'draft', 2, 1, 'mp3', 2
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x67757275677572752d74696d65 USING utf8mb4) AND client_key = CONVERT(0x6775727567757275 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 100.0000, 80.0000, 406.000, 59806.000
FROM tracks t WHERE t.slug = CONVERT(0x67757275677572752d74696d65 USING utf8mb4) AND t.client_key = CONVERT(0x6775727567757275 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- 딥러닝은 멀다
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x646565702d6c6561726e696e672d69732d666172 USING utf8mb4), CONVERT(0x64656570 USING utf8mb4), CONVERT(0xeb94a5eb9faceb8b9dec9d8020eba980eb8ba4 USING utf8mb4), CONVERT(0x656d6265646465643a64656570 USING utf8mb4), 'draft', 3, 1, 'mp3', 4
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x646565702d6c6561726e696e672d69732d666172 USING utf8mb4) AND client_key = CONVERT(0x64656570 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 124.0000, 99.2000, 0.000, 205150.000
FROM tracks t WHERE t.slug = CONVERT(0x646565702d6c6561726e696e672d69732d666172 USING utf8mb4) AND t.client_key = CONVERT(0x64656570 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- PULSE: ARIA
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x70756c73652d61726961 USING utf8mb4), CONVERT(0x61726961 USING utf8mb4), CONVERT(0x50554c53453a2041524941 USING utf8mb4), CONVERT(0x656d6265646465643a61726961 USING utf8mb4), 'draft', 4, 1, 'mp3', 4
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x70756c73652d61726961 USING utf8mb4) AND client_key = CONVERT(0x61726961 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 132.0000, 105.6000, 190.000, 218700.000
FROM tracks t WHERE t.slug = CONVERT(0x70756c73652d61726961 USING utf8mb4) AND t.client_key = CONVERT(0x61726961 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Ex Cinere Redit Umbra
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x65782d63696e6572652d72656469742d756d627261 USING utf8mb4), CONVERT(0x6578 USING utf8mb4), CONVERT(0x45782043696e65726520526564697420556d627261 USING utf8mb4), CONVERT(0x656d6265646465643a6578 USING utf8mb4), 'draft', 5, 2, 'mp3', 5
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x65782d63696e6572652d72656469742d756d627261 USING utf8mb4) AND client_key = CONVERT(0x6578 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 125.0000, 100.0000, 110.000, 169800.000
FROM tracks t WHERE t.slug = CONVERT(0x65782d63696e6572652d72656469742d756d627261 USING utf8mb4) AND t.client_key = CONVERT(0x6578 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Look at My Wrist
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x6c6f6f6b2d61742d6d792d7772697374 USING utf8mb4), CONVERT(0x7772697374 USING utf8mb4), CONVERT(0x4c6f6f6b206174204d79205772697374 USING utf8mb4), CONVERT(0x656d6265646465643a7772697374 USING utf8mb4), 'draft', 6, 2, 'mp3', 5
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x6c6f6f6b2d61742d6d792d7772697374 USING utf8mb4) AND client_key = CONVERT(0x7772697374 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 110.0000, 88.0000, 26.000, 148070.000
FROM tracks t WHERE t.slug = CONVERT(0x6c6f6f6b2d61742d6d792d7772697374 USING utf8mb4) AND t.client_key = CONVERT(0x7772697374 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Half-Time Wobble
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x68616c662d74696d652d776f62626c65 USING utf8mb4), CONVERT(0x6368616f73 USING utf8mb4), CONVERT(0x48616c662d54696d6520576f62626c65 USING utf8mb4), CONVERT(0x656d6265646465643a6368616f73 USING utf8mb4), 'draft', 7, 4, 'mp3', 6
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x68616c662d74696d652d776f62626c65 USING utf8mb4) AND client_key = CONVERT(0x6368616f73 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 66.6820, 53.3456, 936.000, 208000.000
FROM tracks t WHERE t.slug = CONVERT(0x68616c662d74696d652d776f62626c65 USING utf8mb4) AND t.client_key = CONVERT(0x6368616f73 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Bronx Blitz
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x62726f6e782d626c69747a USING utf8mb4), CONVERT(0x62726f6e78 USING utf8mb4), CONVERT(0x42726f6e7820426c69747a USING utf8mb4), CONVERT(0x656d6265646465643a62726f6e78 USING utf8mb4), 'draft', 8, 4, 'mp3', 6
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x62726f6e782d626c69747a USING utf8mb4) AND client_key = CONVERT(0x62726f6e78 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 125.0000, 100.0000, 419.000, 197150.000
FROM tracks t WHERE t.slug = CONVERT(0x62726f6e782d626c69747a USING utf8mb4) AND t.client_key = CONVERT(0x62726f6e78 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- System Override
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x73797374656d2d6f76657272696465 USING utf8mb4), CONVERT(0x6f76657272696465 USING utf8mb4), CONVERT(0x53797374656d204f76657272696465 USING utf8mb4), CONVERT(0x656d6265646465643a6f76657272696465 USING utf8mb4), 'draft', 9, 4, 'mp3', 6
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x73797374656d2d6f76657272696465 USING utf8mb4) AND client_key = CONVERT(0x6f76657272696465 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 94.0000, 75.2000, 206.000, 227150.000
FROM tracks t WHERE t.slug = CONVERT(0x73797374656d2d6f76657272696465 USING utf8mb4) AND t.client_key = CONVERT(0x6f76657272696465 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Wandering Minstrel Waltz
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x77616e646572696e672d6d696e737472656c2d77616c747a USING utf8mb4), CONVERT(0x77616c747a USING utf8mb4), CONVERT(0x57616e646572696e67204d696e737472656c2057616c747a USING utf8mb4), CONVERT(0x656d6265646465643a77616c747a USING utf8mb4), 'draft', 10, 4, 'mp3', 6
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x77616e646572696e672d6d696e737472656c2d77616c747a USING utf8mb4) AND client_key = CONVERT(0x77616c747a USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 183.1000, 146.4800, 230.000, 201540.000
FROM tracks t WHERE t.slug = CONVERT(0x77616e646572696e672d6d696e737472656c2d77616c747a USING utf8mb4) AND t.client_key = CONVERT(0x77616c747a USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Hum Me Home
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x68756d2d6d652d686f6d65 USING utf8mb4), CONVERT(0x68756d USING utf8mb4), CONVERT(0x48756d204d6520486f6d65 USING utf8mb4), CONVERT(0x656d6265646465643a68756d USING utf8mb4), 'draft', 11, 6, 'mp3', 7
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x68756d2d6d652d686f6d65 USING utf8mb4) AND client_key = CONVERT(0x68756d USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 152.0000, 121.6000, 269.000, 267310.000
FROM tracks t WHERE t.slug = CONVERT(0x68756d2d6d652d686f6d65 USING utf8mb4) AND t.client_key = CONVERT(0x68756d USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Dance in the Fire
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x64616e63652d696e2d7468652d66697265 USING utf8mb4), CONVERT(0x64616e6365 USING utf8mb4), CONVERT(0x44616e636520696e207468652046697265 USING utf8mb4), CONVERT(0x656d6265646465643a64616e6365 USING utf8mb4), 'draft', 12, 6, 'mp3', 7
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x64616e63652d696e2d7468652d66697265 USING utf8mb4) AND client_key = CONVERT(0x64616e6365 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 140.0000, 112.0000, 0.000, 246760.000
FROM tracks t WHERE t.slug = CONVERT(0x64616e63652d696e2d7468652d66697265 USING utf8mb4) AND t.client_key = CONVERT(0x64616e6365 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Tension Up!
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x74656e73696f6e2d7570 USING utf8mb4), CONVERT(0x74656e73696f6e USING utf8mb4), CONVERT(0x54656e73696f6e20557021 USING utf8mb4), CONVERT(0x656d6265646465643a74656e73696f6e USING utf8mb4), 'draft', 13, 6, 'mp3', 7
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x74656e73696f6e2d7570 USING utf8mb4) AND client_key = CONVERT(0x74656e73696f6e USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 128.0000, 102.4000, 0.000, 201520.000
FROM tracks t WHERE t.slug = CONVERT(0x74656e73696f6e2d7570 USING utf8mb4) AND t.client_key = CONVERT(0x74656e73696f6e USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Courtly Crescendo
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x636f7572746c792d6372657363656e646f USING utf8mb4), CONVERT(0x636f7572746c79 USING utf8mb4), CONVERT(0x436f7572746c79204372657363656e646f USING utf8mb4), CONVERT(0x656d6265646465643a636f7572746c79 USING utf8mb4), 'draft', 14, 9, 'mp3', 8
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x636f7572746c792d6372657363656e646f USING utf8mb4) AND client_key = CONVERT(0x636f7572746c79 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 168.0000, 134.4000, 400.000, 191920.000
FROM tracks t WHERE t.slug = CONVERT(0x636f7572746c792d6372657363656e646f USING utf8mb4) AND t.client_key = CONVERT(0x636f7572746c79 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Arcade Sparkle
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x6172636164652d737061726b6c65 USING utf8mb4), CONVERT(0x617263616465 USING utf8mb4), CONVERT(0x41726361646520537061726b6c65 USING utf8mb4), CONVERT(0x656d6265646465643a617263616465 USING utf8mb4), 'draft', 15, 9, 'mp3', 8
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x6172636164652d737061726b6c65 USING utf8mb4) AND client_key = CONVERT(0x617263616465 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 166.6667, 133.3333, 190.000, 160500.000
FROM tracks t WHERE t.slug = CONVERT(0x6172636164652d737061726b6c65 USING utf8mb4) AND t.client_key = CONVERT(0x617263616465 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- Astra
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x6173747261 USING utf8mb4), CONVERT(0x6173747261 USING utf8mb4), CONVERT(0x4173747261 USING utf8mb4), CONVERT(0x656d6265646465643a6173747261 USING utf8mb4), 'draft', 16, 12, 'mp3', 9
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x6173747261 USING utf8mb4) AND client_key = CONVERT(0x6173747261 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 142.0000, 113.6000, 112.000, 279900.000
FROM tracks t WHERE t.slug = CONVERT(0x6173747261 USING utf8mb4) AND t.client_key = CONVERT(0x6173747261 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

-- 暗闇のダークネス
INSERT INTO tracks (slug, client_key, title, audio_key, status, sort_order, unlock_level, audio_format, difficulty_stars)
SELECT CONVERT(0x6b75726179616d692d6e6f2d6461726b6e657373 USING utf8mb4), CONVERT(0x6461726b6e657373 USING utf8mb4), CONVERT(0xe69a97e99787e381aee38380e383bce382afe3838de382b9 USING utf8mb4), CONVERT(0x656d6265646465643a6461726b6e657373 USING utf8mb4), 'draft', 17, 16, 'mp3', 10
WHERE NOT EXISTS (SELECT 1 FROM tracks WHERE slug = CONVERT(0x6b75726179616d692d6e6f2d6461726b6e657373 USING utf8mb4) AND client_key = CONVERT(0x6461726b6e657373 USING utf8mb4));
INSERT INTO track_play_settings (track_id, bpm, practice_bpm, first_beat_ms, end_ms)
SELECT t.id, 170.0000, 136.0000, 0.000, 216700.000
FROM tracks t WHERE t.slug = CONVERT(0x6b75726179616d692d6e6f2d6461726b6e657373 USING utf8mb4) AND t.client_key = CONVERT(0x6461726b6e657373 USING utf8mb4)
AND NOT EXISTS (SELECT 1 FROM track_play_settings p WHERE p.track_id = t.id);

COMMIT;
