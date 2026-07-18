import { TILE, buildRobotSprites, npcPalette, type Dir } from "./sprites";
import { canMove } from "./map";

// 과학관을 어슬렁거리는 관람객 로봇들 — 걷다 멈추다를 반복하고,
// 막히면 방향을 바꾼다. 플레이어와는 충돌하지 않는다(길막 방지).

const DIRS: [Dir, number, number][] = [
  ["down", 0, 1],
  ["up", 0, -1],
  ["left", -1, 0],
  ["right", 1, 0],
];

export type Npc = {
  x: number;
  y: number;
  dir: Dir;
  dx: number;
  dy: number;
  moving: boolean;
  timer: number;
  speed: number;
  animTime: number;
  sprites: Record<Dir, HTMLCanvasElement[]>;
};

const PALETTES = [
  npcPalette("#4fc9a8", "#2f9c7e", "#d8fff2"), // 틸
  npcPalette("#e8965c", "#c76e35", "#ffe8d0"), // 오렌지
  npcPalette("#d886d8", "#a95fae", "#ffe0ff"), // 핑크
  npcPalette("#9aa6bd", "#6d7890", "#e8ecf5"), // 그레이
];

const SPAWNS: [number, number][] = [
  [10, 7],
  [21, 7],
  [10, 13],
  [21, 13],
];

export function createNpcs(): Npc[] {
  return SPAWNS.map(([tx, ty], i) => ({
    x: (tx + 0.5) * TILE,
    y: (ty + 0.5) * TILE,
    dir: "down" as Dir,
    dx: 0,
    dy: 0,
    moving: false,
    timer: 0.5 + Math.random() * 1.5,
    speed: 26 + Math.random() * 14,
    animTime: 0,
    sprites: buildRobotSprites(PALETTES[i % PALETTES.length]),
  }));
}

const HIT_W = 10;
const HIT_H = 7;

export function updateNpc(npc: Npc, dt: number): void {
  npc.timer -= dt;
  if (npc.timer <= 0) {
    if (npc.moving || Math.random() < 0.35) {
      // 멈춰서 구경
      npc.moving = false;
      npc.dx = 0;
      npc.dy = 0;
      npc.timer = 0.8 + Math.random() * 2.2;
    } else {
      const [dir, dx, dy] = DIRS[Math.floor(Math.random() * DIRS.length)];
      npc.moving = true;
      npc.dir = dir;
      npc.dx = dx;
      npc.dy = dy;
      npc.timer = 0.5 + Math.random() * 1.3;
    }
  }

  if (npc.moving) {
    npc.animTime += dt;
    const vx = npc.dx * npc.speed * dt;
    const vy = npc.dy * npc.speed * dt;
    const hx = npc.x - HIT_W / 2;
    const hy = npc.y - HIT_H;
    if (canMove(hx + vx, hy + vy, HIT_W, HIT_H)) {
      npc.x += vx;
      npc.y += vy;
    } else {
      // 막힘 — 즉시 행동 재선택
      npc.timer = 0;
    }
  }
}
