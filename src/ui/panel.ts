import type { Exhibit } from "../data/content";

// 전시 관람 패널 — HTML 오버레이. 열려 있는 동안 게임 이동은 멈춘다.

const backdrop = () => document.getElementById("panel-backdrop")!;
const panel = () => document.getElementById("panel")!;

let open = false;
let onCloseCb: (() => void) | null = null;

export function setOnPanelClose(cb: () => void): void {
  onCloseCb = cb;
}

export function isPanelOpen(): boolean {
  return open;
}

export function openPanel(ex: Exhibit): void {
  const el = panel();
  el.style.setProperty("--panel-accent", ex.color);
  el.innerHTML = "";

  const no = document.createElement("p");
  no.className = "panel-no";
  no.textContent = `EXHIBIT ${ex.no}`;
  el.appendChild(no);

  const h2 = document.createElement("h2");
  h2.textContent = ex.name;
  el.appendChild(h2);

  const tagline = document.createElement("p");
  tagline.className = "panel-tagline";
  tagline.textContent = ex.tagline;
  el.appendChild(tagline);

  const meta = document.createElement("div");
  meta.className = "panel-meta";
  const period = document.createElement("span");
  period.textContent = ex.period;
  const role = document.createElement("span");
  role.textContent = ex.role;
  meta.append(period, role);
  el.appendChild(meta);

  const ul = document.createElement("ul");
  for (const line of ex.lines) {
    const li = document.createElement("li");
    li.textContent = line;
    ul.appendChild(li);
  }
  el.appendChild(ul);

  if (ex.links.length > 0) {
    const links = document.createElement("div");
    links.className = "panel-links";
    for (const link of ex.links) {
      const a = document.createElement("a");
      a.href = link.href;
      a.target = "_blank";
      a.rel = "noreferrer";
      a.textContent = `${link.label} ↗`;
      links.appendChild(a);
    }
    el.appendChild(links);
  }

  const close = document.createElement("button");
  close.className = "panel-close";
  close.type = "button";
  close.textContent = "관람 마치기 (ESC)";
  close.addEventListener("click", closePanel);
  el.appendChild(close);

  backdrop().hidden = false;
  open = true;
}

export function closePanel(): void {
  if (!open) return;
  backdrop().hidden = true;
  open = false;
  onCloseCb?.();
}

export function initPanel(): void {
  backdrop().addEventListener("click", (e) => {
    if (e.target === backdrop()) closePanel();
  });
}
