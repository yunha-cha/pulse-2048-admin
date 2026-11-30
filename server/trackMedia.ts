import type { Track } from './track';

export function trackAudioUrl(track: Track): string | undefined {
  if (/^\/api\/track-assets\/[a-z0-9-]+\.(?:mp3|wav)$/i.test(track.audio_key)) return track.audio_key;
  if (track.audio_key.startsWith('embedded:') && track.audio_format && /^[a-z0-9-]+$/.test(track.slug)) {
    return `/api/track-assets/embedded/${track.slug}.${track.audio_format}`;
  }
  return undefined;
}
