# PULSE:2048 운영툴

React + Vite 화면과 Node.js Express + tsoa API를 단일 npm 프로젝트에서 실행합니다. Node.js 24 LTS 또는 22.12 이상을 사용하세요.

## 개발

```powershell
cd C:\studys\pulse2048-admin
npm ci
npm run dev
```

- 운영 화면은 http://localhost:5173 에서 열립니다.
- Express는 http://127.0.0.1:3001 에서 실행됩니다. Vite는 API 상태 확인이 성공한 뒤 브라우저의 /api 요청을 전달합니다. 개발 API 포트는 PORT 환경 변수로 지정할 수 있습니다.
- API 계약이 바뀌면 npm run generate로 라우트와 OpenAPI를 다시 생성하세요.

## 빌드 및 실행

```powershell
npm run build
npm start
```

Express가 http://127.0.0.1:3001 에서 운영 화면과 API를 함께 제공합니다. 기본 실행은 로컬 확인용입니다.

| API | 역할 |
|---|---|
| GET /api/health | 서버 상태 |
| GET /api/tracks | MySQL에 저장된 곡 목록 조회 |
| GET /api/openapi.json | tsoa가 생성한 OpenAPI 문서 |

## 로컬 MySQL 연결

프로젝트의 .env에서 DB_USER와 DB_PASSWORD를 설정합니다. 기본 주소와 DB 이름은 127.0.0.1:3306 및 pulse-db입니다. .env.example에서 설정 키를 확인할 수 있습니다.

```powershell
npm run db:migrate
```

마이그레이션은 기존 DB에 tracks와 track_play_settings를 만들고, 초기 데이터 SQL로 원본 곡을 등록합니다. 이후 등록과 수정에는 UTC 시각을 기록합니다.

마이그레이션에 성공하면 npm run dev로 서버를 실행합니다. 곡 목록과 검수값 저장에는 MySQL을 사용합니다. 음원과 커버는 로컬 .data/tracks/assets에 저장하며, PULSE_TRACK_DATA_DIR로 경로를 바꿀 수 있습니다. 두 테이블은 물리 FK 제약 없이 track_play_settings.track_id = tracks.id로 JOIN합니다.

현재 MySQL 연결 범위는 곡 목록과 초안 저장입니다. 곡 공개와 운영 설정 반영, 운영자 인증, 공지·랭킹·유저·플레이권 조치 및 로그는 후속 구현 범위입니다.

## 음원 업로드 및 분석

새 곡 등록 또는 곡 상세의 음원 교체에서 MP3/WAV 한 파일을 올릴 수 있습니다. POST /api/audio-analysis는 파일을 메모리에서 읽어 제목, 아티스트, 커버와 길이를 반환합니다. 브라우저에서 분석한 BPM과 첫 박자는 추정치이며, 연습 BPM은 기본 BPM의 80%입니다.

검수값 저장은 POST /api/tracks/drafts로 처리합니다. 곡 정보와 플레이 설정은 MySQL에, 음원과 커버는 로컬 파일에 저장합니다. 저장한 곡은 곡 목록에 초안으로 표시됩니다. 음원 교체는 같은 곡 ID의 운영툴 항목을 갱신합니다. 실제 게임 공개와 MySQL 연결은 별도 구현이 필요합니다.

## SQL 매퍼

운영 쿼리는 server/db/mappers/tracks.xml에서 관리합니다. mybatis-mapper가 SQL을 읽고 mysql2/promise의 execute와 이름 있는 파라미터로 값을 바인딩합니다. 테이블 생성 및 초기 데이터 SQL은 database 폴더에 있습니다.

원본 18곡도 곡 목록에서 미리듣기할 수 있습니다. 추출 음원 ZIP의 MP3/WAV 파일을 로컬 음원 저장 경로 아래 assets/embedded 폴더에 두세요. 기본 경로는 .data/tracks/assets/embedded입니다. 파일명은 곡 slug와 확장자를 사용합니다. 원본 음원 파일은 Git에 포함되지 않습니다.
