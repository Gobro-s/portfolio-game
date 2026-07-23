import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { exhibits, infoDesk, aiLab, type Exhibit } from "./data/content";
import { initInput, initTouch, readInput } from "./game/input";
import { initPanel, isPanelOpen, openPanel, closePanel, setOnPanelClose } from "./ui/panel";
import { Particles } from "./game/particles";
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
import {
  buildMuseum,
  buildPod,
  buildRobot,
  buildDrone,
  buildLabel,
  buildStarSprite,
  type Pod,
} from "./game/world";

// ---------- DOM ----------

const canvas = document.getElementById("game") as HTMLCanvasElement;
const fxCanvas = document.getElementById("fx") as HTMLCanvasElement;
const fxCtx = fxCanvas.getContext("2d")!;
const promptEl = document.getElementById("prompt")!;
const toastEl = document.getElementById("toast")!;
const progressEl = document.getElementById("hud-progress")!;
const endingEl = document.getElementById("ending")!;
const muteBtn = document.getElementById("mute-btn")!;

// ---------- 씬 ----------

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0f1a);
scene.fog = new THREE.Fog(0x0b0f1a, 42, 110);

// 금속 재질이 반사할 은은한 환경광 — 이게 없으면 메탈은 검게 나온다
{
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;
}

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);

scene.add(new THREE.HemisphereLight(0x7788bb, 0x0c101c, 0.8));

const moon = new THREE.DirectionalLight(0x9db4e8, 1.05);
moon.position.set(18, 28, 12);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
moon.shadow.camera.left = -34;
moon.shadow.camera.right = 34;
moon.shadow.camera.top = 34;
moon.shadow.camera.bottom = -34;
scene.add(moon);

// 바닥 광장
const ground = new THREE.Mesh(
  new THREE.CircleGeometry(70, 48),
  new THREE.MeshStandardMaterial({ color: 0x141a2c, roughness: 1 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// 순환 동선 링 (RAIM의 곡면 순환 모티브)
for (const [rIn, rOut, opacity] of [
  [8.0, 8.14, 0.5],
  [13.0, 13.12, 0.4],
  [18.0, 18.1, 0.3],
] as const) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(rIn, rOut, 96),
    new THREE.MeshBasicMaterial({ color: 0x3a4f8f, transparent: true, opacity }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.02;
  scene.add(ring);
}

// 입구 카펫 런너
const runner = new THREE.Mesh(
  new THREE.PlaneGeometry(3, 24),
  new THREE.MeshStandardMaterial({ color: 0x26335c, roughness: 0.95 }),
);
runner.rotation.x = -Math.PI / 2;
runner.position.set(0, 0.015, 5);
runner.receiveShadow = true;
scene.add(runner);

// 별
{
  const positions: number[] = [];
  for (let i = 0; i < 600; i++) {
    const r = 90 + Math.random() * 50;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.48;
    positions.push(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi),
      r * Math.sin(phi) * Math.sin(theta),
    );
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const stars = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      color: 0xdde6ff,
      size: 1.6,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.8,
    }),
  );
  scene.add(stars);
}

// 과학관 본관 (북쪽)
const MUSEUM_POS = new THREE.Vector3(0, 0, -16);
const museum = buildMuseum();
museum.position.copy(MUSEUM_POS);
scene.add(museum);

// ---------- 전시 포드 ----------

type Spot = {
  exhibit: Exhibit;
  x: number;
  z: number;
  pod: Pod | null; // 안내 데스크(입구)는 포드 없음
  interactR: number;
};

const byId = (id: string) => exhibits.find((e) => e.id === id)!;

const SPOTS: Spot[] = [
  { exhibit: byId("open-the-door"), x: -10.5, z: 5.5, pod: buildPod(byId("open-the-door").color), interactR: 4.2 },
  { exhibit: byId("haruman"), x: -12.5, z: -4.5, pod: buildPod(byId("haruman").color), interactR: 4.2 },
  { exhibit: byId("voda"), x: 10.5, z: 5.5, pod: buildPod(byId("voda").color), interactR: 4.2 },
  { exhibit: byId("raim"), x: 12.5, z: -4.5, pod: buildPod(byId("raim").color), interactR: 4.2 },
  { exhibit: byId("robotics-reservation"), x: 0, z: 10.5, pod: buildPod(byId("robotics-reservation").color), interactR: 4.2 },
  { exhibit: aiLab, x: 0, z: 0, pod: buildPod(aiLab.color), interactR: 4.2 },
  { exhibit: infoDesk, x: 0, z: -6.2, pod: null, interactR: 5.0 },
];

for (const s of SPOTS) {
  if (s.pod) {
    s.pod.group.position.set(s.x, 0, s.z);
    scene.add(s.pod.group);
  }
}

// 라벨은 픽셀 폰트 로딩 후에 그린다
void document.fonts?.ready.then(() => {
  for (const s of SPOTS) {
    if (s.pod) {
      const label = buildLabel(s.exhibit.no, s.exhibit.color);
      label.position.set(0, 4.1, 0);
      s.pod.group.add(label);
    }
  }
  const info = buildLabel("INFO", "#9db4ff");
  info.position.set(0, 5.6, 7.6);
  museum.add(info);
  refreshStars();
});

// ---------- 플레이어 ----------

const robot = buildRobot();
robot.position.set(0, 0, 17);
robot.rotation.y = Math.PI; // 북쪽(-z)을 보고 시작
scene.add(robot);

const SPEED = 9;
let heading = Math.PI;

// 충돌: 원형 장애물
const OBSTACLES: { x: number; z: number; r: number }[] = [
  { x: MUSEUM_POS.x, z: MUSEUM_POS.z, r: 10.4 },
  ...SPOTS.filter((s) => s.pod).map((s) => ({ x: s.x, z: s.z, r: 1.9 })),
];
const PLAZA_R = 27;

// ---------- 드론 ----------

const drones = [0x7fd8c6, 0xe8965c, 0xd886d8].map((color, i) => {
  const g = buildDrone(color);
  const angle = (i / 3) * Math.PI * 2;
  return {
    group: g,
    target: new THREE.Vector3(Math.cos(angle) * 12, 0, Math.sin(angle) * 12),
    pos: new THREE.Vector3(Math.cos(angle) * 16, 0, Math.sin(angle) * 16),
    timer: 2 + i,
    bobPhase: i * 2.1,
  };
});
for (const d of drones) scene.add(d.group);

// ---------- 상태 ----------

const TOTAL = SPOTS.length;
const stamps = new Set<string>(JSON.parse(localStorage.getItem("gw-stamps") ?? "[]") as string[]);
let ended = localStorage.getItem("gw-ended") === "1";
let pendingEnding = false;
let started = false;
let time = 0;
let toastTimer = 0;
let stepTimer = 0;

const screenFx = new Particles();

function updateProgress(): void {
  progressEl.textContent = `★ ${stamps.size}/${TOTAL}`;
}

function refreshStars(): void {
  for (const s of SPOTS) {
    if (s.pod && stamps.has(s.exhibit.id) && !s.pod.star) {
      const star = buildStarSprite();
      star.position.set(0, 5.1, 0);
      star.scale.set(2.2, 0.55, 1);
      s.pod.star = star;
      s.pod.group.add(star);
    }
  }
}

function showToast(text: string): void {
  toastEl.textContent = text;
  toastEl.hidden = true;
  void toastEl.offsetWidth;
  toastEl.hidden = false;
  toastTimer = 1.8;
}

function showEnding(): void {
  endingEl.hidden = false;
  sfxFanfare();
  screenFx.confetti(window.innerWidth, window.innerHeight, [
    "#ffd84d",
    "#5b7cff",
    "#7fd8c6",
    "#e8965c",
    "#d886d8",
    "#eef1f8",
  ]);
  localStorage.setItem("gw-ended", "1");
  ended = true;
}

// ---------- 후처리(블룸) ----------
// 톤매핑·환경맵·포그는 위에서 이미 켜져 있고, 유일하게 빠져 있던 게 블룸이다.
// emissive 크리스탈·게이트·로봇 바이저/팁이 실제로 "번져 빛나" 보이게 하는 핵심.
// RenderPass → Bloom → OutputPass 순서는 three.js 공식 unreal-bloom 예제 그대로다
// (톤매핑·색공간 변환은 마지막 OutputPass가 renderer.toneMapping을 읽어 처리).
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
// ponytail: 밝기 튜닝 3값 — 강도·번짐반경·문턱. 너무 뿌옇게 번지면 strength↓ 또는 threshold↑.
const bloom = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  0.75, // strength
  0.5, // radius
  0.72, // threshold — 이 밝기 위 픽셀만 번진다(어두운 밤 배경은 그대로 유지)
);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- 크기 ----------

function resize(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  fxCanvas.width = w;
  fxCanvas.height = h;
}
window.addEventListener("resize", resize);
resize();

// ---------- 업데이트 ----------

const CAM_OFFSET = new THREE.Vector3(0, 9.5, 11.5);
const camTarget = new THREE.Vector3();
let camInitialized = false;

function shortestAngle(a: number, b: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function update(dt: number): void {
  time += dt;
  screenFx.update(dt);

  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) toastEl.hidden = true;
  }

  // 포드 크리스탈 애니메이션
  for (const s of SPOTS) {
    if (!s.pod) continue;
    s.pod.crystal.rotation.y += dt * 0.9;
    s.pod.crystal.position.y = 2.4 + Math.sin(time * 1.6 + s.x) * 0.18;
    s.pod.light.intensity = 24 + Math.sin(time * 2.1 + s.z) * 5;
    if (s.pod.star) s.pod.star.position.y = 5.1 + Math.sin(time * 2 + s.x) * 0.1;
  }

  // 본관이 천천히 숨쉬듯 회전
  museum.rotation.y += dt * 0.02;

  // 드론
  for (const d of drones) {
    d.timer -= dt;
    if (d.timer <= 0 || d.pos.distanceTo(d.target) < 1) {
      const a = Math.random() * Math.PI * 2;
      const r = 8 + Math.random() * 14;
      d.target.set(Math.cos(a) * r, 0, Math.sin(a) * r + 2);
      d.timer = 4 + Math.random() * 4;
    }
    const dir = d.target.clone().sub(d.pos);
    dir.y = 0;
    if (dir.lengthSq() > 0.01) {
      dir.normalize();
      d.pos.addScaledVector(dir, dt * 2.2);
      d.group.rotation.y = Math.atan2(dir.x, dir.z);
    }
    d.group.position.set(d.pos.x, 2.6 + Math.sin(time * 1.8 + d.bobPhase) * 0.25, d.pos.z);
  }

  const uiBlocked = isPanelOpen() || !endingEl.hidden || !started;
  let moving = false;

  if (!uiBlocked) {
    const input = readInput();
    const mx = input.dx;
    const mz = input.dy;
    moving = mx !== 0 || mz !== 0;

    if (moving) {
      robot.position.x += mx * SPEED * dt;
      robot.position.z += mz * SPEED * dt;

      // 원형 장애물 밀어내기
      for (const o of OBSTACLES) {
        const dx = robot.position.x - o.x;
        const dz = robot.position.z - o.z;
        const dist = Math.hypot(dx, dz);
        if (dist < o.r && dist > 0.0001) {
          const push = o.r / dist;
          robot.position.x = o.x + dx * push;
          robot.position.z = o.z + dz * push;
        }
      }
      // 광장 경계
      const len = Math.hypot(robot.position.x, robot.position.z);
      if (len > PLAZA_R) {
        robot.position.x *= PLAZA_R / len;
        robot.position.z *= PLAZA_R / len;
      }

      const target = Math.atan2(mx, mz);
      heading += shortestAngle(heading, target) * Math.min(1, dt * 12);
      robot.rotation.y = heading;

      stepTimer -= dt;
      if (stepTimer <= 0) {
        sfxStep();
        stepTimer = 0.24;
      }
    }

    robot.position.y = moving ? Math.abs(Math.sin(time * 11)) * 0.06 : 0;

    // 상호작용
    let best: Spot | null = null;
    let bestDist = Infinity;
    for (const s of SPOTS) {
      const dist = Math.hypot(robot.position.x - s.x, robot.position.z - s.z);
      if (dist < s.interactR && dist < bestDist) {
        best = s;
        bestDist = dist;
      }
    }
    if (best) {
      if (promptEl.hidden) promptEl.hidden = false;
      promptEl.textContent = `${best.exhibit.name} 관람하기 [E]`;
      if (input.interactPressed) {
        openPanel(best.exhibit);
        sfxOpen();
        if (!stamps.has(best.exhibit.id)) {
          stamps.add(best.exhibit.id);
          localStorage.setItem("gw-stamps", JSON.stringify([...stamps]));
          updateProgress();
          refreshStars();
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
  } else {
    promptEl.hidden = true;
  }

  // 카메라
  if (!started) {
    // 인트로: 본관 주위를 천천히 도는 시네마틱
    const a = time * 0.1;
    camTarget.set(Math.sin(a) * 26, 11, Math.cos(a) * 26 - 2);
    camera.position.lerp(camTarget, camInitialized ? 1 - Math.pow(0.005, dt) : 1);
    camInitialized = true;
    camera.lookAt(MUSEUM_POS.x, 6, MUSEUM_POS.z + 6);
  } else {
    camTarget.copy(robot.position).add(CAM_OFFSET);
    camera.position.lerp(camTarget, 1 - Math.pow(0.001, dt));
    camera.lookAt(robot.position.x, 1.4, robot.position.z);
  }

  composer.render();

  // 색종이 오버레이
  fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  if (screenFx.list.length > 0) screenFx.draw(fxCtx);
}

// ---------- 루프 ----------

let last = performance.now();
function loop(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  update(dt);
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
refreshStars();
requestAnimationFrame(loop);
