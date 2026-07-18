import {
  TILE,
  buildPlayerSprites,
  buildTiles,
  buildPedestal,
  buildBanner,
  type Dir,
} from "./game/sprites";
import {
  rows,
  MAP_W,
  MAP_H,
  PLACEMENTS,
  LIGHT_POOLS,
  HALL_CENTER,
  canMove,
  nearestInteractable,
} from "./game/map";
import { initInput, initTouch, readInput } from "./game/input";
import { initPanel, isPanelOpen, openPanel, closePanel, setOnPanelClose } from "./ui/panel";
import { Particles } from "./game/particles";
import { createNpcs, updateNpc } from "./game/npc";
import {
  initAudio,
  setMuted,
  isMuted,
  sfxOpen,
  sfxClose,
  sfxStamp,
  sfxFanfare,
  sfxStep,
} from "./game/audio";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const ctx = canvas.getContext("2d")!;
const promptEl = document.getElementById("prompt")!;
const toastEl = document.getElementById("toast")!;
const progressEl = document.getElementById("hud-progress")!;
const endingEl = document.getElementById("ending")!;
const muteBtn = document.getElementById("mute-btn")!;

const tiles = buildTiles();
const playerSprites = buildPlayerSprites();
const pedestalSprites = new Map(PLACEMENTS.map((p) => [p.exhibit.id, buildPedestal(p.exhibit.color)]));
const bannerSprites = new Map(
  PLACEMENTS.filter((p) => p.kind === "pedestal" && p.ty <= 3).map((p) => [
    p.exhibit.id,
    buildBanner(p.exhibit.color),
  ]),
);
const npcs = createNpcs();
const worldFx = new Particles();
const screenFx = new Particles();

// ---------- 상태 ----------

const player = {
  x: 16 * TILE,
  y: 18.5 * TILE,
  dir: "up" as Dir,
  moving: false,
  animTime: 0,
  dustTimer: 0,
  stepTimer: 0,
};
const SPEED = 92;
const HIT_W = 12;
const HIT_H = 8;

const TOTAL = PLACEMENTS.length;
const stamps = new Set<string>(JSON.parse(localStorage.getItem("gw-stamps") ?? "[]") as string[]);
let ended = localStorage.getItem("gw-ended") === "1";
let pendingEnding = false;

let scale = 3;
let started = false;
let time = 0;
let toastTimer = 0;

const cam = { x: 0, y: 0, initialized: false };

// ---------- UI 헬퍼 ----------

function updateProgress(): void {
  progressEl.textContent = `★ ${stamps.size}/${TOTAL}`;
}

function showToast(text: string): void {
  toastEl.textContent = text;
  toastEl.hidden = true;
  // reflow로 애니메이션 재시작
  void toastEl.offsetWidth;
  toastEl.hidden = false;
  toastTimer = 1.8;
}

function saveStamps(): void {
  localStorage.setItem("gw-stamps", JSON.stringify([...stamps]));
}

function showEnding(): void {
  endingEl.hidden = false;
  sfxFanfare();
  screenFx.confetti(
    window.innerWidth,
    window.innerHeight,
    ["#ffd84d", "#5b7cff", "#7fd8c6", "#e8965c", "#d886d8", "#eef1f8"],
  );
  localStorage.setItem("gw-ended", "1");
  ended = true;
}

// ---------- 크기 ----------

function resize(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  scale = Math.max(2, Math.min(5, Math.floor(canvas.height / (MAP_H * TILE)) || 2));
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener("resize", resize);
resize();

// ---------- 업데이트 ----------

function update(dt: number): void {
  worldFx.update(dt);
  screenFx.update(dt);

  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) toastEl.hidden = true;
  }

  // 홀로그램 반짝임
  for (const p of PLACEMENTS) {
    if (p.kind !== "pedestal") continue;
    if (Math.random() < dt * 3) {
      worldFx.sparkle((p.tx + 1) * TILE, p.ty * TILE + 12, p.exhibit.color);
    }
  }

  for (const npc of npcs) updateNpc(npc, dt);

  const uiBlocked = isPanelOpen() || !endingEl.hidden;
  if (uiBlocked) {
    promptEl.hidden = true;
    return;
  }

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

    const hx = player.x - HIT_W / 2;
    const hy = player.y - HIT_H;
    if (vx !== 0 && canMove(hx + vx, hy, HIT_W, HIT_H)) player.x += vx;
    const hx2 = player.x - HIT_W / 2;
    if (vy !== 0 && canMove(hx2, hy + vy, HIT_W, HIT_H)) player.y += vy;

    player.dustTimer -= dt;
    if (player.dustTimer <= 0) {
      worldFx.dust(player.x, player.y);
      player.dustTimer = 0.16;
    }
    player.stepTimer -= dt;
    if (player.stepTimer <= 0) {
      sfxStep();
      player.stepTimer = 0.26;
    }
  }

  const near = nearestInteractable(player.x, player.y - HIT_H / 2);
  if (near) {
    if (promptEl.hidden) promptEl.hidden = false;
    promptEl.textContent = `${near.exhibit.name} 관람하기 [E]`;
    if (input.interactPressed) {
      openPanel(near.exhibit);
      sfxOpen();
      if (!stamps.has(near.exhibit.id)) {
        stamps.add(near.exhibit.id);
        saveStamps();
        updateProgress();
        if (stamps.size === TOTAL && !ended) {
          pendingEnding = true;
          showToast("★ 스탬프 완성! 관람을 마치면 …");
        } else {
          showToast(`★ 관람 스탬프 ${stamps.size}/${TOTAL}`);
        }
        sfxStamp();
      }
    }
  } else {
    promptEl.hidden = true;
  }
}

// ---------- 그리기 ----------

function draw(): void {
  const w = canvas.width;
  const h = canvas.height;
  ctx.fillStyle = "#0b0f1a";
  ctx.fillRect(0, 0, w, h);

  const viewW = w / scale;
  const viewH = h / scale;
  let targetX = player.x - viewW / 2;
  let targetY = player.y - viewH / 2;
  const mapPxW = MAP_W * TILE;
  const mapPxH = MAP_H * TILE;
  targetX = mapPxW <= viewW ? (mapPxW - viewW) / 2 : Math.max(0, Math.min(mapPxW - viewW, targetX));
  targetY = mapPxH <= viewH ? (mapPxH - viewH) / 2 : Math.max(0, Math.min(mapPxH - viewH, targetY));

  if (!cam.initialized) {
    cam.x = targetX;
    cam.y = targetY;
    cam.initialized = true;
  } else {
    // 부드러운 카메라 추적 (선형 보간)
    const k = 1 - Math.pow(0.001, 1 / 60);
    cam.x += (targetX - cam.x) * k;
    cam.y += (targetY - cam.y) * k;
  }

  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(-Math.round(cam.x), -Math.round(cam.y));

  // 타일 (바닥·벽 변형은 좌표 해시로 결정)
  for (let ty = 0; ty < MAP_H; ty++) {
    for (let tx = 0; tx < MAP_W; tx++) {
      const t = rows[ty][tx];
      const hash = (tx * 31 + ty * 17) % 23;

      // 보이드: 쉘 바깥 밤하늘 + 별
      if (t === " ") {
        ctx.fillStyle = "#0a0e18";
        ctx.fillRect(tx * TILE, ty * TILE, TILE, TILE);
        if (hash % 5 === 0) {
          const tw = 0.35 + 0.35 * Math.sin(time * 1.8 + hash);
          ctx.fillStyle = `rgba(220,230,255,${tw})`;
          ctx.fillRect(tx * TILE + (hash % 13), ty * TILE + ((hash * 7) % 13), 1, 1);
        }
        continue;
      }

      let img = tiles[t] ?? tiles["."];
      if (t === ".") {
        if (hash === 3) img = tiles["fA"];
        else if (hash === 11) img = tiles["fB"];
      } else if (t === "#") {
        // 실제 RAIM처럼 패널마다 이음새가 다르다
        img = hash % 3 === 0 ? tiles["#B"] : hash % 3 === 1 ? tiles["#C"] : tiles["#"];
      }
      if (t !== "." && t !== "#") ctx.drawImage(tiles["."], tx * TILE, ty * TILE);
      ctx.drawImage(img, tx * TILE, ty * TILE);
    }
  }

  // 중앙 전시 터널을 감싸는 동심원 링 — 구형 건물의 순환 동선 모티브
  {
    const [hx, hy] = HALL_CENTER;
    ctx.strokeStyle = "rgba(150,170,220,0.06)";
    ctx.lineWidth = 1;
    for (const r of [3.2, 5.4, 7.6]) {
      ctx.beginPath();
      ctx.arc(hx, hy, r * TILE, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // 천장 조명 빛 웅덩이
  for (const [ltx, lty] of LIGHT_POOLS) {
    const cx = (ltx + 0.5) * TILE;
    const cy = (lty + 0.5) * TILE;
    const pulse = 0.05 + Math.sin(time * 1.4 + ltx * 2.1) * 0.012;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, TILE * 2.4);
    g.addColorStop(0, `rgba(255, 236, 180, ${pulse})`);
    g.addColorStop(1, "rgba(255, 236, 180, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(cx - TILE * 2.4, cy - TILE * 2.4, TILE * 4.8, TILE * 4.8);
  }

  // 전시대 뒤에 걸린 컬러 배너 (상단 아치 전시대)
  for (const p of PLACEMENTS) {
    const banner = bannerSprites.get(p.exhibit.id);
    if (!banner) continue;
    ctx.drawImage(banner, (p.tx + 1) * TILE - 7, p.ty * TILE - 26);
  }

  // y 정렬 painter's algorithm — 전시대·NPC·플레이어
  type Drawable = { y: number; render: () => void };
  const drawables: Drawable[] = [];

  for (const p of PLACEMENTS) {
    if (p.kind !== "pedestal") continue;
    const sprite = pedestalSprites.get(p.exhibit.id)!;
    const px = p.tx * TILE;
    const py = p.ty * TILE;
    const bob = Math.sin(time * 2 + p.tx) * 1.5;
    const viewed = stamps.has(p.exhibit.id);
    drawables.push({
      y: py + TILE * 2,
      render: () => {
        // 전시 컬러 광채
        const gx = px + TILE;
        const gy = py + TILE + 4;
        const glow = 0.16 + Math.sin(time * 2.2 + p.ty) * 0.05;
        const g = ctx.createRadialGradient(gx, gy, 2, gx, gy, TILE * 1.8);
        g.addColorStop(0, hexWithAlpha(p.exhibit.color, glow));
        g.addColorStop(1, hexWithAlpha(p.exhibit.color, 0));
        ctx.fillStyle = g;
        ctx.fillRect(gx - TILE * 1.8, gy - TILE * 1.8, TILE * 3.6, TILE * 3.6);

        ctx.drawImage(sprite, px, py + bob);
        ctx.font = "8px Galmuri9, monospace";
        ctx.textAlign = "center";
        ctx.fillStyle = p.exhibit.color;
        ctx.fillText(p.exhibit.no, px + TILE, py - 4 + bob);
        if (viewed) {
          ctx.fillStyle = "#ffd84d";
          ctx.fillText("★", px + TILE + 12, py - 4 + bob);
        }
      },
    });
  }

  for (const npc of npcs) {
    const frame = npc.moving ? (Math.floor(npc.animTime * 8) % 2) : 0;
    const sprite = npc.sprites[npc.dir][frame];
    drawables.push({
      y: npc.y,
      render: () => {
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.fillRect(npc.x - 5, npc.y - 2, 10, 3);
        ctx.drawImage(sprite, Math.round(npc.x - sprite.width / 2), Math.round(npc.y - sprite.height));
      },
    });
  }

  const frame = player.moving ? (Math.floor(player.animTime * 8) % 2) : 0;
  const sprite = playerSprites[player.dir][frame];
  drawables.push({
    y: player.y,
    render: () => {
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(player.x - 5, player.y - 2, 10, 3);
      ctx.drawImage(sprite, Math.round(player.x - sprite.width / 2), Math.round(player.y - sprite.height));
    },
  });

  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.render();

  worldFx.draw(ctx);

  // 데스크·입구 라벨
  ctx.font = "8px Galmuri9, monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "#9db4ff";
  ctx.fillText("INFO", 16 * TILE, 14 * TILE - 6);
  ctx.fillStyle = "rgba(232,223,198,0.5)";
  ctx.fillText("R A I M", 16 * TILE, 19.8 * TILE);

  ctx.restore();

  // 비네트
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.45, w / 2, h / 2, Math.max(w, h) * 0.75);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(0,0,0,0.35)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);

  // 스크린 파티클 (색종이) — dpr 보정 없이 윈도 좌표 기준
  const dpr = canvas.width / window.innerWidth;
  ctx.save();
  ctx.scale(dpr, dpr);
  screenFx.draw(ctx);
  ctx.restore();
}

function hexWithAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${Math.max(0, alpha)})`;
}

// ---------- 인트로 아트: 구형 쉘 건물 (RAIM 모티브) ----------

function drawIntroArt(): void {
  const c = document.getElementById("intro-art") as HTMLCanvasElement | null;
  if (!c) return;
  const g = c.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  const W = c.width;
  const H = c.height;

  // 밤하늘 + 별
  g.fillStyle = "#0d1322";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) {
    const sx = (i * 37 + 11) % W;
    const sy = (i * 23 + 5) % 60;
    g.fillStyle = i % 3 === 0 ? "rgba(220,230,255,0.9)" : "rgba(220,230,255,0.4)";
    g.fillRect(sx, sy, 1, 1);
  }

  // 지면
  g.fillStyle = "#131a2b";
  g.fillRect(0, 68, W, H - 68);
  g.fillStyle = "rgba(0,0,0,0.5)";
  g.beginPath();
  g.ellipse(60, 70, 34, 5, 0, 0, Math.PI * 2);
  g.fill();

  // 구형 쉘 — 샴페인 메탈
  const grad = g.createRadialGradient(50, 26, 5, 60, 40, 36);
  grad.addColorStop(0, "#f4ecd6");
  grad.addColorStop(0.55, "#c9bda0");
  grad.addColorStop(1, "#7d7359");
  g.fillStyle = grad;
  g.beginPath();
  g.arc(60, 40, 31, 0, Math.PI * 2);
  g.fill();

  // 이중곡면 패널 이음새 — 위도·경도 아크
  g.strokeStyle = "rgba(90,82,64,0.45)";
  g.lineWidth = 1;
  for (const ry of [8, 17, 25]) {
    g.beginPath();
    g.ellipse(60, 40, 30, ry, 0, 0, Math.PI * 2);
    g.stroke();
  }
  for (const rx of [10, 20]) {
    g.beginPath();
    g.ellipse(60, 40, rx, 30, 0, 0, Math.PI * 2);
    g.stroke();
  }

  // 하늘 반사 하이라이트
  g.strokeStyle = "rgba(210,225,255,0.5)";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(60, 40, 26, Math.PI * 1.15, Math.PI * 1.55);
  g.stroke();

  // 입구
  g.fillStyle = "#10141f";
  g.fillRect(54, 60, 12, 11);
  g.fillStyle = "rgba(91,124,255,0.8)";
  g.fillRect(54, 60, 12, 1);
}

// ---------- 루프 ----------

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
  document.getElementById("intro")!.classList.add("hidden");
  initAudio();
  started = true;
}

// ---------- 배선 ----------

initInput(() => {
  if (isPanelOpen()) closePanel();
  else if (!endingEl.hidden) endingEl.hidden = true;
});
initPanel();
setOnPanelClose(() => {
  sfxClose();
  if (pendingEnding) {
    pendingEnding = false;
    showEnding();
  }
});
document.getElementById("ending-close")!.addEventListener("click", () => {
  endingEl.hidden = true;
});

if ("ontouchstart" in window) {
  initTouch();
  document.getElementById("hud-hint")!.textContent = "조이스틱 이동 · E 버튼 관람";
}

setMuted(localStorage.getItem("gw-muted") === "1");
muteBtn.classList.toggle("muted", isMuted());
muteBtn.addEventListener("click", () => {
  setMuted(!isMuted());
  localStorage.setItem("gw-muted", isMuted() ? "1" : "0");
  muteBtn.classList.toggle("muted", isMuted());
});

document.getElementById("intro-start")!.addEventListener("click", start);
window.addEventListener("keydown", () => {
  if (!started) start();
});

updateProgress();
drawIntroArt();
document.fonts?.ready.then(() => {
  if (started) draw();
});
requestAnimationFrame(loop);
