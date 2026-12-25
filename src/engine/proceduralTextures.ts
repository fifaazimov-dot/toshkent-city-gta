import * as THREE from "three";

export interface CityTextures {
  asphalt: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  skyscraper: THREE.CanvasTexture;
  skyscraperNight: THREE.CanvasTexture;
  domFacade: THREE.CanvasTexture;
  chorsuDome: THREE.CanvasTexture;
  runway: THREE.CanvasTexture;
  grass: THREE.CanvasTexture;
  parquetFloor: THREE.CanvasTexture;
  uzbekRug: THREE.CanvasTexture;
  wallpaper: THREE.CanvasTexture;
  marbleCounter: THREE.CanvasTexture;
  tvBroadcast: THREE.CanvasTexture;
  windowSkyline: THREE.CanvasTexture;
  doppiPattern: THREE.CanvasTexture;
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
  isLinear = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.colorSpace = isLinear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createCityTextures(maxAnisotropy = 8): CityTextures {
  // 1. High-res Asphalt + Bump
  const [aspC, asp] = makeCanvas(1024, 1024);
  const [aspBC, aspB] = makeCanvas(512, 512);
  asp.fillStyle = "#171c26";
  asp.fillRect(0, 0, 1024, 1024);
  aspB.fillStyle = "#808080";
  aspB.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 24000; i += 1) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const shade = 18 + Math.floor(Math.random() * 24);
    asp.fillStyle = `rgb(${shade},${shade + 4},${shade + 10})`;
    asp.fillRect(x, y, 2, 2);
  }
  for (let i = 0; i < 12000; i += 1) {
    const v = 95 + Math.floor(Math.random() * 65);
    aspB.fillStyle = `rgb(${v},${v},${v})`;
    aspB.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const asphalt = finalizeTexture(aspC, 12, 12, maxAnisotropy);
  const asphaltBump = finalizeTexture(aspBC, 12, 12, maxAnisotropy, true);

  // 2. Sidewalk / Marble Plaza tiles
  const [sideC, side] = makeCanvas(1024, 1024);
  const sGrad = side.createLinearGradient(0, 0, 1024, 1024);
  sGrad.addColorStop(0, "#475569");
  sGrad.addColorStop(1, "#334155");
  side.fillStyle = sGrad;
  side.fillRect(0, 0, 1024, 1024);
  side.strokeStyle = "#64748b";
  side.lineWidth = 3;
  for (let i = 0; i <= 1024; i += 64) {
    side.beginPath();
    side.moveTo(i, 0);
    side.lineTo(i, 1024);
    side.stroke();
    side.beginPath();
    side.moveTo(0, i);
    side.lineTo(1024, i);
    side.stroke();
  }
  const sidewalk = finalizeTexture(sideC, 14, 14, maxAnisotropy);

  // 3. Glass Skyscraper Facade (Day + Night)
  const [skyC, sky] = makeCanvas(1024, 1024);
  sky.fillStyle = "#0b1a30";
  sky.fillRect(0, 0, 1024, 1024);
  for (let row = 0; row < 24; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      const lit = (row * 7 + col * 13) % 5 !== 0;
      const g = sky.createLinearGradient(
        col * 64 + 6,
        row * 42 + 5,
        col * 64 + 58,
        row * 42 + 36,
      );
      g.addColorStop(0, lit ? "#7dd3fc" : "#1e3a5f");
      g.addColorStop(1, lit ? "#0284c7" : "#0f172a");
      sky.fillStyle = g;
      sky.fillRect(col * 64 + 6, row * 42 + 5, 52, 30);
    }
  }
  const skyscraper = finalizeTexture(skyC, 1, 2, maxAnisotropy);

  const [skyNC, skyN] = makeCanvas(1024, 1024);
  skyN.fillStyle = "#040814";
  skyN.fillRect(0, 0, 1024, 1024);
  for (let row = 0; row < 24; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      const r = (row * 11 + col * 5) % 8;
      if (r <= 2) skyN.fillStyle = "#7dd3fc";
      else if (r === 3 || r === 4) skyN.fillStyle = "#fef08a";
      else skyN.fillStyle = "#0b192c";
      skyN.fillRect(col * 64 + 6, row * 42 + 5, 52, 30);
    }
  }
  const skyscraperNight = finalizeTexture(skyNC, 1, 2, maxAnisotropy);

  // 4. Chilonzor Dom Facade (concrete panels, warm lit windows, balconies)
  const [domC, dom] = makeCanvas(1024, 1024);
  dom.fillStyle = "#d6dde6";
  dom.fillRect(0, 0, 1024, 1024);
  for (let row = 0; row < 10; row += 1) {
    const y = row * 102;
    dom.fillStyle = "#b8c4d4";
    dom.fillRect(0, y, 1024, 6);
    for (let col = 0; col < 8; col += 1) {
      const x = col * 128 + 18;
      const warm = (row + col * 3) % 3 === 0;
      dom.fillStyle = warm ? "#fde68a" : "#1e293b";
      dom.fillRect(x, y + 14, 78, 48);
      // Window frame cross
      dom.fillStyle = "#94a3b8";
      dom.fillRect(x + 37, y + 14, 4, 48);
      // Balcony railing
      dom.fillStyle = "#64748b";
      dom.fillRect(x - 6, y + 64, 90, 26);
      dom.fillStyle = "#475569";
      dom.fillRect(x - 6, y + 64, 90, 5);
    }
  }
  const domFacade = finalizeTexture(domC, 1, 1, maxAnisotropy);

  // 5. Chorsu Turquoise Mosaic Dome
  const [choC, cho] = makeCanvas(1024, 1024);
  const grad = cho.createLinearGradient(0, 0, 1024, 1024);
  grad.addColorStop(0, "#0e7490");
  grad.addColorStop(0.5, "#06b6d4");
  grad.addColorStop(1, "#0284c7");
  cho.fillStyle = grad;
  cho.fillRect(0, 0, 1024, 1024);
  cho.strokeStyle = "rgba(255,255,255,0.28)";
  cho.lineWidth = 3;
  for (let i = 0; i <= 1024; i += 32) {
    cho.beginPath();
    cho.moveTo(i, 0);
    cho.lineTo(i, 1024);
    cho.stroke();
    cho.beginPath();
    cho.moveTo(0, i);
    cho.lineTo(1024, i);
    cho.stroke();
  }
  const chorsuDome = finalizeTexture(choC, 2, 2, maxAnisotropy);

  // 6. Airport Runway
  const [runC, run] = makeCanvas(1024, 1024);
  run.fillStyle = "#141923";
  run.fillRect(0, 0, 1024, 1024);
  run.fillStyle = "#f8fafc";
  run.fillRect(42, 0, 20, 1024);
  run.fillRect(962, 0, 20, 1024);
  for (let y = 30; y < 1024; y += 140) {
    run.fillRect(498, y, 28, 84);
  }
  const runway = finalizeTexture(runC, 1, 5, maxAnisotropy);

  // 7. Tashkent Park Grass
  const [grC, gr] = makeCanvas(512, 512);
  gr.fillStyle = "#166534";
  gr.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8000; i += 1) {
    gr.fillStyle = Math.random() > 0.5 ? "#15803d" : "#14532d";
    gr.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const grass = finalizeTexture(grC, 34, 34, maxAnisotropy);

  // 8. Interior: Warm Oak Parquet Floor
  const [parC, par] = makeCanvas(1024, 1024);
  par.fillStyle = "#8b5a2b";
  par.fillRect(0, 0, 1024, 1024);
  const tones = ["#9a6634", "#825226", "#a8713e", "#76481f"];
  for (let row = 0; row < 16; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      par.fillStyle = tones[(row * 3 + col * 5) % tones.length];
      const offset = (row % 2) * 64;
      par.fillRect((col * 128 + offset) % 1024, row * 64, 124, 60);
      par.strokeStyle = "rgba(40,20,5,0.35)";
      par.lineWidth = 2;
      par.strokeRect((col * 128 + offset) % 1024, row * 64, 124, 60);
    }
  }
  const parquetFloor = finalizeTexture(parC, 4, 4, maxAnisotropy);

  // 9. Interior: Ornate Uzbek Carpet (Gilam)
  const [rugC, rug] = makeCanvas(1024, 1024);
  rug.fillStyle = "#7f1d1d";
  rug.fillRect(0, 0, 1024, 1024);
  rug.strokeStyle = "#f59e0b";
  rug.lineWidth = 24;
  rug.strokeRect(36, 36, 952, 952);
  rug.strokeStyle = "#fef3c7";
  rug.lineWidth = 8;
  rug.strokeRect(72, 72, 880, 880);
  rug.strokeStyle = "#1e3a8a";
  rug.lineWidth = 18;
  rug.strokeRect(108, 108, 808, 808);
  // Central Uzbek diamond medallions
  [280, 512, 744].forEach((cy) => {
    [320, 704].forEach((cx) => {
      rug.fillStyle = "#d97706";
      rug.beginPath();
      rug.moveTo(cx, cy - 80);
      rug.lineTo(cx + 80, cy);
      rug.lineTo(cx, cy + 80);
      rug.lineTo(cx - 80, cy);
      rug.closePath();
      rug.fill();

      rug.fillStyle = "#fef3c7";
      rug.beginPath();
      rug.moveTo(cx, cy - 38);
      rug.lineTo(cx + 38, cy);
      rug.lineTo(cx, cy + 38);
      rug.lineTo(cx - 38, cy);
      rug.closePath();
      rug.fill();
    });
  });
  const uzbekRug = finalizeTexture(rugC, 1, 1, maxAnisotropy);

  // 10. Interior: Cream Textured Wallpaper
  const [wpC, wp] = makeCanvas(512, 512);
  wp.fillStyle = "#f5efe6";
  wp.fillRect(0, 0, 512, 512);
  wp.strokeStyle = "rgba(180,165,145,0.2)";
  wp.lineWidth = 2;
  for (let x = 0; x < 512; x += 32) {
    wp.beginPath();
    wp.moveTo(x, 0);
    wp.lineTo(x, 512);
    wp.stroke();
  }
  const wallpaper = finalizeTexture(wpC, 6, 2, maxAnisotropy);

  // 11. Interior: White Marble Countertop
  const [marC, mar] = makeCanvas(512, 512);
  mar.fillStyle = "#f8fafc";
  mar.fillRect(0, 0, 512, 512);
  mar.strokeStyle = "rgba(148,163,184,0.35)";
  mar.lineWidth = 3;
  for (let i = 0; i < 18; i += 1) {
    mar.beginPath();
    mar.moveTo(Math.random() * 512, 0);
    mar.bezierCurveTo(
      Math.random() * 512,
      170,
      Math.random() * 512,
      340,
      Math.random() * 512,
      512,
    );
    mar.stroke();
  }
  const marbleCounter = finalizeTexture(marC, 1, 1, maxAnisotropy);

  // 12. TV Broadcast Screen
  const [tvC, tv] = makeCanvas(512, 256);
  const tvG = tv.createLinearGradient(0, 0, 512, 256);
  tvG.addColorStop(0, "#0284c7");
  tvG.addColorStop(0.5, "#1e1b4b");
  tvG.addColorStop(1, "#0f172a");
  tv.fillStyle = tvG;
  tv.fillRect(0, 0, 512, 256);
  tv.fillStyle = "#38bdf8";
  tv.font = "bold 36px sans-serif";
  tv.textAlign = "center";
  tv.fillText("TOSHKENT TV • LIVE 4K", 256, 115);
  tv.fillStyle = "#facc15";
  tv.font = "22px sans-serif";
  tv.fillText("Toshkent City yangiliklari 🇺🇿", 256, 165);
  const tvBroadcast = finalizeTexture(tvC, 1, 1, maxAnisotropy);

  // 13. Panoramic Window Skyline
  const [winC, win] = makeCanvas(1024, 512);
  const winG = win.createLinearGradient(0, 0, 0, 512);
  winG.addColorStop(0, "#38bdf8");
  winG.addColorStop(0.65, "#bae6fd");
  winG.addColorStop(1, "#0f172a");
  win.fillStyle = winG;
  win.fillRect(0, 0, 1024, 512);
  // Skyline silhouettes
  for (let i = 0; i < 20; i += 1) {
    const bw = 40 + (i % 3) * 18;
    const bh = 90 + ((i * 53) % 190);
    win.fillStyle = "#1e293b";
    win.fillRect(i * 52, 512 - bh, bw, bh);
    win.fillStyle = "#fde047";
    for (let wy = 524 - bh; wy < 495; wy += 18) {
      win.fillRect(i * 52 + 8, wy, 10, 8);
      win.fillRect(i * 52 + 24, wy, 10, 8);
    }
  }
  const windowSkyline = finalizeTexture(winC, 1, 1, maxAnisotropy);

  // 14. Traditional Uzbek Do'ppi Pattern
  const [dopC, dop] = makeCanvas(256, 256);
  dop.fillStyle = "#0f172a";
  dop.fillRect(0, 0, 256, 256);
  dop.fillStyle = "#f8fafc";
  [64, 192].forEach((x) => {
    [64, 192].forEach((y) => {
      dop.beginPath();
      dop.ellipse(x, y, 18, 30, Math.PI / 4, 0, Math.PI * 2);
      dop.fill();
    });
  });
  dop.fillRect(0, 224, 256, 16);
  const doppiPattern = finalizeTexture(dopC, 1, 1, maxAnisotropy);

  return {
    asphalt,
    asphaltBump,
    sidewalk,
    skyscraper,
    skyscraperNight,
    domFacade,
    chorsuDome,
    runway,
    grass,
    parquetFloor,
    uzbekRug,
    wallpaper,
    marbleCounter,
    tvBroadcast,
    windowSkyline,
    doppiPattern,
  };
}
