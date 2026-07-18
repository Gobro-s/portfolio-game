// 단순 파티클 시스템 — 월드 공간(홀로그램 반짝임, 걷기 먼지)과
// 스크린 공간(엔딩 색종이) 양쪽에서 재사용한다.

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
};

export class Particles {
  list: Particle[] = [];

  spawn(p: Omit<Particle, "life"> & { life?: number }): void {
    this.list.push({ ...p, life: p.life ?? p.maxLife });
  }

  sparkle(x: number, y: number, color: string): void {
    this.spawn({
      x: x + (Math.random() - 0.5) * 10,
      y,
      vx: (Math.random() - 0.5) * 3,
      vy: -6 - Math.random() * 8,
      maxLife: 0.9 + Math.random() * 0.5,
      size: Math.random() < 0.3 ? 2 : 1,
      color,
      gravity: 0,
    });
  }

  dust(x: number, y: number): void {
    this.spawn({
      x: x + (Math.random() - 0.5) * 6,
      y: y - 1,
      vx: (Math.random() - 0.5) * 8,
      vy: -3 - Math.random() * 4,
      maxLife: 0.35 + Math.random() * 0.2,
      size: 1,
      color: "rgba(180,190,215,0.5)",
      gravity: 10,
    });
  }

  confetti(w: number, h: number, colors: string[]): void {
    for (let i = 0; i < 90; i++) {
      this.spawn({
        x: Math.random() * w,
        y: -10 - Math.random() * h * 0.4,
        vx: (Math.random() - 0.5) * 60,
        vy: 60 + Math.random() * 90,
        maxLife: 3 + Math.random() * 2,
        size: 2 + Math.floor(Math.random() * 3),
        color: colors[i % colors.length],
        gravity: 25,
      });
    }
  }

  update(dt: number): void {
    for (const p of this.list) {
      p.life -= dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.list = this.list.filter((p) => p.life > 0);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    for (const p of this.list) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.6)));
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }
}
