// 키보드 + 터치 조이스틱 입력을 (dx, dy) 벡터와 interact 신호로 통합한다.

export type InputState = {
  dx: number;
  dy: number;
  interactPressed: boolean; // 이번 프레임에 눌렸는지 (edge)
};

const keys = new Set<string>();
let interactQueued = false;
let joyDX = 0;
let joyDY = 0;

const MOVE_KEYS: Record<string, [number, number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  KeyW: [0, -1],
  KeyS: [0, 1],
  KeyA: [-1, 0],
  KeyD: [1, 0],
};

export function initInput(onEscape: () => void): void {
  window.addEventListener("keydown", (e) => {
    if (e.code in MOVE_KEYS) {
      keys.add(e.code);
      e.preventDefault();
    } else if (e.code === "KeyE" || e.code === "Enter" || e.code === "Space") {
      interactQueued = true;
      e.preventDefault();
    } else if (e.code === "Escape") {
      onEscape();
    }
  });
  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.addEventListener("blur", () => keys.clear());
}

export function initTouch(): void {
  const ui = document.getElementById("touch-ui")!;
  const stick = document.getElementById("joystick")!;
  const knob = document.getElementById("joystick-knob")!;
  const btn = document.getElementById("touch-interact")!;
  ui.hidden = false;

  let active = false;

  const updateFromTouch = (t: Touch) => {
    const rect = stick.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const max = rect.width / 2;
    let dx = (t.clientX - cx) / max;
    let dy = (t.clientY - cy) / max;
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }
    joyDX = Math.abs(dx) > 0.25 ? dx : 0;
    joyDY = Math.abs(dy) > 0.25 ? dy : 0;
    knob.style.transform = `translate(calc(-50% + ${dx * max * 0.5}px), calc(-50% + ${dy * max * 0.5}px))`;
  };

  stick.addEventListener("touchstart", (e) => {
    active = true;
    updateFromTouch(e.touches[0]);
    e.preventDefault();
  });
  stick.addEventListener("touchmove", (e) => {
    if (active) updateFromTouch(e.touches[0]);
    e.preventDefault();
  });
  const end = () => {
    active = false;
    joyDX = 0;
    joyDY = 0;
    knob.style.transform = "translate(-50%, -50%)";
  };
  stick.addEventListener("touchend", end);
  stick.addEventListener("touchcancel", end);

  btn.addEventListener("touchstart", (e) => {
    interactQueued = true;
    e.preventDefault();
  });
  btn.addEventListener("click", () => {
    interactQueued = true;
  });
}

export function readInput(): InputState {
  let dx = 0;
  let dy = 0;
  for (const code of keys) {
    const v = MOVE_KEYS[code];
    if (v) {
      dx += v[0];
      dy += v[1];
    }
  }
  dx += joyDX;
  dy += joyDY;
  const len = Math.hypot(dx, dy);
  if (len > 1) {
    dx /= len;
    dy /= len;
  }
  const interactPressed = interactQueued;
  interactQueued = false;
  return { dx, dy, interactPressed };
}
