import { TILE, buildPlayerSprites, buildTiles, buildPedestal, type Dir } from "./game/sprites";
import { rows, MAP_W, MAP_H, PLACEMENTS, canMove, nearestInteractable } from "./game/map";
import { initInput, initTouch, readInput } from "./game/input";
import { initPanel, isPanelOpen, openPanel, closePanel } from "./ui/panel";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const promptEl = document.getElementById("prompt")!;

const tiles = buildTiles();
const playerSprites = buildPlayerSprites();
const pedestalSprites = new Map(PLACEMENTS.map((p) => [p.exhibit.id, buildPedestal(p.exhibit.color)]));

// 플레이어 상태 (픽셀 좌표, 히트박스 12x8 — 발 부분)
const player = {
  x: 14.5 * TILE,
  y: 16.5 * TILE,
  dir: "up" as Dir,
  moving: false,
  animTime: 0,
};
const SPEED = 92; // px/s
const HIT_W = 12;
const HIT_H = 8;

let scale = 3;
let started = false;
let time = 0;

function resize(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  // 맵 세로가 화면에 얼추 들어오는 정수 배율 (2~5)
  scale = Math.max(2, Math.min(5, Math.floor(canvas.height / (MAP_H * TILE)) || 2));
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener("resize", resize);
resize();

function update(dt: number): void {
  if (isPanelOpen()) return;

  const input = readInput();
  const vx = input.dx * SPEED * dt;
  const vy = input.dy * SPEED * dt;
  player.moving = vx !== 0 || vy !== 0;

  if (player.moving) {
    if (Math.abs(input.dx) >= Math.abs(input.dy)) {
      player.dir = input.dx < 0 ? "left" : "right";
    } else {
      player.dir = input.dy < 0 ? "up" : "down";
    }
    player.animTime += dt;

    // 축 분리 이동 — 벽에 비비면서도 미끄러지게
    const hx = player.x - HIT_W / 2;
    const hy = player.y - HIT_H;
    if (vx !== 0 && canMove(hx + vx, hy, HIT_W, HIT_H)) player.x += vx;
    const hx2 = player.x - HIT_W / 2;
    if (vy !== 0 && canMove(hx2, hy + vy, HIT_W, HIT_H)) player.y += vy;
  }

  const near = nearestInteractable(player.x, player.y - HIT_H / 2);
  if (near) {
    promptEl.hidden = false;
    promptEl.textContent = `${near.exhibit.name} 관람하기 [E]`;
    if (input.interactPressed) openPanel(near.exhibit);
  } else {
    promptEl.hidden = true;
    if (input.interactPressed) {
      // 빈 곳에서 E — 무시
    }
  }
}

function draw(): void {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = "#0b0f1a";
  ctx.fillRect(0, 0, w, h);

  const viewW = w / scale;
  const viewH = h / scale;
  let camX = player.x - viewW / 2;
  let camY = player.y - viewH / 2;
  const mapPxW = MAP_W * TILE;
  const mapPxH = MAP_H * TILE;
  camX = mapPxW <= viewW ? (mapPxW - viewW) / 2 : Math.max(0, Math.min(mapPxW - viewW, camX));
  camY = mapPxH <= viewH ? (mapPxH - viewH) / 2 : Math.max(0, Math.min(mapPxH - viewH, camY));

  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-Math.round(camX), -Math.round(camY));

  // 타일
  for (let ty = 0; ty < MAP_H; ty++) {
    for (let tx = 0; tx < MAP_W; tx++) {
      const t = rows[ty][tx];
      const img = tiles[t] ?? tiles["."];
      // 벽/화분/데스크도 바닥 위에 얹는다
      if (t !== "." && t !== "#") ctx.drawImage(tiles["."], tx * TILE, ty * TILE);
      ctx.drawImage(img, tx * TILE, ty * TILE);
    }
  }

  // y 정렬로 전시대·플레이어를 painter's algorithm으로
  type Drawable = { y: number; render: () => void };
  const drawables: Drawable[] = [];

  for (const p of PLACEMENTS) {
    if (p.kind !== "pedestal") continue;
    const sprite = pedestalSprites.get(p.exhibit.id)!;
    const px = p.tx * TILE;
    const py = p.ty * TILE;
    const bob = Math.sin(time * 2 + p.tx) * 1.5;
    drawables.push({
      y: py + TILE * 2,
      render: () => {
        ctx.drawImage(sprite, px, py + bob);
        // 전시 번호 라벨
        ctx.font = "8px Galmuri9, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = p.exhibit.color;
        ctx.fillText(p.exhibit.no, px + TILE, py - 4 + bob);
      },
    });
  }

  const frame = player.moving ? (Math.floor(player.animTime * 8) % 2) : 0;
  const sprite = playerSprites[player.dir][frame];
  drawables.push({
    y: player.y,
    render: () => {
      // 그림자
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(player.x - 5, player.y - 2, 10, 3);
      ctx.drawImage(sprite, Math.round(player.x - sprite.width / 2), Math.round(player.y - sprite.height));
    },
  });

  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.render();

  // 데스크 라벨
  ctx.font = "8px Galmuri9, monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "#9db4ff";
  ctx.fillText("INFO", 15 * TILE, 14 * TILE - 4);

  ctx.restore();
}

let last = performance.now();
function loop(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  time += dt;
  if (started) {
    update(dt);
    draw();
  }
  requestAnimationFrame(loop);
}

function start(): void {
  const intro = document.getElementById("intro")!;
  intro.classList.add("hidden");
  started = true;
}

initInput(() => {
  if (isPanelOpen()) closePanel();
});
initPanel();
if ("ontouchstart" in window) {
  initTouch();
  document.getElementById("hud-hint")!.textContent = "조이스틱 이동 · E 버튼 관람";
}
document.getElementById("intro-start")!.addEventListener("click", start);
window.addEventListener("keydown", () => {
  if (!started) start();
});
document.fonts?.ready.then(() => draw());
requestAnimationFrame(loop);
draw();
