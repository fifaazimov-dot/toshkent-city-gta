import * as THREE from "three";
import type { CityTextures } from "@/engine/proceduralTextures";

export interface CharacterRig {
  root: THREE.Group;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  shirtMesh: THREE.Mesh;
  pantsMesh: THREE.Mesh;
  hatMesh: THREE.Mesh;
}

export function buildCharacterMesh(
  shirtColor: string,
  pantsColor = "#1e293b",
  hatColor?: string,
): CharacterRig {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: "#e5b895", roughness: 0.7 });
  const hairMat = new THREE.MeshStandardMaterial({ color: "#1e1b18", roughness: 0.8 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.75 });
  const hatMat = new THREE.MeshStandardMaterial({
    color: hatColor || "#111827",
    roughness: 0.6,
  });

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.65), skinMat);
  head.position.y = 2.15;
  head.castShadow = true;
  root.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.2, 0.68), hairMat);
  hair.position.y = 2.48;
  root.add(hair);

  // Optional Do'ppi hat
  const hatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.22, 0.66), hatMat);
  hatMesh.position.y = 2.58;
  hatMesh.visible = Boolean(hatColor);
  root.add(hatMesh);

  // Torso
  const shirtMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.5), shirtMat);
  shirtMesh.position.y = 1.32;
  shirtMesh.castShadow = true;
  root.add(shirtMesh);

  // Pelvis / Hips anchor visual
  const pantsMesh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.46), pantsMat);
  pantsMesh.position.y = 0.75;
  root.add(pantsMesh);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.28, 0.9, 0.28);
  armGeo.translate(0, -0.35, 0);
  const leftArm = new THREE.Mesh(armGeo, shirtMat);
  leftArm.position.set(-0.64, 1.72, 0);
  leftArm.castShadow = true;
  root.add(leftArm);

  const rightArm = new THREE.Mesh(armGeo, shirtMat);
  rightArm.position.set(0.64, 1.72, 0);
  rightArm.castShadow = true;
  root.add(rightArm);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.36, 0.8, 0.36);
  legGeo.translate(0, -0.4, 0);
  const leftLeg = new THREE.Mesh(legGeo, pantsMat);
  leftLeg.position.set(-0.24, 0.76, 0);
  leftLeg.castShadow = true;
  root.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, pantsMat);
  rightLeg.position.set(0.24, 0.76, 0);
  rightLeg.castShadow = true;
  root.add(rightLeg);

  return {
    root,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    shirtMesh,
    pantsMesh,
    hatMesh,
  };
}

export interface VehicleVisualOptions {
  bodyStyle: "hatch" | "van" | "sedan" | "suv" | "bus";
  color: string;
  isPolice?: boolean;
  isTaxi?: boolean;
  busNumber?: string;
}

export function buildVehicleMesh(opts: VehicleVisualOptions): THREE.Group {
  const group = new THREE.Group();
  const isBus = opts.bodyStyle === "bus";
  const isVan = opts.bodyStyle === "van";
  const isHatch = opts.bodyStyle === "hatch";

  const length = isBus ? 10.5 : isVan ? 4.4 : isHatch ? 4.0 : 4.8;
  const width = isBus ? 2.8 : isVan ? 1.85 : 2.05;
  const bodyHeight = isBus ? 2.4 : isVan ? 1.35 : 0.78;
  const cabinHeight = isBus ? 0 : isVan ? 0.7 : 0.65;

  const paintMat = new THREE.MeshStandardMaterial({
    color: opts.isPolice ? "#f8fafc" : opts.color,
    metalness: 0.45,
    roughness: 0.3,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#0f172a",
    metalness: 0.8,
    roughness: 0.15,
  });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.7, roughness: 0.25 });

  // Main chassis
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, bodyHeight, length),
    paintMat,
  );
  body.position.y = isBus ? 1.7 : isVan ? 1.15 : 0.8;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  if (isBus) {
    // Bus windows & route number sign
    const windowBand = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.04, 1.0, length * 0.88),
      glassMat,
    );
    windowBand.position.y = 2.15;
    group.add(windowBand);

    if (opts.busNumber) {
      const signCanvas = document.createElement("canvas");
      signCanvas.width = 256;
      signCanvas.height = 128;
      const ctx = signCanvas.getContext("2d")!;
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = "#facc15";
      ctx.font = "bold 76px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`№ ${opts.busNumber}`, 128, 64);
      const tex = new THREE.CanvasTexture(signCanvas);
      const signMat = new THREE.MeshBasicMaterial({ map: tex });
      const frontSign = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.55), signMat);
      frontSign.position.set(0, 2.55, length / 2 + 0.03);
      group.add(frontSign);
    }
  } else {
    // Car cabin
    const cabinLen = isVan ? length * 0.78 : isHatch ? length * 0.62 : length * 0.52;
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.86, cabinHeight, cabinLen),
      glassMat,
    );
    cabin.position.y = body.position.y + bodyHeight / 2 + cabinHeight / 2 - 0.05;
    cabin.position.z = isVan ? 0 : -0.15;
    cabin.castShadow = true;
    group.add(cabin);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.84, 0.08, cabinLen * 0.94),
      paintMat,
    );
    roof.position.y = cabin.position.y + cabinHeight / 2;
    roof.position.z = cabin.position.z;
    group.add(roof);
  }

  // Police stripe + lightbar (YPX)
  if (opts.isPolice) {
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.05, 0.25, length * 0.92),
      new THREE.MeshStandardMaterial({ color: "#2563eb" }),
    );
    stripe.position.y = 0.85;
    group.add(stripe);

    const lightRed = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.18, 0.3),
      new THREE.MeshBasicMaterial({ color: "#ef4444" }),
    );
    lightRed.position.set(-0.3, 1.92, -0.15);
    group.add(lightRed);

    const lightBlue = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.18, 0.3),
      new THREE.MeshBasicMaterial({ color: "#3b82f6" }),
    );
    lightBlue.position.set(0.3, 1.92, -0.15);
    group.add(lightBlue);
  }

  // Taxi yellow roof sign
  if (opts.isTaxi) {
    const taxiSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.24, 0.32),
      new THREE.MeshBasicMaterial({ color: "#facc15" }),
    );
    taxiSign.position.set(0, 1.95, 0.1);
    group.add(taxiSign);
  }

  // Headlights & Taillights
  const headMat = new THREE.MeshBasicMaterial({ color: "#fef9c3" });
  const tailMat = new THREE.MeshBasicMaterial({ color: "#ef4444" });
  [-width * 0.34, width * 0.34].forEach((xPos) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.08), headMat);
    hl.position.set(xPos, 0.82, length / 2 + 0.02);
    group.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.08), tailMat);
    tl.position.set(xPos, 0.82, -length / 2 - 0.02);
    group.add(tl);
  });

  // Wheels
  const wheelRadius = isBus ? 0.56 : 0.38;
  const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.28, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelRadius * 0.55, wheelRadius * 0.55, 0.3, 10);
  rimGeo.rotateZ(Math.PI / 2);

  const zOffsets = isBus ? [-3.3, 3.3] : [-length * 0.31, length * 0.31];
  zOffsets.forEach((zOff) => {
    [-width / 2 - 0.04, width / 2 + 0.04].forEach((xOff) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(xOff, wheelRadius, zOff);
      wheel.castShadow = true;
      group.add(wheel);

      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.position.set(xOff, wheelRadius, zOff);
      group.add(rim);
    });
  });

  return group;
}

export function createSignSprite(text: string, bg = "#0f172a", fg = "#ffffff"): THREE.Sprite {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(8, 16, 496, 96, 24);
  ctx.fill();
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = "bold 40px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 64);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(16, 4, 1);
  return sprite;
}

export function buildTeleminora(): { group: THREE.Group; beacon: THREE.Mesh } {
  const group = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: "#cbd5e1",
    metalness: 0.7,
    roughness: 0.3,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: "#0ea5e9",
    emissive: "#0284c7",
    emissiveIntensity: 0.45,
    metalness: 0.6,
    roughness: 0.25,
  });

  // Base platform
  const base = new THREE.Mesh(new THREE.CylinderGeometry(16, 20, 6, 12), steelMat);
  base.position.y = 3;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // 3 Iconic angled support legs
  for (let i = 0; i < 3; i += 1) {
    const angle = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(2.8, 52, 2.8), steelMat);
    leg.position.set(Math.cos(angle) * 7, 26, Math.sin(angle) * 7);
    leg.rotation.z = Math.cos(angle) * 0.22;
    leg.rotation.x = -Math.sin(angle) * 0.22;
    leg.castShadow = true;
    group.add(leg);
  }

  // Main central shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 5.2, 115, 16), steelMat);
  shaft.position.y = 58;
  shaft.castShadow = true;
  group.add(shaft);

  // Observation & Koinot Restaurant Decks
  const deck1 = new THREE.Mesh(new THREE.CylinderGeometry(11, 8, 9, 20), accentMat);
  deck1.position.y = 76;
  deck1.castShadow = true;
  group.add(deck1);

  const deck2 = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 9.5, 7, 20), steelMat);
  deck2.position.y = 85;
  group.add(deck2);

  // Upper spire
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 2.2, 65, 12), steelMat);
  spire.position.y = 142;
  group.add(spire);

  // Pulsing Red Aviation Beacon
  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(1.6, 12, 12),
    new THREE.MeshBasicMaterial({ color: "#ef4444" }),
  );
  beacon.position.y = 175;
  group.add(beacon);

  const sign = createSignSprite("🗼 TOSHKENT TELEMINORASI", "#0f172a", "#f87171");
  sign.position.set(0, 14, 18);
  group.add(sign);

  return { group, beacon };
}

export function buildChorsuBozori(tex: CityTextures): THREE.Group {
  const group = new THREE.Group();

  const baseMat = new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.7 });
  const domeMat = new THREE.MeshStandardMaterial({
    map: tex.chorsuDome,
    roughness: 0.35,
    metalness: 0.2,
  });

  // Main circular base
  const hall = new THREE.Mesh(new THREE.CylinderGeometry(28, 30, 10, 24), baseMat);
  hall.position.y = 5;
  hall.castShadow = true;
  hall.receiveShadow = true;
  group.add(hall);

  // Iconic Ribbed Turquoise Dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(27, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    domeMat,
  );
  dome.position.y = 9.5;
  dome.castShadow = true;
  group.add(dome);

  // Surrounding Market Stalls (meva, sabzavot, non)
  const stallColors = ["#ef4444", "#22c55e", "#f59e0b", "#38bdf8", "#a855f7"];
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const stall = new THREE.Mesh(
      new THREE.BoxGeometry(8, 3.6, 5),
      new THREE.MeshStandardMaterial({ color: stallColors[i % stallColors.length] }),
    );
    stall.position.set(Math.cos(angle) * 35, 1.8, Math.sin(angle) * 35);
    stall.lookAt(0, 1.8, 0);
    stall.castShadow = true;
    group.add(stall);
  }

  const sign = createSignSprite("🛒 CHORSU BOZORI", "#083344", "#22d3ee");
  sign.position.set(0, 39, 0);
  sign.scale.set(22, 5.5, 1);
  group.add(sign);

  return group;
}

export function buildToshkentCity(tex: CityTextures): THREE.Group {
  const group = new THREE.Group();

  const glassDayMat = new THREE.MeshStandardMaterial({
    map: tex.skyscraper,
    roughness: 0.2,
    metalness: 0.65,
  });

  // Nest One Supertall Tower
  const nestOne = new THREE.Mesh(new THREE.BoxGeometry(20, 128, 20), glassDayMat);
  nestOne.position.set(-28, 64, -26);
  nestOne.castShadow = true;
  nestOne.receiveShadow = true;
  group.add(nestOne);

  const nestCrown = new THREE.Mesh(
    new THREE.ConeGeometry(13, 22, 4),
    new THREE.MeshStandardMaterial({
      color: "#38bdf8",
      emissive: "#0284c7",
      emissiveIntensity: 0.5,
    }),
  );
  nestCrown.position.set(-28, 139, -26);
  nestCrown.rotation.y = Math.PI / 4;
  group.add(nestCrown);

  // Additional Tashkent City Towers
  const towers = [
    { x: 30, z: -28, w: 18, h: 86, d: 18 },
    { x: 32, z: 26, w: 16, h: 72, d: 16 },
    { x: -32, z: 28, w: 18, h: 64, d: 16 },
  ];
  towers.forEach((t) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), glassDayMat);
    mesh.position.set(t.x, t.h / 2, t.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  });

  // Central Tashkent City Fountain Plaza
  const fountainRim = new THREE.Mesh(
    new THREE.CylinderGeometry(12, 13, 1.2, 24),
    new THREE.MeshStandardMaterial({ color: "#cbd5e1", roughness: 0.4 }),
  );
  fountainRim.position.y = 0.6;
  group.add(fountainRim);

  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11, 1.3, 24),
    new THREE.MeshStandardMaterial({
      color: "#0ea5e9",
      emissive: "#0369a1",
      emissiveIntensity: 0.4,
      roughness: 0.1,
    }),
  );
  water.position.y = 0.65;
  group.add(water);

  const sign = createSignSprite("🏙️ TOSHKENT CITY", "#0f172a", "#38bdf8");
  sign.position.set(0, 14, 0);
  group.add(sign);

  return group;
}

export function buildAirport(tex: CityTextures): {
  group: THREE.Group;
  flyingPlane: THREE.Group;
} {
  const group = new THREE.Group();

  // Runway
  const runwayMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 150),
    new THREE.MeshStandardMaterial({ map: tex.runway, roughness: 0.85 }),
  );
  runwayMesh.rotation.x = -Math.PI / 2;
  runwayMesh.position.set(22, 0.08, 0);
  runwayMesh.receiveShadow = true;
  group.add(runwayMesh);

  // Terminal Building
  const terminal = new THREE.Mesh(
    new THREE.BoxGeometry(36, 12, 24),
    new THREE.MeshStandardMaterial({ map: tex.skyscraper, roughness: 0.35 }),
  );
  terminal.position.set(-20, 6, 0);
  terminal.castShadow = true;
  terminal.receiveShadow = true;
  group.add(terminal);

  // Control Tower
  const towerStem = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 3.5, 28, 12),
    new THREE.MeshStandardMaterial({ color: "#e2e8f0" }),
  );
  towerStem.position.set(-26, 14, -22);
  towerStem.castShadow = true;
  group.add(towerStem);

  const towerCab = new THREE.Mesh(
    new THREE.CylinderGeometry(5.5, 4, 5, 12),
    new THREE.MeshStandardMaterial({ color: "#0284c7", emissive: "#0369a1", emissiveIntensity: 0.35 }),
  );
  towerCab.position.set(-26, 29, -22);
  group.add(towerCab);

  // Build reusable airplane helper
  const makePlane = () => {
    const p = new THREE.Group();
    const whiteMat = new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.3 });
    const tealMat = new THREE.MeshStandardMaterial({ color: "#06b6d4", roughness: 0.3 });

    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.5, 16, 16), whiteMat);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.position.y = 2.5;
    fuselage.castShadow = true;
    p.add(fuselage);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.2, 16), whiteMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 2.5, 9.6);
    p.add(nose);

    const wings = new THREE.Mesh(new THREE.BoxGeometry(18, 0.35, 3.6), whiteMat);
    wings.position.set(0, 2.3, 0.5);
    wings.castShadow = true;
    p.add(wings);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.2, 2.8), tealMat);
    tail.position.set(0, 4.6, -6.5);
    p.add(tail);

    const hTail = new THREE.Mesh(new THREE.BoxGeometry(6, 0.25, 1.8), whiteMat);
    hTail.position.set(0, 2.8, -6.8);
    p.add(hTail);

    return p;
  };

  const parkedPlane = makePlane();
  parkedPlane.position.set(4, 0, -28);
  parkedPlane.rotation.y = Math.PI / 3;
  group.add(parkedPlane);

  const flyingPlane = makePlane();
  flyingPlane.position.set(0, 75, 0);

  const sign = createSignSprite("✈️ TOSHKENT AEROPORTI", "#1e1b4b", "#a5b4fc");
  sign.position.set(-20, 18, 0);
  group.add(sign);

  return { group, flyingPlane };
}

export function buildApartmentInterior(): THREE.Group {
  const room = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({ color: "#926239", roughness: 0.75 });
  const wallMat = new THREE.MeshStandardMaterial({ color: "#f1e8dc", roughness: 0.85 });
  const rugMat = new THREE.MeshStandardMaterial({ color: "#991b1b", roughness: 0.9 });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#5c3a21", roughness: 0.7 });
  const mattressMat = new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.8 });
  const blanketMat = new THREE.MeshStandardMaterial({ color: "#2563eb", roughness: 0.75 });
  const sofaMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.75 });

  // Floor (24 x 20)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 20), floorMat);
  floor.position.y = -0.2;
  floor.receiveShadow = true;
  room.add(floor);

  // Traditional Uzbek Carpet in center
  const rug = new THREE.Mesh(new THREE.BoxGeometry(9, 0.08, 6.5), rugMat);
  rug.position.set(0, 0.04, 1);
  rug.receiveShadow = true;
  room.add(rug);

  // Walls
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(24, 7, 0.4), wallMat);
  wallBack.position.set(0, 3.5, -10);
  wallBack.receiveShadow = true;
  room.add(wallBack);

  const wallFront = new THREE.Mesh(new THREE.BoxGeometry(24, 7, 0.4), wallMat);
  wallFront.position.set(0, 3.5, 10);
  room.add(wallFront);

  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7, 20), wallMat);
  wallLeft.position.set(-12, 3.5, 0);
  room.add(wallLeft);

  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7, 20), wallMat);
  wallRight.position.set(12, 3.5, 0);
  room.add(wallRight);

  // Ceiling
  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.4, 20),
    new THREE.MeshStandardMaterial({ color: "#e2e8f0" }),
  );
  ceiling.position.y = 7;
  room.add(ceiling);

  // Bed 1 (Krovat 1 - Main Bedroom corner)
  const buildBed = (bx: number, bz: number) => {
    const bed = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.6, 5.4), woodMat);
    frame.position.y = 0.3;
    frame.castShadow = true;
    bed.add(frame);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.5, 0.3), woodMat);
    headboard.position.set(0, 0.9, -2.55);
    bed.add(headboard);

    const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.4, 5.0), mattressMat);
    mattress.position.y = 0.75;
    bed.add(mattress);

    const blanket = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.43, 3.2), blanketMat);
    blanket.position.set(0, 0.78, 0.85);
    bed.add(blanket);

    const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, 0.9), mattressMat);
    pillow.position.set(-0.9, 1.05, -1.8);
    bed.add(pillow);

    const pillow2 = pillow.clone();
    pillow2.position.x = 0.9;
    bed.add(pillow2);

    bed.position.set(bx, 0, bz);
    return bed;
  };

  room.add(buildBed(-8.5, -6.5)); // Main Bed
  room.add(buildBed(-8.5, 4.5)); // Second Bed (Krovat 2)

  // Sofa & Coffee Table (Living Area)
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.1, 2.0), sofaMat);
  sofa.position.set(1.5, 0.55, -2.5);
  sofa.castShadow = true;
  room.add(sofa);

  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.3, 0.5), sofaMat);
  sofaBack.position.set(1.5, 1.1, -3.3);
  room.add(sofaBack);

  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 1.6), woodMat);
  coffeeTable.position.set(1.5, 0.32, 0.5);
  coffeeTable.castShadow = true;
  room.add(coffeeTable);

  // TV Stand & Glowing Flatscreen TV
  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.9, 1.1), woodMat);
  tvStand.position.set(1.5, 0.45, 7.8);
  room.add(tvStand);

  const tvScreen = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 2.2, 0.15),
    new THREE.MeshStandardMaterial({
      color: "#0284c7",
      emissive: "#0ea5e9",
      emissiveIntensity: 0.6,
    }),
  );
  tvScreen.position.set(1.5, 2.1, 7.8);
  room.add(tvScreen);

  // Wardrobe (Kiyim javoni)
  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.2, 1.4), woodMat);
  wardrobe.position.set(-2.5, 2.1, -8.8);
  wardrobe.castShadow = true;
  room.add(wardrobe);

  // Dining Table & Chairs + Fridge (Kitchen corner)
  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 3.8, 1.7),
    new THREE.MeshStandardMaterial({ color: "#cbd5e1", metalness: 0.5, roughness: 0.3 }),
  );
  fridge.position.set(10.2, 1.9, -8.0);
  fridge.castShadow = true;
  room.add(fridge);

  const diningTable = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 2.2), woodMat);
  diningTable.position.set(8.5, 0.6, -2.5);
  diningTable.castShadow = true;
  room.add(diningTable);

  // Apartment Lift / Exit Door
  const exitDoor = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 4.2, 0.35),
    new THREE.MeshStandardMaterial({ color: "#0f172a", metalness: 0.7, roughness: 0.2 }),
  );
  exitDoor.position.set(9.5, 2.1, 9.65);
  room.add(exitDoor);

  const doorSign = createSignSprite("🛗 LIFT (1-QAVAT KO'CHA)", "#0f172a", "#4ade80");
  doorSign.position.set(9.5, 5.0, 9.2);
  doorSign.scale.set(5.5, 1.4, 1);
  room.add(doorSign);

  // Warm interior ceiling lights
  const warmLight1 = new THREE.PointLight("#fde68a", 2.4, 28);
  warmLight1.position.set(0, 6.2, 0);
  room.add(warmLight1);

  const warmLight2 = new THREE.PointLight("#fed7aa", 1.5, 18);
  warmLight2.position.set(-8, 5.5, -5);
  room.add(warmLight2);

  return room;
}
