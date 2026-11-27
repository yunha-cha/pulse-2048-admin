import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Track } from '../../server/track';
import { AudioDrafts } from './AudioDrafts';
import './styles.css';

const labels = { draft: '초안', published: '공개', hidden: '비공개' };
const tabs = ['기본 정보', '플레이 설정', '공개·해금'] as const;
type Tab = (typeof tabs)[number];

function App() {
  const [draftTarget, setDraftTarget] = useState<Track | null | undefined>(undefined);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [active, setActive] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [tab, setTab] = useState<Tab>('기본 정보');
  const [attempt, retry] = useState(0);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    const abort = new AbortController();
    setLoadState('loading');
    fetch('/api/tracks', { signal: abort.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Could not load tracks');
        const catalog: Track[] = await response.json();
        setTracks(catalog);
        setActive((catalog.find(track => track.client_key === 'guruguru') ?? catalog[0])?.slug ?? '');
        setLoadState('ready');
      })
      .catch(() => {
        if (!abort.signal.aborted) setLoadState('error');
      });
    return () => abort.abort();
  }, [attempt]);

  const search = query.trim().toLowerCase();
  const filtered = tracks.filter(track => (!status || track.status === status) &&
    [track.title, track.slug, track.client_key].some(value => value.toLowerCase().includes(search)));
  const selected = tracks.find(track => track.slug === active);

  return <>
    <header className="masthead"><div className="header-inner">
      <b className="wordmark">PULSE:<strong>2048</strong></b><span className="product-label">게임 운영툴 DEMO</span>
    </div></header>
    <main>
      <div className="page-head"><div><h1>곡 관리</h1></div><button className="primary" onClick={() => setDraftTarget(null)}>새 곡 등록</button></div>
      {draftTarget !== undefined && <AudioDrafts key={draftTarget?.slug ?? "new"} target={draftTarget} onClose={() => setDraftTarget(undefined)} />}
      <div className="layout">
        <section className="card" aria-label="곡 목록">
          <div className="list-title"><h2>곡 목록</h2><small aria-live="polite">{loadState === 'ready' && `${filtered.length}곡`}</small></div>
          <div className="bar">
            <input aria-label="곡 검색" type="search" placeholder="곡명 또는 곡 ID 검색" value={query} onChange={event => setQuery(event.target.value)} />
            <select aria-label="공개 상태" value={status} onChange={event => setStatus(event.target.value)}>
              <option value="">모든 상태</option>
              {Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          {loadState === 'loading' && <p className="empty" role="status">곡 목록을 불러오는 중이에요.</p>}
          {loadState === 'error' && <div className="empty" role="alert">곡 목록을 불러오지 못했어요. <button onClick={() => retry(value => value + 1)}>다시 시도</button></div>}
          {loadState === 'ready' && <div className="table-wrap"><table>
            <thead><tr><th>곡</th><th>BPM</th><th>해금</th><th>상태</th></tr></thead>
            <tbody>{filtered.map(track => <tr key={track.slug} className={active === track.slug ? 'active' : undefined}>
              <td><div className="song"><img className="thumb" alt="" loading="lazy" src={coverUrl(track)} />
                <div className="song-text"><button aria-current={active === track.slug ? 'true' : undefined} onClick={() => setActive(track.slug)}>{track.title}</button>
                  <small>{track.slug}</small></div></div></td>
              <td>{Number(track.bpm.toFixed(3))}</td><td>Lv. {track.unlock_level}</td>
              <td className="status" data-state={track.status}>{labels[track.status]}</td>
            </tr>)}
            {!filtered.length && <tr><td colSpan={4} className="empty">조건에 맞는 곡이 없어요.</td></tr>}</tbody>
          </table></div>}
        </section>
        {selected && <section className="card" aria-label="곡 상세">
          <div className="detail"><div><h2>{selected.title}</h2><small>{selected.slug}</small></div>
            <div className="cover"><img alt="" src={coverUrl(selected)} /></div></div>
          <nav className="tabs" aria-label="곡 상세 메뉴">
            {tabs.map(item => <button key={item} aria-pressed={tab === item} onClick={() => setTab(item)}>{item}</button>)}
          </nav>
          <dl className="fields field-grid">
            {details(selected, tab).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <div className="track-actions"><button onClick={() => setDraftTarget(selected)}>음원 교체</button></div>
        </section>}
      </div>
    </main>
  </>;
}

function coverUrl(track: Track) {
  return `/covers/${encodeURIComponent(track.client_key)}.thumb.jpg`;
}

function details(track: Track, tab: Tab): [string, string | number][] {
  if (tab === '기본 정보') return [['곡명', track.title], ['게임 내부 키', track.client_key], ['음원 참조', track.audio_key]];
  if (tab === '플레이 설정') return [['기본 BPM', track.bpm], ['연습 BPM', track.practice_bpm],
    ['첫 박자 (ms)', Number(track.first_beat_ms.toFixed(3))], ['곡 종료 지점 (ms)', Number(track.end_ms.toFixed(3))]];
  return [['공개 상태', labels[track.status]], ['노출 순서', track.sort_order], ['해금 레벨', track.unlock_level]];
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
