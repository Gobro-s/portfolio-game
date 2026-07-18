// 모든 그래픽은 코드로 그린다 — 외부 에셋 없음.
// 문자열 픽셀 아트: 각 문자가 팔레트의 색 하나, '.'은 투명.

export const TILE = 16;

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function parseSprite(rows: string[], palette: Record<string, string>): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(rows[0].length, rows.length);
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === ".") return;
      const color = palette[ch];
      if (!color) return;
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return c;
}

const ROBOT_PALETTE: Record<string, string> = {
  y: "#ffd84d", // 안테나 라이트
  h: "#cdd6ea", // 머리 메탈
  H: "#8fa0c4", // 머리 음영
  e: "#1b2438", // 눈
  b: "#4d6bff", // 몸체 (코발트)
  B: "#3452d6", // 몸체 음영
  v: "#bfe3ff", // 바이저
  t: "#20283c", // 바퀴
};

// NPC 관람객 로봇 — 몸체 색만 갈아입힌다
export function npcPalette(body: string, shade: string, visor: string): Record<string, string> {
  return { ...ROBOT_PALETTE, b: body, B: shade, v: visor };
}

// 정면 (아래 방향) — 2프레임
const ROBOT_DOWN_0 = [
  "......yy......",
  "......yy......",
  "...hhhhhhhh...",
  "..hhhhhhhhhh..",
  "..heehhhheeh..",
  "..hhhhhhhhhh..",
  "...HHHHHHHH...",
  "..bbbbbbbbbb..",
  ".bbbvvvvvvbbb.",
  ".bbbbbbbbbbbb.",
  "..BBBBBBBBBB..",
  "..tt.tttt.tt..",
  "..tt......tt..",
  "..............",
];
const ROBOT_DOWN_1 = [
  "......yy......",
  "......yy......",
  "...hhhhhhhh...",
  "..hhhhhhhhhh..",
  "..heehhhheeh..",
  "..hhhhhhhhhh..",
  "...HHHHHHHH...",
  "..bbbbbbbbbb..",
  ".bbbvvvvvvbbb.",
  ".bbbbbbbbbbbb.",
  "..BBBBBBBBBB..",
  "..tt.tttt.tt..",
  "...tt....tt...",
  "..............",
];
// 뒷면 (위 방향)
const ROBOT_UP_0 = [
  "......yy......",
  "......yy......",
  "...hhhhhhhh...",
  "..hhhhhhhhhh..",
  "..hhhhhhhhhh..",
  "..hhhhhhhhhh..",
  "...HHHHHHHH...",
  "..bbbbbbbbbb..",
  ".bbBBBBBBBBbb.",
  ".bbbbbbbbbbbb.",
  "..BBBBBBBBBB..",
  "..tt.tttt.tt..",
  "..tt......tt..",
  "..............",
];
const ROBOT_UP_1 = ROBOT_UP_0.map((r, i) =>
  i === 11 ? "..tt.tttt.tt.." : i === 12 ? "...tt....tt..." : r,
);
// 측면 (오른쪽 기준, 왼쪽은 좌우 반전)
const ROBOT_SIDE_0 = [
  "......yy......",
  "......yy......",
  "...hhhhhhhh...",
  "..hhhhhhhhhh..",
  "..hhhhheeheh..",
  "..hhhhhhhhhh..",
  "...HHHHHHHH...",
  "..bbbbbbbbbb..",
  ".bbbbbvvvvbbb.",
  ".bbbbbbbbbbbb.",
  "..BBBBBBBBBB..",
  "..tt.tttt.tt..",
  "..tt......tt..",
  "..............",
];
const ROBOT_SIDE_1 = ROBOT_SIDE_0.map((r, i) =>
  i === 12 ? "...tt....tt..." : r,
);

function flip(c: HTMLCanvasElement): HTMLCanvasElement {
  const [f, ctx] = makeCanvas(c.width, c.height);
  ctx.translate(c.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(c, 0, 0);
  return f;
}

export type Dir = "down" | "up" | "left" | "right";

export function buildRobotSprites(
  palette: Record<string, string> = ROBOT_PALETTE,
): Record<Dir, HTMLCanvasElement[]> {
  const down = [parseSprite(ROBOT_DOWN_0, palette), parseSprite(ROBOT_DOWN_1, palette)];
  const up = [parseSprite(ROBOT_UP_0, palette), parseSprite(ROBOT_UP_1, palette)];
  const right = [parseSprite(ROBOT_SIDE_0, palette), parseSprite(ROBOT_SIDE_1, palette)];
  const left = right.map(flip);
  return { down, up, left, right };
}

export const buildPlayerSprites = () => buildRobotSprites();

// ---------- 타일 ----------

export function buildTiles(): Record<string, HTMLCanvasElement> {
  const tiles: Record<string, HTMLCanvasElement> = {};

  // 바닥: 어두운 체커 + 미세한 점
  {
    const [c, ctx] = makeCanvas(TILE, TILE);
    ctx.fillStyle = "#222a3f";
    ctx.fillRect(0, 0, TILE, TILE);
    ctx.fillStyle = "#252e46";
    ctx.fillRect(0, 0, 8, 8);
    ctx.fillRect(8, 8, 8, 8);
    ctx.fillStyle = "#2b3550";
    ctx.fillRect(3, 3, 1, 1);
    ctx.fillRect(12, 11, 1, 1);
    tiles["."] = c;
  }

  // 바닥 변형 1: 금 간 타일
  {
    const [c, ctx] = makeCanvas(TILE, TILE);
    ctx.drawImage(tiles["."], 0, 0);
    ctx.fillStyle = "#1d2436";
    ctx.fillRect(4, 6, 5, 1);
    ctx.fillRect(8, 7, 1, 4);
    ctx.fillRect(9, 10, 3, 1);
    tiles["fA"] = c;
  }

  // 바닥 변형 2: 환풍 그릴
  {
    const [c, ctx] = makeCanvas(TILE, TILE);
    ctx.drawImage(tiles["."], 0, 0);
    ctx.fillStyle = "#1a2133";
    ctx.fillRect(4, 4, 8, 8);
    ctx.fillStyle = "#2e3a58";
    for (let i = 0; i < 4; i++) ctx.fillRect(5, 5 + i * 2, 6, 1);
    tiles["fB"] = c;
  }

  // 벽: 서울로봇인공지능과학관(RAIM)의 샴페인 메탈 쉘 패널.
  // 실제 건물의 3,422장 패널이 전부 다른 형상인 것처럼, 이음새가 다른 3가지 변형을 만든다.
  const makeShellTile = (seams: [number, number][]): HTMLCanvasElement => {
    const [c, ctx] = makeCanvas(TILE, TILE);
    ctx.fillStyle = "#b9ad93";
    ctx.fillRect(0, 0, TILE, TILE);
    ctx.fillStyle = "#e8dfc6";
    ctx.fillRect(0, 0, TILE, 3);
    ctx.fillStyle = "#cfc3a8";
    ctx.fillRect(0, 3, TILE, 2);
    ctx.fillStyle = "#a3987e";
    ctx.fillRect(0, 10, TILE, 3);
    ctx.fillStyle = "#877d66";
    ctx.fillRect(0, 13, TILE, 1);
    ctx.fillStyle = "#4a4436";
    ctx.fillRect(0, TILE - 2, TILE, 2);
    // 패널 이음새 (변형마다 위치가 다르다)
    ctx.fillStyle = "#8e846c";
    for (const [sx, sy] of seams) {
      ctx.fillRect(sx, sy, 1, TILE - sy - 2);
      ctx.fillRect(0, sy + 3, TILE, 1);
    }
    // 반사 하이라이트 점
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(seams[0][0] + 2, 1, 2, 1);
    return c;
  };
  tiles["#"] = makeShellTile([[5, 5]]);
  tiles["#B"] = makeShellTile([[10, 6]]);
  tiles["#C"] = makeShellTile([[3, 7], [12, 5]]);

  // 카펫: 입구에서 이어지는 코발트 러너
  {
    const [c, ctx] = makeCanvas(TILE, TILE);
    ctx.fillStyle = "#26335c";
    ctx.fillRect(0, 0, TILE, TILE);
    ctx.fillStyle = "#2e3f73";
    ctx.fillRect(1, 1, TILE - 2, TILE - 2);
    ctx.fillStyle = "#3a4f8f";
    ctx.fillRect(3, 3, 2, 2);
    ctx.fillRect(11, 9, 2, 2);
    tiles[","] = c;
  }

  // 화분
  {
    const [c, ctx] = makeCanvas(TILE, TILE);
    ctx.drawImage(tiles["."], 0, 0);
    ctx.fillStyle = "#57402e";
    ctx.fillRect(5, 10, 6, 4);
    ctx.fillStyle = "#6b4f39";
    ctx.fillRect(4, 9, 8, 2);
    ctx.fillStyle = "#3f9e63";
    ctx.fillRect(6, 4, 4, 5);
    ctx.fillRect(4, 6, 2, 3);
    ctx.fillRect(10, 5, 2, 3);
    ctx.fillStyle = "#5cc884";
    ctx.fillRect(7, 3, 2, 3);
    tiles["p"] = c;
  }

  // 안내 데스크 카운터
  {
    const [c, ctx] = makeCanvas(TILE, TILE);
    ctx.fillStyle = "#3a4a7a";
    ctx.fillRect(0, 2, TILE, TILE - 2);
    ctx.fillStyle = "#55699f";
    ctx.fillRect(0, 0, TILE, 4);
    ctx.fillStyle = "#2c3a60";
    ctx.fillRect(0, TILE - 3, TILE, 3);
    tiles["D"] = c;
  }

  return tiles;
}

// 벽에 거는 전시 배너 (프로젝트 컬러)
export function buildBanner(color: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(14, 22);
  ctx.fillStyle = "#4a577a";
  ctx.fillRect(1, 0, 12, 2);
  ctx.fillStyle = color;
  ctx.fillRect(2, 2, 10, 16);
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(2, 2, 10, 3);
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.fillRect(4, 7, 6, 1);
  ctx.fillRect(4, 10, 6, 1);
  ctx.fillRect(4, 13, 4, 1);
  // 제비꼬리
  ctx.clearRect(2, 18, 3, 4);
  ctx.clearRect(9, 18, 3, 4);
  ctx.fillStyle = color;
  ctx.fillRect(2, 18, 3, 2);
  ctx.fillRect(9, 18, 3, 2);
  ctx.fillRect(5, 18, 4, 4);
  return c;
}

// 전시대(2x2 타일)를 전시 컬러로 그린다 — 받침 + 홀로그램 구슬
export function buildPedestal(color: string): HTMLCanvasElement {
  const [c, ctx] = makeCanvas(TILE * 2, TILE * 2);
  // 받침
  ctx.fillStyle = "#39445f";
  ctx.fillRect(6, 20, 20, 8);
  ctx.fillStyle = "#4a577a";
  ctx.fillRect(4, 18, 24, 4);
  ctx.fillStyle = "#2c3550";
  ctx.fillRect(6, 27, 20, 3);
  // 홀로그램 기둥 빛
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = color;
  ctx.fillRect(10, 4, 12, 16);
  ctx.globalAlpha = 1;
  // 구슬
  ctx.fillStyle = color;
  ctx.fillRect(12, 6, 8, 8);
  ctx.fillRect(10, 8, 12, 4);
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.fillRect(13, 7, 2, 2);
  return c;
}
