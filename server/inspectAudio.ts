export async function inspectAudio(buffer: Buffer) {
  const { parseBuffer } = await import('music-metadata');
  const metadata = await parseBuffer(buffer, undefined, { duration: true }).catch(() => undefined);
  const format = metadata?.format;
  const extension: 'mp3' | 'wav' | undefined = format?.container === 'WAVE' ? 'wav'
    : format?.container === 'MPEG' && format.codec?.includes('Layer 3') ? 'mp3' : undefined;
  const durationMs = Math.round((format?.duration ?? 0) * 1000);
  if (!metadata || !extension || !Number.isFinite(durationMs) || durationMs < 1) return undefined;
  const { title, artist, picture } = metadata.common;
  const cover = picture?.find(item => ['image/jpeg', 'image/png', 'image/webp'].includes(item.format));
  return { extension, durationMs, title, artist, cover };
}

