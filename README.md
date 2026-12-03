# Portfolio — Lee Geon-gyu

이건규의 UI/UX 디자인 및 웹 퍼블리싱 포트폴리오입니다.

`npm run dev`로 로컬에서 미리 보고, `npm run build`로 프로덕션 빌드를 만듭니다. 호스팅 검증은 `npm run test:sites`로 실행합니다.

히어로의 흑요석은 Three.js에서 Y축을 중심으로 48초마다 한 바퀴 회전합니다. 히어로에서 스크롤하면 외피 조각이 차례로 떨어져 내부 원석이 드러납니다. 위로 스크롤하면 떨어진 조각이 되돌아갑니다.

- `src/styles.css`에 색상, 여백, 타이포그래피 토큰이 있습니다.
- `src/stone/geometry.js`에서 닫힌 외피 조각과 내부 원석의 형상을 생성합니다.
- `src/stone/obsidian.js`에 첨부 흑요석의 외곽과 깨진 면을 기준으로 설계한 입체 형상이 있습니다.
- `src/stone/shaders.js`에서 암석의 무광 표면과 내부 원석의 반사·굴절을 계산합니다.
- `src/stone/scene.js`에서 스크롤, 회전, 조명, 반응형 배치를 관리합니다.
