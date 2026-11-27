# PULSE:2048 운영툴

React + Vite 화면과 Node.js Express + tsoa API를 단일 npm 프로젝트에서 실행합니다. Node.js 24 LTS 또는 22.12 이상을 사용하세요.

## 개발

```powershell
cd C:\studys\pulse2048-admin
npm ci
npm run dev
```

- 운영 화면은 http://localhost:5173 에서 열립니다.
- Express는 http://localhost:3001 에서 실행됩니다. Vite가 브라우저의 /api 요청을 전달합니다.
- API 계약이 바뀌면 npm run generate로 라우트와 OpenAPI를 다시 생성하세요.

## 빌드 및 실행

```powershell
npm run build
npm start
```

Express가 http://localhost:3001 에서 운영 화면과 API를 함께 제공합니다. 기본 실행은 로컬 확인용입니다.

| API | 역할 |
|---|---|
| GET /api/health | 서버 상태 |
| GET /api/tracks | 원본 18곡 카탈로그 조회 |
| GET /api/openapi.json | tsoa가 생성한 OpenAPI 문서 |

## MySQL 연동 지점

현재 API는 server/data/tracks.json에서 곡 카탈로그를 읽습니다. server/trackRepository.ts의 TrackRepository 인터페이스에 MySQL 구현을 추가하면 컨트롤러와 React의 조회 계약을 유지할 수 있습니다. tracks와 track_play_settings는 승인한 ERD에 맞춰 track_play_settings.track_id = tracks.id로 JOIN합니다. 물리 FOREIGN KEY 제약은 사용하지 않는 설계입니다.

database/track-seed.mysql.sql은 두 테이블을 MySQL에 생성한 뒤 적용하는 초기 데이터입니다. embedded: 음원 키는 원본 게임 HTML을 가리키는 표식입니다. 마이그레이션, DB 연결 및 실제 음원 저장은 후속 구현 범위입니다.

현재 React 화면은 검색·필터·상세 조회까지 연결되어 있습니다. 곡 공개와 운영 설정 반영, 운영자 인증, 공지·랭킹·유저·플레이권 조치 및 로그는 후속 구현 범위입니다.

## 음원 초안

새 곡 등록 또는 곡 상세의 음원 교체에서 MP3/WAV 한 파일을 올릴 수 있습니다. 원본 음원과 추출한 태그·커버, 검수 설정은 기본적으로 .data/audio-drafts에 저장됩니다. PULSE_AUDIO_DRAFTS_DIR로 저장 경로를 바꿀 수 있습니다. 브라우저가 오디오를 디코딩해 분석한 BPM과 첫 박자는 추정치입니다. 분석하지 못해도 업로드와 수동 검수는 가능합니다.

업로드와 검수는 초안 범위입니다. 기존 18곡의 타이밍 및 게임 재생 음원에는 영향이 없습니다. 실제 곡 공개, 자동 비트맵 생성, MySQL 이관은 후속 범위입니다. 현재 앱은 로컬 개발용이며 운영자 인증이 없습니다.
