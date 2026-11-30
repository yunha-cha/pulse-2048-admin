import { useEffect, useState, type FormEvent } from 'react';
import type { AudioAnalysis } from '../../server/audioAnalysis';
import type { Track } from '../../server/track';
import { estimateTiming } from './estimateTiming';

function practiceBpm(bpm: number | undefined): string {
  return bpm === undefined || !Number.isFinite(bpm) ? '' : (bpm * 0.8).toFixed(2);
}

function updatePracticeBpm(form: HTMLFormElement): void {
  const basic = form.elements.namedItem('bpm') as HTMLInputElement;
  const practice = form.elements.namedItem('practiceBpm') as HTMLInputElement;
  practice.value = practiceBpm(basic.valueAsNumber);
}

export function AudioUpload({ target, onClose, onSaved, onBusyChange }: { target: Track | null; onClose: () => void; onSaved: (track: Track) => void; onBusyChange?: (busy: boolean) => void }) {
  const [analysis, setAnalysis] = useState<{ file: File; result: AudioAnalysis }>();
  const [audioUrl, setAudioUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [problem, setProblem] = useState('');

  useEffect(() => {
    if (!analysis) return;
    const url = URL.createObjectURL(analysis.file);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [analysis]);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    const audio = body.get('audio');
    if (!(audio instanceof File) || audio.size === 0 || audio.size > 32 * 1024 * 1024) {
      setProblem('32 MiB 이하의 MP3 또는 WAV 파일을 선택해 주세요.');
      return;
    }
    setBusy(true);
    onBusyChange?.(true);
    setMessage('음원과 박자를 분석하는 중이에요.');
    setProblem('');
    try {
      const proposal = await estimateTiming(audio).catch(() => undefined);
      if (proposal) {
        body.set('proposedBpm', String(proposal.bpm));
        body.set('proposedFirstBeatMs', String(proposal.firstBeatMs));
      }
      const response = await fetch('/api/audio-analysis', { method: 'POST', body, cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || '음원을 분석하지 못했어요.');
      setAnalysis({ file: audio, result });
      setMessage(result.proposedBpm !== undefined ? '분석한 박자 후보를 확인해 주세요.' : '박자를 자동으로 찾지 못했어요. 값을 직접 입력할 수 있어요.');
    } catch (error) {
      setProblem((error as Error).message);
      setMessage('');
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!analysis || busy) return;
    const body = new FormData(event.currentTarget);
    body.delete('practiceBpm');
    if (!body.get('artist')) body.delete('artist');
    if (!body.get('difficultyStars')) body.delete('difficultyStars');
    body.set('audio', analysis.file);
    if (target) body.set('trackSlug', target.slug);
    setBusy(true);
    onBusyChange?.(true);
    setMessage('곡 목록에 초안으로 저장하는 중이에요.');
    setProblem('');
    try {
      const response = await fetch('/api/tracks/drafts', { method: 'POST', body });
      const saved = await response.json();
      if (!response.ok) throw new Error(saved.message || '곡을 저장하지 못했어요.');
      onSaved(saved as Track);
    } catch (error) {
      setProblem((error as Error).message);
      setMessage('');
    } finally {
      setBusy(false);
      onBusyChange?.(false);
    }
  }

  const result = analysis?.result;
  const suggestedBpm = result?.proposedBpm ?? target?.bpm;
  return <section className="card audio-upload" aria-label="음원 업로드">
    <div className="audio-upload-header">
      <h2>{target ? target.title + ' 음원 교체' : '새 곡 등록'}</h2>
      <button onClick={onClose} disabled={busy}>닫기</button>
    </div>
    <div className="fields">
      <form onSubmit={upload}>
        <label>음원 파일 <input type="file" name="audio" accept=".mp3,.wav,audio/mpeg,audio/wav" required disabled={busy} /></label>
        <div className="actions"><button className="primary" disabled={busy}>음원 업로드 및 분석</button></div>
      </form>
      {result && audioUrl && <form key={audioUrl} className="audio-review" onSubmit={save}>
        <div className="audio-preview">
          {result.coverDataUrl && <img alt="음원에 포함된 커버" src={result.coverDataUrl} />}
          <div>
            <p>{result.title}{result.artist ? ' · ' + result.artist : ''}</p>
            <p className="hint">{(result.durationMs / 1000).toFixed(2)}초</p>
            <audio controls preload="metadata" src={audioUrl} />
          </div>
        </div>
        <div className="field-grid">
          <label>곡명 <input name="title" defaultValue={target?.title ?? result.title} required maxLength={160} /></label>
          <label>아티스트 <input name="artist" defaultValue={target?.artist ?? result.artist} maxLength={160} /></label>
          <label>기본 BPM <input name="bpm" type="number" min="40" max="240" step="0.01" required
            defaultValue={suggestedBpm} onInput={event => updatePracticeBpm(event.currentTarget.form!)} /></label>
          <label htmlFor="practice-bpm">
            <span className="draft-field-heading">
              <span id="practice-bpm-label">연습 BPM</span>
              <small id="practice-bpm-note">기본 BPM의 80%로 자동 계산</small>
            </span>
            <input id="practice-bpm" name="practiceBpm" type="text" readOnly
              defaultValue={practiceBpm(suggestedBpm)} aria-labelledby="practice-bpm-label" aria-describedby="practice-bpm-note" />
          </label>
          <label>곡 난이도 (1–10) <input name="difficultyStars" type="number" min="1" max="10" step="1" defaultValue={target?.difficulty_stars} /></label>
          <label>첫 박자 (ms) <input name="firstBeatMs" type="number" min="0" step="0.001" required defaultValue={result.proposedFirstBeatMs} /></label>
          <label>종료 지점 (ms) <input name="endMs" type="number" min="1" max={result.durationMs} step="0.001" defaultValue={result.durationMs} required /></label>
        </div>
        <div className="actions"><button className="primary" disabled={busy}>검수값 저장</button></div>
      </form>}
      {message && <p className="audio-message" role="status">{message}</p>}
      {problem && <p className="audio-error" role="alert">{problem}</p>}
    </div>
  </section>;
}
