# GitHub Pages 배포 설정 · 검증 체크리스트

## 한 번만 하는 설정 (사용자가 직접)
1. 저장소 Settings → Pages → Source 를 **GitHub Actions** 로 바꾼다.
2. main 에 올리거나 Actions 탭에서 "Deploy Pages"를 실행한다.
3. 주소는 보통 `https://<계정>.github.io/<저장소 이름>/` (저장소 이름은 현재 `dongyang-chronicl`).

## 구조 사실
- 배포되는 것: `public/` 폴더 그대로(index.html 약 9.5MB = 3D 게임, classic.html = 2D 버전, models/).
- `public/index.html` 은 모델·이미지를 안에 담은 한 파일이고 절대 경로(`/…`) 참조가 없어서 하위 경로 주소에서도 열려야 한다.
- 빌드는 CI에서 하지 않는다. 로컬에서 `python3 build.py && python3 build3d.py` 후 커밋한 결과물을 올린다.
- 기존 Cloudflare Workers 배포는 그대로 둔다.

## 검증할 위험 목록 (제미나이 등에게 확인시킬 것)
1. Pages 에서 index.html 이 열리고 3D 장면이 뜨는지(콘솔 오류 없음).
2. 의견함 서버 `https://bwj-feedback.kimsky4409.workers.dev` 가 `https://<계정>.github.io` 출처의 요청을 허용(CORS)하는지. 안 되면 글이 서버에 못 가고 기기에 임시 저장만 된다.
3. 저장 데이터(localStorage)는 주소(출처)별로 따로라서, Cloudflare 주소에서 하던 저장은 Pages 주소로 이어지지 않는다.
4. 9.5MB 단일 파일 + CDN 캐시: 새로 올린 뒤 옛 버전이 보이면 강력 새로고침.
5. 두 주소가 생기므로 README 의 「게임하러 가기」 링크를 어느 쪽으로 둘지 정한다.
6. `paths` 필터 때문에 public 이 안 바뀐 커밋은 배포가 안 돈다(정상).
