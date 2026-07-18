import { defineConfig } from "vite";

// GitHub Pages 배포 시 워크플로우가 BASE_PATH 환경변수로 "/portfolio-game/"을 주입한다.
export default defineConfig({
  base: process.env.BASE_PATH ?? "/",
});
