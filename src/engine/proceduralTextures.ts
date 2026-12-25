import * as THREE from "three";

export interface CityTextures {
  asphalt: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  skyscraper: THREE.CanvasTexture;
  skyscraperNight: THREE.CanvasTexture;
  domFacade: THREE.CanvasTexture;
  chorsuDome: THREE.CanvasTexture;
  runway: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  maxAnisotropy = 8,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createCityTextures(maxAnisotropy = 8): CityTextures {
  // 1. Asphalt texture with subtle grain + lane markings
  const [aspC, asp] = makeCanvas(512, 512);
  asp.fillStyle = "#1c222d";
  asp.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i += 1) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = 24 + Math.floor(Math.random() * 20);
    asp.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
    asp.fillRect(x, y, 2, 2);
  }
  const asphalt = finalizeTexture(aspC, 12, 12, maxAnisotropy);

  // 2. Sidewalk / Marble Plaza tiles
  const [sideC, side] = makeCanvas(512, 512);
  side.fillStyle = "#334155";
  side.fillRect(0, 0, 512, 512);
  side.strokeStyle = "#475569";
  side.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    side.beginPath();
    side.moveTo(i, 0);
    side.lineTo(i, 512);
    side.stroke();
    side.beginPath();
    side.moveTo(0, i);
    side.lineTo(512, i);
    side.stroke();
  }
  const sidewalk = finalizeTexture(sideC, 14, 14, maxAnisotropy);

  // 3. Glass Skyscraper Facade (Day + Glowing Night windows)
  const [skyC, sky] = makeCanvas(512, 512);
  sky.fillStyle = "#0f1e36";
  sky.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      const lit = (row * 7 + col * 13) % 5 !== 0;
      sky.fillStyle = lit ? "#38bdf8" : "#1e3a5f";
      sky.fillRect(col * 42 + 6, row * 32 + 6, 30, 20);
    }
  }
  const skyscraper = finalizeTexture(skyC, 1, 2, maxAnisotropy);

  const [skyNC, skyN] = makeCanvas(512, 512);
  skyN.fillStyle = "#050b18";
  skyN.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row += 1) {
    for (let col = 0; col < 12; col += 1) {
      const r = (row * 11 + col * 5) % 7;
      if (r <= 2) {
        skyN.fillStyle = "#7dd3fc";
      } else if (r === 3) {
        skyN.fillStyle = "#fde68a";
      } else {
        skyN.fillStyle = "#0b192c";
      }
      skyN.fillRect(col * 42 + 6, row * 32 + 6, 30, 20);
    }
  }
  const skyscraperNight = finalizeTexture(skyNC, 1, 2, maxAnisotropy);

  // 4. Chilonzor Dom Facade (concrete panels, windows, balconies)
  const [domC, dom] = makeCanvas(512, 512);
  dom.fillStyle = "#cbd5e1";
  dom.fillRect(0, 0, 512, 512);
  dom.strokeStyle = "#94a3b8";
  dom.lineWidth = 3;
  for (let row = 0; row < 8; row += 1) {
    const y = row * 64;
    dom.beginPath();
    dom.moveTo(0, y);
    dom.lineTo(512, y);
    dom.stroke();
    for (let col = 0; col < 6; col += 1) {
      const x = col * 85 + 14;
      dom.fillStyle = (row + col) % 3 === 0 ? "#fef08a" : "#1e293b";
      dom.fillRect(x, y + 12, 46, 32);
      dom.fillStyle = "#64748b";
      dom.fillRect(x - 4, y + 44, 54, 14);
    }
  }
  const domFacade = finalizeTexture(domC, 1, 1, maxAnisotropy);

  // 5. Chorsu Turquoise Mosaic Dome
  const [choC, cho] = makeCanvas(512, 512);
  const grad = cho.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, "#0891b2");
  grad.addColorStop(0.5, "#06b6d4");
  grad.addColorStop(1, "#0284c7");
  cho.fillStyle = grad;
  cho.fillRect(0, 0, 512, 512);
  cho.strokeStyle = "rgba(255,255,255,0.22)";
  cho.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    cho.beginPath();
    cho.moveTo(i, 0);
    cho.lineTo(i, 512);
    cho.stroke();
    cho.beginPath();
    cho.moveTo(0, i);
    cho.lineTo(512, i);
    cho.stroke();
  }
  const chorsuDome = finalizeTexture(choC, 2, 2, maxAnisotropy);

  // 6. Airport Runway
  const [runC, run] = makeCanvas(512, 512);
  run.fillStyle = "#181d26";
  run.fillRect(0, 0, 512, 512);
  run.fillStyle = "#f8fafc";
  run.fillRect(24, 0, 12, 512);
  run.fillRect(476, 0, 12, 512);
  for (let y = 20; y < 512; y += 90) {
    run.fillRect(248, y, 16, 52);
  }
  const runway = finalizeTexture(runC, 1, 5, maxAnisotropy);

  // 7. Tashkent Park Grass
  const [grC, gr] = makeCanvas(256, 256);
  gr.fillStyle = "#166534";
  gr.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i += 1) {
    gr.fillStyle = Math.random() > 0.5 ? "#15803d" : "#14532d";
    gr.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const grass = finalizeTexture(grC, 30, 30, maxAnisotropy);

  return {
    asphalt,
    sidewalk,
    skyscraper,
    skyscraperNight,
    domFacade,
    chorsuDome,
    runway,
    grass,
  };
}
