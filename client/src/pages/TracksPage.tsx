import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import type { BulkUnlockRequest, BulkUnlockUpdate, Track, TrackEdit, TrackPublication } from '../../../server/track';
import { trackAudioUrl as previewUrl } from '../../../server/trackMedia';
import { AudioUpload } from '../AudioUpload';
import { ConfirmDialog } from '../ConfirmDialog';

const labels = { draft: '초안', published: '공개', hidden: '비공개' };
const tabs = ['기본 정보', '플레이 설정', '공개·해금'] as const;
type Tab = (typeof tabs)[number];
type SortColumn = 'bpm' | 'unlock_level' | 'difficulty_stars';
type TrackSort = { column: SortColumn; direction: 'ascending' | 'descending' };

export function TracksPage({ visible }: { visible: boolean }) {
  const trackPage = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!visible) trackPage.current?.querySelectorAll('audio').forEach(audio => audio.pause());
  }, [visible]);

  const [uploadTarget, setUploadTarget] = useState<Track | null | undefined>(undefined);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [active, setActive] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [wideViewport, setWideViewport] = useState(() => window.matchMedia('(min-width: 1400px)').matches);
  const showWideColumns = wideViewport && !drawerOpen;

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1400px)');
    function updateWidth() { setWideViewport(media.matches); }
    media.addEventListener('change', updateWidth);
    updateWidth();
    return () => media.removeEventListener('change', updateWidth);
  }, []);

  const [drawerExpanded, setDrawerExpanded] = useState(false);
  const [listShare, setListShare] = useState<number>();
  const [resizingPanes, setResizingPanes] = useState(false);
  const workspace = useRef<HTMLDivElement>(null);
  const paneDrag = useRef<{ pointer: number; offset: number } | undefined>(undefined);
  const [confirmClose, setConfirmClose] = useState(false);
  const [pendingTrack, setPendingTrack] = useState<Track>();
  const [uploadBusy, setUploadBusy] = useState(false);
  const [listNotice, setListNotice] = useState('');
  const [drawerNotice, setDrawerNotice] = useState('');
  const [checkedSlugs, setCheckedSlugs] = useState(() => new Set<string>());
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkLevel, setBulkLevel] = useState('');
  const [bulkSaving, setBulkSaving] = useState(false);
  const [bulkError, setBulkError] = useState('');
  const [edit, setEdit] = useState<TrackEdit>();
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [publishConfirm, setPublishConfirm] = useState(false);
  const [publicationError, setPublicationError] = useState('');
  const [scrollToTrack, setScrollToTrack] = useState('');
  const activeRow = useRef<HTMLTableRowElement>(null);
  const drawerContent = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [difficulty, setDifficulty] = useState('');
  const [unlockLevel, setUnlockLevel] = useState('');
  const [trackSort, setTrackSort] = useState<TrackSort>();
  const [previewTrack, setPreviewTrack] = useState<Track>();
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const listAudio = useRef<HTMLAudioElement>(null);
  const detailAudio = useRef<HTMLAudioElement>(null);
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
        setLoadState('ready');
      })
      .catch(() => {
        if (!abort.signal.aborted) setLoadState('error');
      });
    return () => abort.abort();
  }, [attempt]);

  useEffect(() => {
    if (scrollToTrack && activeRow.current?.dataset.slug === scrollToTrack) {
      activeRow.current.scrollIntoView({ block: 'nearest' });
      setScrollToTrack('');
    }
  }, [scrollToTrack, tracks]);

  const search = query.trim().toLowerCase();
  const detailFilterCount = [status, difficulty, unlockLevel].filter(Boolean).length;
  const filtered = tracks.filter(track =>
    (!status || track.status === status) &&
    (!difficulty || track.difficulty_stars === Number(difficulty)) &&
    (!unlockLevel || track.unlock_level === Number(unlockLevel)) &&
    [track.title, track.slug, track.client_key, track.artist ?? ''].some(value => value.toLowerCase().includes(search)));
  if (trackSort) {
    const { column, direction } = trackSort;
    filtered.sort((a, b) => {
      const first = a[column];
      const second = b[column];
      if (first == null) return second == null ? 0 : 1;
      if (second == null) return -1;
      return direction === 'ascending' ? first - second : second - first;
    });
  }
  const selected = tracks.find(track => track.slug === active);
  const checkedTracks = tracks.filter(track => checkedSlugs.has(track.slug));
  const checkedVisible = filtered.filter(track => checkedSlugs.has(track.slug)).length;
  const allVisibleChecked = filtered.length > 0 && checkedVisible === filtered.length;
  const proposedLevel = Number(bulkLevel);
  const validBulkLevel = Number.isInteger(proposedLevel) && proposedLevel >= 1 && proposedLevel <= 99;
  const changedCount = validBulkLevel ? checkedTracks.filter(track => track.unlock_level !== proposedLevel).length : 0;


  function openDrawer(track: Track) {
    if (saving || uploadBusy || (drawerOpen && track.slug === active)) return;
    if (edit && selected && JSON.stringify(edit) !== JSON.stringify(editValues(selected))) {
      setPendingTrack(track);
      setConfirmClose(true);
      return;
    }
    showTrack(track);
  }

  function showTrack(track: Track) {
    setPublishConfirm(false);
    setPublicationError('');

    setActive(track.slug);
    setTab('기본 정보');
    setConfirmClose(false);
    setPendingTrack(undefined);
    setEdit(undefined);
    setSaveError('');
    setDrawerNotice('');
    if (uploadTarget) setUploadTarget(undefined);
    setDrawerOpen(true);
    if (drawerContent.current) drawerContent.current.scrollTop = 0;
  }

  function closeDrawer() {
    setPublishConfirm(false);
    setPublicationError('');

    setDrawerOpen(false);
    setDrawerExpanded(false);
    setConfirmClose(false);
    setPendingTrack(undefined);
    setEdit(undefined);
    setSaveError('');
    setDrawerNotice('');
    if (uploadTarget) setUploadTarget(undefined);
    window.requestAnimationFrame(() => activeRow.current?.querySelector<HTMLButtonElement>('.song-text button')?.focus({ preventScroll: true }));
  }

  function requestDrawerClose() {
    if (saving || uploadBusy) return;
    if (edit && selected && JSON.stringify(edit) !== JSON.stringify(editValues(selected))) {
      setPendingTrack(undefined);
      setConfirmClose(true);
      return;
    }
    closeDrawer();
  }

  function cancelDiscard() {
    setConfirmClose(false);
    setPendingTrack(undefined);
  }

  function toggleChecks(affected: Track[], checked: boolean) {
    const next = new Set(checkedSlugs);
    for (const { slug } of affected) {
      if (checked) next.add(slug);
      else next.delete(slug);
    }
    setCheckedSlugs(next);
    setBulkError('');
    if (!next.size) closeBulk();
  }

  function closeBulk() {
    setBulkOpen(false);
    setBulkLevel('');
    setBulkError('');
  }

  async function saveBulk(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!changedCount || bulkSaving || checkedTracks.length > 100) return;
    const request: BulkUnlockRequest = {
      unlock_level: proposedLevel,
      tracks: checkedTracks.map(track => ({ slug: track.slug, expected_updated_at: track.updated_at })),
    };
    setBulkSaving(true);
    setBulkError('');
    setListNotice('');
    try {
      const response = await fetch('/api/tracks/bulk/unlock-level', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || '해금 레벨을 변경하지 못했어요.');
      const updates = new Map<string, BulkUnlockUpdate>((data.updates as BulkUnlockUpdate[]).map(item => [item.slug, item]));
      setTracks(current => current.map(track => ({ ...track, ...updates.get(track.slug) })));
      setCheckedSlugs(new Set());
      closeBulk();
      setListNotice(updates.size ? `${updates.size}곡의 해금 레벨을 변경했어요.` : '변경할 해금 레벨이 없어요.');
    } catch (error) {
      setBulkError((error as Error).message);
    } finally {
      setBulkSaving(false);
    }
  }

  function sortHeader(column: SortColumn, label: string) {
    const direction = trackSort?.column === column ? trackSort.direction : 'none';
    return <th scope="col" aria-sort={direction} className={column === 'difficulty_stars' ? 'track-difficulty-column' : undefined}>
      <button type="button" className="sort-button" onClick={() => {
        setTrackSort(current => {
          if (current?.column !== column) return { column, direction: 'ascending' };
          return current.direction === 'ascending' ? { column, direction: 'descending' } : undefined;
        });
      }}>
        {label} <span aria-hidden="true">{direction === 'ascending' ? '↑' : direction === 'descending' ? '↓' : '↕'}</span>
      </button>
    </th>;
  }

  function preview(track: Track) {
    const audio = listAudio.current;
    const source = previewUrl(track);
    if (!audio || !source) return;
    if (audio.getAttribute('src') === source && !audio.paused) {
      audio.pause();
      return;
    }
    detailAudio.current?.pause();
    setPreviewError('');
    setPreviewTrack(track);
    if (audio.getAttribute('src') !== source) audio.src = source;
    void audio.play().catch(error => {
      if (audio.getAttribute('src') === source && error.name !== 'AbortError') {
        setPreviewError('이 음원을 재생하지 못했어요.');
      }
    });
  }

  function closePreview() {
    const audio = listAudio.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setPreviewPlaying(false);
    setPreviewError('');
    setPreviewTrack(undefined);
  }

  function updateTrack(track: Track, reveal = false) {
    setTracks(existing => [...existing.filter(item => item.slug !== track.slug), track].sort((a, b) => a.sort_order - b.sort_order || a.slug.localeCompare(b.slug)));
    setActive(track.slug);
    if (reveal) setScrollToTrack(track.slug);
  }

  function handleSaved(track: Track) {
    const newTrack = uploadTarget === null;
    updateTrack(track, newTrack);
    if (newTrack) {
      setQuery('');
      setStatus('draft');
    }
    setTab('기본 정보');
    setUploadTarget(undefined);
    const message = `${track.title} 곡을 초안으로 저장했어요.`;
    if (newTrack) setListNotice(message);
    else setDrawerNotice(message);
  }

  function startEdit(track: Track) {

    setEdit(editValues(track));
    setDrawerNotice('');
    setSaveError('');
  }

  async function setTrackPublication(status: TrackPublication['status']) {
    if (!selected || saving) return;
    setSaving(true);
    setPublicationError('');
    setDrawerNotice('');
    try {
      const body: TrackPublication = { status, expected_updated_at: selected.updated_at };
      const response = await fetch('/api/tracks/' + encodeURIComponent(selected.slug) + '/publication', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || '공개 상태를 변경하지 못했어요.');
      updateTrack(result as Track);
      setEdit(current => current && { ...current, expected_updated_at: result.updated_at });
      setPublishConfirm(false);
      setDrawerNotice(status === 'published' ? '공개 상태로 변경했어요.' : '비공개 상태로 변경했어요.');
    } catch (error) {
      setPublicationError((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function saveEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !edit || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const response = await fetch('/api/tracks/' + encodeURIComponent(selected.slug), {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(edit),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(response.status === 422 ? '곡 정보와 플레이·해금 설정의 입력값을 확인해 주세요.' : result.message || '곡을 저장하지 못했어요.');
      updateTrack(result as Track);
      setEdit(undefined);
      setDrawerNotice('곡 정보를 저장했어요.');
    } catch (error) {
      setSaveError((error as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const publication = selected && <div className="track-publication">
                  <dt>공개 상태</dt>
                  <dd>
                    <span>{labels[selected.status]}</span>
                    {edit && <button type="button" className="publication-switch" role="switch" aria-label="곡 공개"
                      aria-checked={selected.status === 'published'} disabled={saving || bulkOpen || confirmClose}
                      onClick={() => {
                        setPublicationError('');
                        if (selected.status === 'published') void setTrackPublication('hidden');
                        else setPublishConfirm(true);
                      }}><span aria-hidden="true" /></button>}
                  </dd>
                </div>;

  return <>
      <main className={`admin-main track-page${drawerOpen ? ' with-detail' : ''}`} ref={trackPage} hidden={!visible}>
      <div className="page-head"><div><h1>음원 관리</h1></div><button className="primary" disabled={loadState !== 'ready' || !!edit || uploadTarget !== undefined || bulkOpen} onClick={() => setUploadTarget(null)}>새 곡 등록</button></div>
      {uploadTarget === null && <AudioUpload key="new" target={null} onClose={() => setUploadTarget(undefined)} onSaved={handleSaved} />}
      {listNotice && <p className="save-notice" role="status">{listNotice}</p>}
      <div ref={workspace}
        className={`track-workspace${drawerOpen ? ' has-detail' : ''}${drawerExpanded ? ' detail-expanded' : ''}${resizingPanes ? ' resizing-panes' : ''}`}
        style={{ '--list-preferred-width': listShare === undefined ? undefined : `${listShare * 100}%` } as CSSProperties}
        onKeyDown={event => {
          if (event.key !== 'Escape' || !drawerOpen || !(event.target instanceof HTMLElement) ||
              !event.target.closest('.track-drawer') || saving || uploadBusy) return;
          event.preventDefault();
          if (confirmClose) cancelDiscard();
          else requestDrawerClose();
        }}>
        <section className="card track-list" aria-label="곡 목록">
          <div className="list-title"><h2>곡 목록</h2><small aria-live="polite">{loadState === 'ready' && `${filtered.length}곡`}</small></div>
          <div className="bar">
            <input aria-label="곡 검색" type="search" placeholder="곡명, 곡 ID, 아티스트 검색" value={query} onChange={event => setQuery(event.target.value)} />
            <button type="button" className="track-filter-toggle" aria-label={detailFilterCount > 0 ? `검색 필터 (${detailFilterCount}개 적용)` : '검색 필터'}
              aria-expanded={filtersOpen} aria-controls="track-filters" onClick={() => setFiltersOpen(open => !open)}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 5h18l-7 8v5l-4 2v-7Z" />
              </svg>
              {detailFilterCount > 0 && <span aria-hidden="true">{detailFilterCount}</span>}
            </button>
            {(query || detailFilterCount > 0) && <button type="button" onClick={() => {
              setQuery('');
              setStatus('');
              setDifficulty('');
              setUnlockLevel('');
            }}>검색 초기화</button>}
          </div>
          <div id="track-filters" className="track-filters" hidden={!filtersOpen}>
            <label>공개 상태
              <select value={status} onChange={event => setStatus(event.target.value)}>
                <option value="">전체</option>
                {Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label>난이도
              <input type="number" min="1" max="10" step="1" placeholder="1–10"
                value={difficulty} onChange={event => setDifficulty(event.target.value)} />
            </label>
            <label>해금 레벨
              <input type="number" min="1" max="99" step="1" placeholder="1–99"
                value={unlockLevel} onChange={event => setUnlockLevel(event.target.value)} />
            </label>
          </div>
          {checkedTracks.length > 0 && <div className="bulk-toolbar">
            <strong>{checkedTracks.length}곡 선택</strong>
            {checkedTracks.length > checkedVisible && <small>현재 목록 밖 {checkedTracks.length - checkedVisible}곡</small>}
            <button type="button" disabled={!!edit || uploadTarget !== undefined || bulkOpen}
              onClick={() => { setListNotice(''); setBulkOpen(true); }}>해금 레벨 변경</button>
            <button type="button" disabled={bulkSaving} onClick={() => { setCheckedSlugs(new Set()); closeBulk(); }}>선택 해제</button>
          </div>}
          {bulkOpen && <form className="bulk-review" onSubmit={saveBulk}>
            <label>새 해금 레벨<input type="number" min="1" max="99" step="1" required autoFocus
              value={bulkLevel} disabled={bulkSaving} onChange={event => { setBulkLevel(event.target.value); setBulkError(''); }} /></label>
            <ul aria-label="곡별 변경 미리보기">{checkedTracks.map(track => <li key={track.slug}>
              <span>{track.title}</span><span>Lv. {track.unlock_level} → {validBulkLevel ? `Lv. ${proposedLevel}` : '—'}</span>
            </li>)}</ul>
            {checkedTracks.length > 100 && <p className="hint">한 번에 최대 100곡을 변경할 수 있어요.</p>}
            {validBulkLevel && changedCount === 0 && <p className="hint">선택한 곡은 이미 이 레벨로 설정돼 있어요.</p>}
            {bulkError && <p className="audio-error" role="alert">{bulkError}</p>}
            <div className="actions">
              <button className="primary" disabled={bulkSaving || !changedCount || checkedTracks.length > 100}>{bulkSaving ? '저장 중' : changedCount ? `${changedCount}곡 변경 저장` : '변경 저장'}</button>
              <button type="button" disabled={bulkSaving} onClick={closeBulk}>취소</button>
            </div>
          </form>}
          {loadState === 'loading'  && <p className="empty" role="status">곡 목록을 불러오는 중이에요.</p>}
          {loadState === 'error' && <div className="empty" role="alert">곡 목록을 불러오지 못했어요. <button onClick={() => retry(value => value + 1)}>다시 시도</button></div>}
          {loadState === 'ready' && <div className="table-wrap"><table>
            <thead><tr><th scope="col" className="check-column">
              <input type="checkbox" aria-label="현재 목록의 곡 전체 선택" checked={allVisibleChecked}
                ref={control => { if (control) control.indeterminate = checkedVisible > 0 && !allVisibleChecked; }}
                disabled={!filtered.length || bulkSaving} onChange={event => toggleChecks(filtered, event.target.checked)} />
            </th><th scope="col">곡</th>
              {sortHeader('bpm', 'BPM')}
              {showWideColumns && sortHeader('difficulty_stars', '난이도')}
              {sortHeader('unlock_level', '해금')}
              <th scope="col">상태</th>
              {showWideColumns && <th scope="col" className="track-date-column">등록일</th>}
              <th scope="col" className="audio-column">음원</th>
            </tr></thead>
            <tbody>{filtered.map(track => <tr key={track.slug} data-slug={track.slug} ref={active === track.slug ? activeRow : undefined}
              className={active === track.slug ? 'active' : undefined}>
              <td className="check-column"><input type="checkbox" aria-label={`${track.title} 선택`}
                checked={checkedSlugs.has(track.slug)} disabled={bulkSaving} onChange={event => toggleChecks([track], event.target.checked)} /></td>
              <td><div className="song">{coverUrl(track) ? <img className="thumb" alt="" loading="lazy" src={coverUrl(track)} /> : <span className="thumb" aria-hidden="true" />}
                <div className="song-text"><button type="button" aria-controls={drawerOpen ? 'track-drawer' : undefined} aria-expanded={drawerOpen && active === track.slug}
                  disabled={uploadTarget === null || saving || uploadBusy} onClick={() => openDrawer(track)}>{track.title}</button>
                  <small>{track.artist ? `${track.artist} · ${track.slug}` : track.slug}</small></div></div></td>
              <td>{Number(track.bpm.toFixed(3))}</td>
              {showWideColumns && <td>{track.difficulty_stars === undefined ? '—' : `${track.difficulty_stars}/10`}</td>}
              <td>Lv. {track.unlock_level}</td>
              <td className="status" data-state={track.status}>{labels[track.status]}</td>
              {showWideColumns && <td>{formatTrackDate(track.created_at)}</td>}
              <td>{previewUrl(track) ? <button type="button" className="preview-button"
                aria-label={`${track.title} ${previewTrack?.slug === track.slug && previewPlaying ? '일시정지' : '미리듣기'}`}
                onClick={() => preview(track)}><span aria-hidden="true">{previewTrack?.slug === track.slug && previewPlaying ? '||' : '▶'}</span></button>
                : <span className="audio-unavailable">재생 불가</span>}</td>
            </tr>)}
            {!filtered.length && <tr><td colSpan={showWideColumns ? 8 : 6} className="empty">조건에 맞는 곡이 없어요.</td></tr>}</tbody>
          </table></div>}
          <div className="list-preview" hidden={!previewTrack}>
            <div className="list-preview-heading"><strong>{previewTrack?.title}</strong><button type="button" onClick={closePreview}>닫기</button></div>
            <audio ref={listAudio} controls preload="none" aria-label="목록에서 선택한 곡 미리듣기"
              onPlay={() => { detailAudio.current?.pause(); setPreviewPlaying(true); }}
              onPause={() => setPreviewPlaying(false)} onEnded={() => setPreviewPlaying(false)} />
            {previewError && <p className="audio-error" role="alert">{previewError}</p>}
          </div>
        </section>
        {drawerOpen && selected && !drawerExpanded && <div className="track-pane-divider" role="separator"
          aria-label="곡 목록과 상세 너비 조절" aria-orientation="vertical"
          onPointerDown={event => {
            if (event.button !== 0 || !event.isPrimary) return;
            event.preventDefault();
            const divider = event.currentTarget.getBoundingClientRect();
            paneDrag.current = { pointer: event.pointerId, offset: event.clientX - divider.left - divider.width / 2 };
            event.currentTarget.setPointerCapture(event.pointerId);
            setResizingPanes(true);
          }}
          onPointerMove={event => {
            const drag = paneDrag.current;
            const bounds = workspace.current?.getBoundingClientRect();
            if (drag?.pointer !== event.pointerId || !bounds?.width) return;
            const width = event.clientX - bounds.left - drag.offset;
            setListShare(Math.max(0, Math.min(1, width / bounds.width)));
          }}
          onLostPointerCapture={event => {
            if (paneDrag.current?.pointer !== event.pointerId) return;
            paneDrag.current = undefined;
            setResizingPanes(false);
          }} />}
        {drawerOpen && selected && <aside id="track-drawer" className="card track-drawer" aria-labelledby="track-drawer-title">
          <header className="drawer-header">
            <h2 id="track-drawer-title">{edit ? '곡 정보 수정' : '곡 상세 정보'}</h2>
            <div className="drawer-controls">
              <button type="button" className="drawer-expand" aria-label={drawerExpanded ? '화면 축소' : '화면 확장'}
                title={drawerExpanded ? '화면 축소' : '화면 확장'} aria-pressed={drawerExpanded}
                onClick={() => setDrawerExpanded(value => !value)}>
                <svg aria-hidden="true" className="drawer-size-icon" viewBox="0 0 16 16" fill="none"
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d={drawerExpanded
                    ? 'M2 14 6 10 M3 10H6V13 M14 2 10 6 M10 3V6H13'
                    : 'M6 10 2 14 M2 11V14H5 M10 6 14 2 M11 2H14V5'} />
                </svg>
              </button>
              <button type="button" aria-label="상세 닫기" title="상세 닫기" disabled={saving || uploadBusy}
                onClick={requestDrawerClose}><span aria-hidden="true">×</span></button>
            </div>
          </header>
          {!uploadTarget && <>
            <div className="detail">
              <div className="cover">{coverUrl(selected) ? <img alt="" src={coverUrl(selected)} /> : '커버 없음'}</div>
              <div><h3>{selected.title}</h3><small>{selected.slug}</small>
                <span className="track-state" data-state={selected.status}>{labels[selected.status]}</span>
              </div>
            </div>
            <nav className="tabs" aria-label="곡 상세 메뉴">
              {tabs.map(item => <button type="button" key={item} aria-pressed={tab === item} onClick={() => {
                setTab(item);

                if (drawerContent.current) drawerContent.current.scrollTop = 0;
              }}>{item}</button>)}
            </nav>
          </>}
          <div className="drawer-content" ref={drawerContent}>
            {uploadTarget ? <AudioUpload key={uploadTarget.slug} target={uploadTarget}
              onClose={() => setUploadTarget(undefined)} onSaved={handleSaved} onBusyChange={setUploadBusy} /> : <>
              {publicationError && !publishConfirm && <p className="edit-error" role="alert">{publicationError}</p>}
              {edit ? <form id="track-edit" className="fields field-grid" onSubmit={saveEdit}>
                {tab === '공개·해금' && <dl className="publication-edit">{publication}</dl>}
                <EditFields tab={tab} edit={edit} onChange={patch => setEdit({ ...edit, ...patch })} disabled={saving || confirmClose} />
              </form> : <dl className="fields field-grid">
                {tab === '공개·해금' && publication}
                {details(selected, tab).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
              </dl>}
              {saveError && <p className="edit-error" role="alert">{saveError}</p>}
              {drawerNotice && <p className="drawer-notice" role="status">{drawerNotice}</p>}
              {tab === '기본 정보' && !edit && <div className="track-actions">
                <h4>음원</h4>
                {selected.audio_key.startsWith('embedded:') && <p className="hint">게임 내장 음원</p>}
                {previewUrl(selected)
                  ? <audio ref={detailAudio} aria-label="곡 음원 미리듣기" controls preload="none" src={previewUrl(selected)}
                      onPlay={() => listAudio.current?.pause()} />
                  : <p className="hint">미리듣기 가능한 음원이 없어요.</p>}
                <button type="button" disabled={bulkOpen} onClick={() => { setDrawerNotice(''); setUploadTarget(selected); }}>음원 교체</button>
              </div>}
            </>}
          </div>
          {!uploadTarget && <footer className="drawer-footer">
            {confirmClose ? <>
              <p role="status">저장하지 않은 변경사항이 있어요.</p>
              <button type="button" onClick={cancelDiscard}>계속 수정</button>
              <button type="button" onClick={() => pendingTrack ? showTrack(pendingTrack) : closeDrawer()}>
                {pendingTrack ? '변경 취소하고 이동' : '변경 취소하고 닫기'}
              </button>
            </> : edit ? <>
              <button type="button" disabled={saving} onClick={() => { setEdit(undefined); setSaveError(''); }}>취소</button>
              <button key="save-track" className="primary" type="submit" form="track-edit" disabled={saving}>{saving ? '저장 중' : '저장'}</button>
            </> : <>
              <button key="edit-track" className="primary" type="button" disabled={bulkOpen} onClick={event => { event.preventDefault(); startEdit(selected); }}>수정</button>
            </>}
          </footer>}
        </aside>}
      </div>
      </main>
    <ConfirmDialog open={publishConfirm && drawerOpen && visible} title="곡을 공개할까요?"
      confirmLabel="공개" busy={saving} error={publicationError}
      onConfirm={() => void setTrackPublication('published')}
      onCancel={() => { setPublishConfirm(false); setPublicationError(''); }}>
      <p><strong>{selected?.title}</strong>의 상태를 공개로 변경합니다.</p>
    </ConfirmDialog>
  </>;
}

function editValues(track: Track): TrackEdit {
  const { title, artist, bpm, first_beat_ms, end_ms, difficulty_stars, unlock_level, sort_order, updated_at } = track;
  return { title, artist: artist ?? '', bpm, first_beat_ms, end_ms, difficulty_stars, unlock_level, sort_order, expected_updated_at: updated_at };
}

function EditFields({ tab, edit, onChange, disabled }: { tab: Tab; edit: TrackEdit; onChange: (patch: Partial<TrackEdit>) => void; disabled: boolean }) {
  function numberField(key: 'bpm' | 'first_beat_ms' | 'end_ms' | 'difficulty_stars' | 'sort_order' | 'unlock_level',
    label: string, min: number, max: number, step: number) {
    const value = edit[key];
    return <label>{label}<input type="number" value={value !== undefined && Number.isFinite(value) ? value : ''}
      min={min} max={max} step={step} required={key !== 'difficulty_stars'} disabled={disabled}
      onChange={event => onChange({ [key]: key === 'difficulty_stars' && !event.target.value ? undefined : event.target.valueAsNumber })} /></label>;
  }

  if (tab === '기본 정보') return <>
    <label>곡명<input value={edit.title} maxLength={160} required disabled={disabled} onChange={event => onChange({ title: event.target.value })} /></label>
    <label>아티스트<input value={edit.artist} maxLength={160} disabled={disabled} onChange={event => onChange({ artist: event.target.value })} /></label>
  </>;
  if (tab === '플레이 설정') return <>
    {numberField('bpm', '기본 BPM', 40, 240, 0.0001)}
    {numberField('difficulty_stars', '곡 난이도 (1–10)', 1, 10, 1)}
    {numberField('first_beat_ms', '첫 박자 (ms)', 0, 999999999.999, 0.001)}
    {numberField('end_ms', '곡 종료 지점 (ms)', 1, 999999999.999, 0.001)}
  </>;
  return <>
    {numberField('sort_order', '노출 순서', 0, 4294967295, 1)}
    {numberField('unlock_level', '해금 레벨', 1, 99, 1)}
  </>;
}

function coverUrl(track: Track) {
  return track.cover_key ?? (track.client_key.startsWith('track-') ? undefined : `/covers/${encodeURIComponent(track.client_key)}.thumb.jpg`);
}

const trackDateFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
});

function formatTrackDate(date?: string) {
  if (!date) return '미확인';
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return '미확인';
  return trackDateFormatter.formatToParts(value)
    .filter(part => part.type !== 'literal')
    .map(part => part.value)
    .join('.');
}

function details(track: Track, tab: Tab): [string, string | number][] {
  if (tab === '기본 정보') return [['곡명', track.title], ['아티스트', track.artist ?? '—'], ['게임 내부 키', track.client_key], ['음원 참조', track.audio_key], ['파일 형식', track.audio_format?.toUpperCase() ?? '미확인'], ['등록일', formatTrackDate(track.created_at)], ['수정일', formatTrackDate(track.updated_at)]];
  if (tab === '플레이 설정') return [['기본 BPM', track.bpm], ['연습 BPM', track.practice_bpm], ['곡 난이도', track.difficulty_stars === undefined ? '미설정' : track.difficulty_stars + ' / 10'],
    ['첫 박자 (ms)', Number(track.first_beat_ms.toFixed(3))], ['곡 종료 지점 (ms)', Number(track.end_ms.toFixed(3))]];
  return [['노출 순서', track.sort_order], ['해금 레벨', track.unlock_level]];
}
