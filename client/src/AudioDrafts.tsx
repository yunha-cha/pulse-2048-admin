import { useEffect, useState, type FormEvent } from 'react';
import type { AudioDraft, DraftSettings } from '../../server/audioDraft';
import type { Track } from '../../server/track';
import { estimateTiming } from './estimateTiming';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch('/api/audio-drafts' + path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || '음원 초안을 처리하지 못했어요.');
  return data;
}

export function AudioDrafts({ target, onClose }: { target: Track | null; onClose: () => void }) {
  const [drafts, setDrafts] = useState<AudioDraft[]>([]);
  const [draft, setDraft] = useState<AudioDraft>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [problem, setProblem] = useState('');

  useEffect(() => {
    const abort = new AbortController();
    request<AudioDraft[]>('', { signal: abort.signal }).then(setDrafts).catch(() => {
      if (!abort.signal.aborted) setProblem('저장된 초안을 불러오지 못했어요.');
    });
    return () => abort.abort();
  }, []);

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = new FormData(event.currentTarget);
    const audio = body.get('audio');
    if (!(audio instanceof File) || audio.size === 0 || audio.size > 32 * 1024 * 1024) {
      setProblem('32 MiB 이하의 MP3 또는 WAV 파일을 선택해 주세요.');
      return;
    }
    setBusy(true);
    setMessage('음원과 박자를 분석하는 중이에요.');
    setProblem('');
    if (target) body.set('trackSlug', target.slug);
    try {
      const proposal = await estimateTiming(audio).catch(() => undefined);
      if (proposal) {
        body.set('proposedBpm', String(proposal.bpm));
        body.set('proposedFirstBeatMs', String(proposal.firstBeatMs));
      }
      const created = await request<AudioDraft>('', { method: 'POST', body });
      setDraft(created);
      setDrafts(items => [created, ...items]);
      setMessage(proposal ? '분석한 박자 후보를 확인해 주세요.' : '박자를 자동으로 찾지 못했어요. 값을 직접 입력할 수 있어요.');
    } catch (error) {
      setProblem((error as Error).message);
      setMessage('');
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const fields = new FormData(event.currentTarget);
    const title = String(fields.get('title') ?? '').trim();
    const artist = String(fields.get('artist') ?? '').trim() || undefined;
    const bpm = fields.get('bpm');
    const firstBeat = fields.get('firstBeatMs');
    const settings: DraftSettings = {
      title, artist, bpm: bpm === '' ? undefined : Number(bpm),
      firstBeatMs: firstBeat === '' ? undefined : Number(firstBeat), endMs: Number(fields.get('endMs')),
    };
    setBusy(true);
    setProblem('');
    setMessage('');
    try {
      const updated = await request<AudioDraft>('/' + draft.id, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings),
      });
      setDraft(updated);
      setDrafts(items => items.map(item => item.id === updated.id ? updated : item));
      setMessage('초안을 저장했어요.');
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const relevant = drafts.filter(item => item.trackSlug === target?.slug);
  return <section className="card audio-drafts" aria-label="음원 초안">
    <div className="audio-draft-header">
      <h2>{target ? target.title + ' 음원 교체' : '새 곡 등록'}</h2>
      <button onClick={onClose} disabled={busy}>닫기</button>
    </div>
    <div className="fields">
      <form onSubmit={upload}>
        <label>음원 파일 <input type="file" name="audio" accept=".mp3,.wav,audio/mpeg,audio/wav" required disabled={busy} /></label>
        <div className="actions"><button className="primary" disabled={busy}>음원 업로드 및 분석</button></div>
      </form>
      {relevant.length > 0 && <label className="draft-picker">저장된 초안
        <select value={draft?.id ?? ''} disabled={busy} onChange={event => {
          setDraft(relevant.find(item => item.id === event.target.value));
          setProblem('');
          setMessage('');
        }}>
          <option value="">초안 선택</option>
          {relevant.map(item => <option key={item.id} value={item.id}>{item.filename} · {new Date(item.createdAt).toLocaleString('ko-KR')}</option>)}
        </select>
      </label>}
      {draft && <form key={draft.id} className="draft-review" onSubmit={save}>
        <div className="draft-preview">
          {draft.hasCover && <img alt="음원에 포함된 커버" src={`/api/audio-drafts/${draft.id}/cover`} />}
          <div>
            <p>{draft.detectedTitle || draft.filename}{draft.detectedArtist ? ' · ' + draft.detectedArtist : ''}</p>
            <p className="hint">{(draft.durationMs / 1000).toFixed(2)}초</p>
            <audio controls preload="metadata" src={`/api/audio-drafts/${draft.id}/audio`} />
          </div>
        </div>
        {target && <p className="hint">현재 게임 설정 · {target.bpm} BPM / 첫 박자 {Number(target.first_beat_ms.toFixed(3))}ms / 종료 {Number(target.end_ms.toFixed(3))}ms</p>}
        <p className="hint">분석 후보 · {draft.proposedBpm ?? '—'} BPM / 첫 박자 {draft.proposedFirstBeatMs ?? '—'}ms{draft.taggedBpm ? ` · 파일 태그 ${draft.taggedBpm} BPM` : ''}</p>
        {target && draft.proposedBpm !== undefined && <button type="button" disabled={busy} onClick={event => {
          const form = event.currentTarget.form!;
          (form.elements.namedItem('bpm') as HTMLInputElement).value = String(draft.proposedBpm);
          (form.elements.namedItem('firstBeatMs') as HTMLInputElement).value = String(draft.proposedFirstBeatMs ?? '');
        }}>분석 후보 채우기</button>}
        <div className="field-grid">
          <label>곡명 <input name="title" defaultValue={draft.title} required maxLength={160} /></label>
          <label>아티스트 <input name="artist" defaultValue={draft.artist} maxLength={160} /></label>
          <label>BPM <input name="bpm" type="number" min="40" max="240" step="0.01" defaultValue={draft.bpm} /></label>
          <label>첫 박자 (ms) <input name="firstBeatMs" type="number" min="0" step="0.001" defaultValue={draft.firstBeatMs} /></label>
          <label>종료 지점 (ms) <input name="endMs" type="number" min="1" max={draft.durationMs} step="0.001" defaultValue={draft.endMs} required /></label>
        </div>
        <div className="actions"><button className="primary" disabled={busy}>검수값 저장</button></div>
      </form>}
      {message && <p className="draft-message" role="status">{message}</p>}
      {problem && <p className="draft-error" role="alert">{problem}</p>}
    </div>
  </section>;
}
