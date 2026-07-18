import * as THREE from "three";

// 로우폴리 3D 오브젝트 빌더 — 외부 모델·텍스처 없이 기본 지오메트리로 만든다.

// 서울로봇인공지능과학관 모티브: 다면 패널의 구형 쉘
export function buildMuseum(): THREE.Group {
  const g = new THREE.Group();

  const shellGeo = new THREE.IcosahedronGeometry(8, 2);
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xcdbfa0,
    metalness: 0.85,
    roughness: 0.32,
    flatShading: true,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.position.y = 7.2;
  shell.castShadow = true;
  g.add(shell);

  // 패널 이음새 느낌의 와이어프레임
  const wire = new THREE.LineSegments(
    new THREE.EdgesGeometry(shellGeo, 12),
    new THREE.LineBasicMaterial({ color: 0x8a7d5f, transparent: true, opacity: 0.35 }),
  );
  wire.position.y = 7.2;
  g.add(wire);

  // 받침 링
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(6.2, 7.2, 1.6, 24),
    new THREE.MeshStandardMaterial({ color: 0x1c2438, roughness: 0.9 }),
  );
  base.position.y = 0.8;
  base.receiveShadow = true;
  g.add(base);

  // 입구 (남쪽) — 빛나는 게이트
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 3.2, 0.5),
    new THREE.MeshStandardMaterial({
      color: 0x10141f,
      emissive: 0x5b7cff,
      emissiveIntensity: 0.55,
    }),
  );
  door.position.set(0, 1.9, 7.55);
  g.add(door);

  const doorLight = new THREE.PointLight(0x6c8bff, 30, 18);
  doorLight.position.set(0, 2.6, 9.5);
  g.add(doorLight);

  return g;
}

// 프로젝트 전시 포드: 발광 크리스탈 + 받침 + 컬러 라이트
export type Pod = {
  group: THREE.Group;
  crystal: THREE.Mesh;
  light: THREE.PointLight;
  star: THREE.Sprite | null;
};

export function buildPod(colorHex: string): Pod {
  const color = new THREE.Color(colorHex);
  const group = new THREE.Group();

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.4, 0.9, 8),
    new THREE.MeshStandardMaterial({ color: 0x232c44, roughness: 0.85, flatShading: true }),
  );
  base.position.y = 0.45;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.85, 0),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.85,
      metalness: 0.2,
      roughness: 0.25,
      flatShading: true,
    }),
  );
  crystal.position.y = 2.4;
  crystal.castShadow = true;
  group.add(crystal);

  const light = new THREE.PointLight(color, 26, 14);
  light.position.y = 2.6;
  group.add(light);

  return { group, crystal, light, star: null };
}

// 플레이어 로봇 — 박스·실린더 로우폴리
export function buildRobot(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x4d6bff,
    metalness: 0.35,
    roughness: 0.5,
    flatShading: true,
  });
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xd6dcea,
    metalness: 0.6,
    roughness: 0.35,
    flatShading: true,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.9), bodyMat);
  body.position.y = 0.95;
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 0.7), metalMat);
  head.position.y = 1.75;
  head.castShadow = true;
  g.add(head);

  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.2, 0.06),
    new THREE.MeshStandardMaterial({
      color: 0x10141f,
      emissive: 0x9fdcff,
      emissiveIntensity: 1.6,
    }),
  );
  visor.position.set(0, 1.78, 0.38);
  g.add(visor);

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), metalMat);
  antenna.position.y = 2.3;
  g.add(antenna);

  const tip = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshStandardMaterial({
      color: 0xffd84d,
      emissive: 0xffd84d,
      emissiveIntensity: 2,
    }),
  );
  tip.position.y = 2.58;
  g.add(tip);

  const tipLight = new THREE.PointLight(0xffd84d, 4, 6);
  tipLight.position.y = 2.6;
  g.add(tipLight);

  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0x1a2233,
    roughness: 0.9,
    flatShading: true,
  });
  for (const side of [-1, 1]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * 0.62, 0.32, 0);
    wheel.castShadow = true;
    g.add(wheel);
  }

  return g;
}

// 떠다니는 관람 드론
export function buildDrone(colorHex: number): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 8, 6),
    new THREE.MeshStandardMaterial({
      color: 0xaab2c8,
      metalness: 0.6,
      roughness: 0.4,
      flatShading: true,
    }),
  );
  body.castShadow = true;
  g.add(body);
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0x10141f, emissive: colorHex, emissiveIntensity: 1.8 }),
  );
  eye.position.set(0, 0, 0.34);
  g.add(eye);
  return g;
}

// 텍스트 라벨 스프라이트 (캔버스로 그린다)
export function buildLabel(text: string, color: string): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.font = "28px Galmuri11, Galmuri9, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.9)";
  ctx.shadowBlur = 6;
  ctx.fillStyle = color;
  ctx.fillText(text, 128, 32);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  sprite.scale.set(4.4, 1.1, 1);
  return sprite;
}

export function buildStarSprite(): THREE.Sprite {
  return buildLabel("★", "#ffd84d");
}
