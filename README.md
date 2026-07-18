# GOBRO WORLD

로봇 과학관을 탐험하며 프로젝트를 관람하는 게임형 인터랙티브 포트폴리오.

- 로봇을 조작해(방향키·WASD / 모바일 조이스틱) 전시대에 다가가 `E`를 누르면 프로젝트를 관람합니다.
- 전시대 색상은 본 포트폴리오([portfolio-web](https://github.com/Gobro-s/portfolio-web))의 프로젝트 시그니처 컬러를 그대로 잇습니다.
- 외부 게임 엔진·에셋 없이 Vite + TypeScript + Canvas로 직접 구현했습니다. 픽셀 아트도 전부 코드로 그립니다.

## 개발

```bash
npm install
npm run dev
```

## 배포

`main` 브랜치 push 시 GitHub Actions가 GitHub Pages로 자동 배포합니다.
