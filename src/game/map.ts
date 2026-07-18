import { TILE } from "./sprites";
import { exhibits, infoDesk, aiLab, type Exhibit } from "../data/content";

// '#' 벽, '.' 바닥, ',' 카펫, 'p' 화분(충돌), 'D' 데스크(충돌)
// 전시대는 아래 PLACEMENTS에서 타일 좌표로 배치한다(2x2 충돌).
const ROWS = [
  "##############################",
  "#............................#",
  "#............................#",
  "#............................#",
  "#..p......................p..#",
  "#............................#",
  "#............................#",
  "#.............,,.............#",
  "#.............,,.............#",
  "#............................#",
  "#............................#",
  "#............................#",
  "#.............,,.............#",
  "#.............,,.............#",
  "#..p.......DDDDDDDD.......p..#",
  "#..........D......D..........#",
  "#.............,,.............#",
  "#.............,,.............#",
  "#.............,,.............#",
  "##############,,##############",
];

export const MAP_W = ROWS[0].length;
export const MAP_H = ROWS.length;

export function tileAt(tx: number, ty: number): string {
  if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return "#";
  return ROWS[ty][tx];
}

export const rows = ROWS;

export type Interactable = {
  exhibit: Exhibit;
  tx: number; // 전시대 왼쪽 위 타일 좌표 (2x2 점유)
  ty: number;
  kind: "pedestal" | "desk";
};

// 전시대 배치: 위쪽 3개(02·03·04 시대순), 중단 양쪽(05·06), 중앙(AI 실험실)
export const PLACEMENTS: Interactable[] = [
  { exhibit: exhibits.find((e) => e.id === "open-the-door")!, tx: 5, ty: 2, kind: "pedestal" },
  { exhibit: exhibits.find((e) => e.id === "haruman")!, tx: 14, ty: 2, kind: "pedestal" },
  { exhibit: exhibits.find((e) => e.id === "voda")!, tx: 23, ty: 2, kind: "pedestal" },
  { exhibit: exhibits.find((e) => e.id === "raim")!, tx: 5, ty: 9, kind: "pedestal" },
  { exhibit: exhibits.find((e) => e.id === "robotics-reservation")!, tx: 23, ty: 9, kind: "pedestal" },
  { exhibit: aiLab, tx: 14, ty: 9, kind: "pedestal" },
  { exhibit: infoDesk, tx: 13, ty: 14, kind: "desk" },
];

// 천장 조명이 바닥에 드리우는 빛 웅덩이 (타일 좌표 중심)
export const LIGHT_POOLS: [number, number][] = [
  [8, 5],
  [15, 5],
  [22, 5],
  [8, 12],
  [22, 12],
  [15, 17],
];

function pedestalSolid(tx: number, ty: number): boolean {
  return PLACEMENTS.some(
    (p) => p.kind === "pedestal" && tx >= p.tx && tx < p.tx + 2 && ty >= p.ty && ty < p.ty + 2,
  );
}

export function isSolidTile(tx: number, ty: number): boolean {
  const t = tileAt(tx, ty);
  if (t === "#" || t === "p" || t === "D") return true;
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
    const w = p.kind === "desk" ? 8 : 2;
    const objX = (p.tx + (p.kind === "desk" ? 2 : 1)) * TILE;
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
