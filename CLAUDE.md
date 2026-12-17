# Korea in Order (외국인 관광 모바일 사이트) 작업 규칙

- 기획 원본: `plan/` (GitHub에 올리지 않음). 작업 기록: `docs/진행기록.md` (최근 기록이 맨 위).
- PowerShell에서는 `npm` 대신 `npm.cmd`를 쓴다.
- 보고는 쉬운 한국어로 짧게.
- 1차 MVP 범위만 (기획서 §0 심플 원칙, §4 화면, §17). 2차 기능(실시간 경로 API, 로그인, 검색, 스와이프 등)은 넣지 않는다.
- 요금·시각은 데이터 한 곳에만 두고 확인일을 같이 적는다.
- 사진은 라이선스와 출처 표기 문구를 지킨다 (`plan/img/CREDITS.md`).

## 작업이 끝날 때마다 GitHub에 올린다 (저장소가 생긴 뒤)
1. `npm.cmd test`와 `npm.cmd run build`가 통과하는지 확인한다.
2. 진행기록을 남기고 커밋한다.
3. `git push origin main` → GitHub Actions가 GitHub Pages에 배포한다.
4. 보고에 커밋 번호와 "GitHub에 올림"을 적는다.

- 비밀 정보(키, 토큰, 비밀번호, `.env`)는 절대 커밋하지 않는다.
- 강제 푸시(`--force`)는 하지 않는다.
