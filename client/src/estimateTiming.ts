export async function estimateTiming(file: File): Promise<{ bpm: number; firstBeatMs: number } | undefined> {
  const context = new AudioContext();
  let audio: AudioBuffer;
  try {
    audio = await context.decodeAudioData(await file.arrayBuffer());
  } finally {
    await context.close();
  }

  const block = Math.round(audio.sampleRate / 100);
  const samples = audio.getChannelData(0);
  const count = Math.min(Math.floor(samples.length / block), 12000);
  if (count < 800) return undefined;

  const onsets = new Float64Array(count);
  let previous = 0;
  for (let i = 0; i < count; i++) {
    let square = 0;
    for (let j = i * block; j < (i + 1) * block; j += 4) square += samples[j] ** 2;
    const energy = Math.log1p(50 * Math.sqrt(square / Math.ceil(block / 4)));
    onsets[i] = Math.max(0, energy - previous);
    previous = energy;
  }

  let bestLag = 0;
  let bestScore = 0;
  for (let lag = 30; lag <= 110; lag++) {
    let dot = 0, left = 0, right = 0;
    for (let i = lag; i < count; i++) {
      const a = onsets[i], b = onsets[i - lag];
      dot += a * b;
      left += a * a;
      right += b * b;
    }
    const score = dot / (Math.sqrt(left * right) || 1);
    if (score > bestScore) {
      bestScore = score;
      bestLag = lag;
    }
  }
  if (bestScore < 0.12) return undefined;

  let bestPhase = 0, strongest = 0;
  const phaseWindow = Math.min(count, bestLag * 48);
  for (let phase = 0; phase < bestLag; phase++) {
    let strength = 0;
    for (let i = phase; i < phaseWindow; i += bestLag) strength += onsets[i];
    if (strength > strongest) {
      strongest = strength;
      bestPhase = phase;
    }
  }
  if (strongest === 0) return undefined;
  const threshold = strongest / Math.ceil(phaseWindow / bestLag) * 0.4;
  let firstBeat = bestPhase;
  for (let i = bestPhase; i < phaseWindow; i += bestLag) {
    if (onsets[i] >= threshold) {
      firstBeat = i;
      break;
    }
  }
  return {
    bpm: Number((60 * audio.sampleRate / (block * bestLag)).toFixed(2)),
    firstBeatMs: Math.round(1000 * block * firstBeat / audio.sampleRate),
  };
}
