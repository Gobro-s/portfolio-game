# GOBRO WORLD

밤의 과학관 광장을 탐험하며 프로젝트를 관람하는 게임형 인터랙티브 포트폴리오.

- 로우폴리 3D 로봇을 조작해(방향키·WASD / 모바일 조이스틱) 발광 전시 포드에 다가가 `E`를 누르면 프로젝트를 관람합니다. 7곳을 모두 관람하면 스탬프가 완성됩니다.
- 중앙의 구형 본관은 서울로봇인공지능과학관(RAIM)의 다면 메탈 쉘을 모티브로 했습니다.
- 전시 포드 색상은 본 포트폴리오([portfolio-web](https://github.com/Gobro-s/portfolio-web))의 프로젝트 시그니처 컬러를 그대로 잇습니다.
- 외부 모델·텍스처·오디오 에셋 없이 Vite + TypeScript + Three.js 기본 지오메트리와 WebAudio 합성음으로만 만들었습니다.

## 개발

```bash
npm install
npm run dev
```

## 배포

`main` 브랜치 push 시 GitHub Actions가 GitHub Pages로 자동 배포합니다.
