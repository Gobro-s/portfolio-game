// WebAudio로 합성하는 칩튠 효과음 — 오디오 파일 없이 전부 코드로 만든다.
// 브라우저 자동재생 정책 때문에 첫 사용자 제스처(입장하기) 후 init된다.

let ctx: AudioContext | null = null;
let muted = false;

export function initAudio(): void {
  if (!ctx) {
    ctx = new AudioContext();
  }
  if (ctx.state === "suspended") void ctx.resume();
}

export function setMuted(m: boolean): void {
  muted = m;
}

export function isMuted(): boolean {
  return muted;
}

type NoteOpts = {
  freq: number;
  start: number; // 초 (ctx.currentTime 기준 오프셋)
  duration: number;
  type?: OscillatorType;
  volume?: number;
  slideTo?: number;
};

function note({ freq, start, duration, type = "square", volume = 0.05, slideTo }: NoteOpts): void {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

// 전시 관람 열기 — 밝은 블립
export function sfxOpen(): void {
  note({ freq: 660, start: 0, duration: 0.07, slideTo: 990 });
  note({ freq: 1320, start: 0.06, duration: 0.09, volume: 0.03 });
}

// 패널 닫기 — 낮은 블립
export function sfxClose(): void {
  note({ freq: 520, start: 0, duration: 0.08, slideTo: 330, volume: 0.035 });
}

// 스탬프 획득 — 짧은 아르페지오
export function sfxStamp(): void {
  const seq = [523, 659, 784];
  seq.forEach((f, i) => note({ freq: f, start: i * 0.07, duration: 0.09, volume: 0.045 }));
}

// 전 전시 관람 완료 — 팡파레
export function sfxFanfare(): void {
  const seq: [number, number][] = [
    [523, 0],
    [659, 0.12],
    [784, 0.24],
    [1047, 0.36],
    [784, 0.52],
    [1047, 0.62],
  ];
  for (const [f, t] of seq) {
    note({ freq: f, start: t, duration: 0.16, volume: 0.05 });
    note({ freq: f / 2, start: t, duration: 0.16, type: "triangle", volume: 0.04 });
  }
}

// 발소리 — 아주 약한 톡톡
export function sfxStep(): void {
  note({ freq: 190 + Math.random() * 30, start: 0, duration: 0.03, type: "triangle", volume: 0.012 });
}
