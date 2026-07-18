import { TILE } from "./sprites";
import { exhibits, infoDesk, aiLab, type Exhibit } from "../data/content";

// 서울로봇인공지능과학관(RAIM, 창동) 모티브 — 구형 쉘 건물의 단면을 타원 홀로 옮겼다.
// 타원 안쪽은 전시 홀, 테두리는 샴페인 메탈 패널 쉘, 그 바깥은 밤하늘(보이드).
// '#' 벽(쉘 패널), '.' 바닥, ',' 카펫 런너, 'p' 화분, 'D' 데스크, ' ' 보이드

export const MAP_W = 32;
export const MAP_H = 21;

const CX = 16;
const CY = 10;
const RX = 14.8;
const RY = 9.6;

export const HALL_CENTER: [number, number] = [CX * TILE, CY * TILE];

function genRows(): string[] {
  const out: string[][] = [];
  for (let y = 0; y < MAP_H; y++) {
    const row: string[] = [];
    for (let x = 0; x < MAP_W; x++) {
      const dx = (x + 0.5 - CX) / RX;
      const dy = (y + 0.5 - CY) / RY;
      const d = dx * dx + dy * dy;
      row.push(d <= 1 ? "." : d <= 1.5 ? "#" : " ");
    }
    out.push(row);
  }
  // 남쪽 입구 통로 — 카펫 런너가 쉘을 뚫고 들어온다
  for (let y = 16; y < MAP_H; y++) {
    for (const x of [15, 16]) out[y][x] = ",";
    for (const x of [14, 17]) {
      if (out[y][x] !== ".") out[y][x] = "#";
    }
  }
  // 안내 데스크 (입구 정면)
  for (let x = 13; x <= 18; x++) out[14][x] = "D";
  out[15][13] = "D";
  out[15][18] = "D";
  // 화분
  for (const [px, py] of [
    [7, 5],
    [24, 5],
    [6, 13],
    [25, 13],
  ] as const) {
    out[py][px] = "p";
  }
  return out.map((r) => r.join(""));
}

const ROWS = genRows();
export const rows = ROWS;

export function tileAt(tx: number, ty: number): string {
  if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return "#";
  return ROWS[ty][tx];
}

export type Interactable = {
  exhibit: Exhibit;
  tx: number; // 전시대 왼쪽 위 타일 좌표 (2x2 점유)
  ty: number;
  kind: "pedestal" | "desk";
};

// 전시대 배치: 상단 아치를 따라 3개(시대순), 중단 양쪽 2개, 중앙 코어(AI 실험실)
export const PLACEMENTS: Interactable[] = [
  { exhibit: exhibits.find((e) => e.id === "open-the-door")!, tx: 8, ty: 3, kind: "pedestal" },
  { exhibit: exhibits.find((e) => e.id === "haruman")!, tx: 15, ty: 2, kind: "pedestal" },
  { exhibit: exhibits.find((e) => e.id === "voda")!, tx: 22, ty: 3, kind: "pedestal" },
  { exhibit: exhibits.find((e) => e.id === "raim")!, tx: 5, ty: 9, kind: "pedestal" },
  { exhibit: exhibits.find((e) => e.id === "robotics-reservation")!, tx: 25, ty: 9, kind: "pedestal" },
  { exhibit: aiLab, tx: 15, ty: 8, kind: "pedestal" },
  { exhibit: infoDesk, tx: 13, ty: 14, kind: "desk" },
];

// 천장 조명이 바닥에 드리우는 빛 웅덩이 (타일 좌표 중심)
export const LIGHT_POOLS: [number, number][] = [
  [9, 5],
  [22, 5],
  [8, 12],
  [23, 12],
  [16, 12],
];

function pedestalSolid(tx: number, ty: number): boolean {
  return PLACEMENTS.some(
    (p) => p.kind === "pedestal" && tx >= p.tx && tx < p.tx + 2 && ty >= p.ty && ty < p.ty + 2,
  );
}

export function isSolidTile(tx: number, ty: number): boolean {
  const t = tileAt(tx, ty);
  if (t === "#" || t === "p" || t === "D" || t === " ") return true;
  return pedestalSolid(tx, ty);
}

// 픽셀 단위 AABB가 지나갈 수 있는지 검사
export function canMove(px: number, py: number, w: number, h: number): boolean {
  const x0 = Math.floor(px / TILE);
  const y0 = Math.floor(py / TILE);
  const x1 = Math.floor((px + w - 1) / TILE);
  const y1 = Math.floor((py + h - 1) / TILE);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      if (isSolidTile(tx, ty)) return false;
    }
  }
  return true;
}

// 플레이어 중심에서 가장 가까운(반경 내) 전시물
export function nearestInteractable(cx: number, cy: number): Interactable | null {
  let best: Interactable | null = null;
  let bestDist = Infinity;
  for (const p of PLACEMENTS) {
    const w = p.kind === "desk" ? 6 : 2;
    const objX = (p.tx + (p.kind === "desk" ? 3 : 1)) * TILE;
    const objY = (p.ty + 1) * TILE;
    const dx = cx - objX;
    const dy = cy - objY;
    const dist = Math.hypot(dx, dy);
    const radius = (w / 2 + 1.6) * TILE;
    if (dist < radius && dist < bestDist) {
      best = p;
      bestDist = dist;
    }
  }
  return best;
}
