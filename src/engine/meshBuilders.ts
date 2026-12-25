import * as THREE from "three";
import type { CityTextures } from "@/engine/proceduralTextures";

export interface CharacterRig {
  root: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  shirtMesh: THREE.Mesh;
  leftSleeveMesh: THREE.Mesh;
  rightSleeveMesh: THREE.Mesh;
  pantsMesh: THREE.Mesh;
  leftPantMesh: THREE.Mesh;
  rightPantMesh: THREE.Mesh;
  hatMesh: THREE.Mesh;
}

export function buildCharacterMesh(
  shirtColor: string,
  pantsColor = "#1e293b",
  hatColor?: string,
  doppiTex?: THREE.Texture,
): CharacterRig {
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({
    color: "#e6b89c",
    roughness: 0.55,
    metalness: 0.05,
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: "#18181b", roughness: 0.75 });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: shirtColor,
    roughness: 0.52,
    metalness: 0.08,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.7 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.45 });
  const soleMat = new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.8 });
  const beltMat = new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.4 });
  const buckleMat = new THREE.MeshStandardMaterial({
    color: "#fbbf24",
    metalness: 0.85,
    roughness: 0.2,
  });
  const hatMat = new THREE.MeshStandardMaterial({
    color: hatColor || "#ffffff",
    map: doppiTex ?? null,
    roughness: 0.55,
  });

  // 1. Sculpted Head + Neck + Facial Features
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.22, 16), skinMat);
  neck.position.y = 1.92;
  root.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 24), skinMat);
  head.scale.set(0.95, 1.06, 0.98);
  head.position.y = 2.24;
  head.castShadow = true;
  root.add(head);

  // Ears
  [-0.28, 0.28].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), skinMat);
    ear.position.set(ex, 2.22, 0.0);
    root.add(ear);
  });

  // Styled Hair Cap
  const hairTop = new THREE.Mesh(
    new THREE.SphereGeometry(0.31, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  hairTop.position.set(0, 2.28, -0.02);
  hairTop.rotation.x = -0.15;
  root.add(hairTop);

  // Uzbek Do'ppi Hat (toggleable)
  const hatMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.18, 8), hatMat);
  hatMesh.position.set(0, 2.55, -0.01);
  hatMesh.visible = Boolean(hatColor);
  root.add(hatMesh);

  // Eyes (white sclera + dark iris) & Eyebrows & Nose
  const scleraMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
  const irisMat = new THREE.MeshBasicMaterial({ color: "#111827" });
  [-0.1, 0.1].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), scleraMat);
    sclera.scale.set(1, 0.75, 0.5);
    sclera.position.set(ex, 2.27, 0.265);
    root.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), irisMat);
    iris.position.set(ex, 2.27, 0.285);
    root.add(iris);

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.03), hairMat);
    brow.position.set(ex, 2.34, 0.27);
    root.add(brow);
  });

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 8), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 2.21, 0.3);
  root.add(nose);

  const smile = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.022, 0.02),
    new THREE.MeshStandardMaterial({ color: "#9f4a45" }),
  );
  smile.position.set(0, 2.11, 0.275);
  root.add(smile);

  // 2. Sculpted Athletic Torso + Collar + Belt
  const shirtMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.28, 0.88, 18),
    shirtMat,
  );
  shirtMesh.scale.set(1.15, 1, 0.72);
  shirtMesh.position.y = 1.42;
  shirtMesh.castShadow = true;
  root.add(shirtMesh);

  // Shoulders rounded cap
  const shoulders = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.24, 0.44, 8, 16),
    shirtMat,
  );
  shoulders.rotation.z = Math.PI / 2;
  shoulders.position.y = 1.72;
  shoulders.castShadow = true;
  root.add(shoulders);

  // Belt & Buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.1, 18), beltMat);
  belt.scale.set(1.15, 1, 0.74);
  belt.position.y = 0.96;
  root.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.04), buckleMat);
  buckle.position.set(0, 0.96, 0.22);
  root.add(buckle);

  const pantsMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.26, 0.24, 16),
    pantsMat,
  );
  pantsMesh.scale.set(1.14, 1, 0.74);
  pantsMesh.position.y = 0.82;
  root.add(pantsMesh);

  // 3. Articulated Smooth Arms + Hands
  const buildArm = (side: -1 | 1): { group: THREE.Group; sleeve: THREE.Mesh } => {
    const g = new THREE.Group();
    g.position.set(side * 0.44, 1.72, 0);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.36, 8, 12), shirtMat);
    sleeve.position.y = -0.22;
    sleeve.castShadow = true;
    g.add(sleeve);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.3, 8, 12), skinMat);
    forearm.position.y = -0.54;
    forearm.castShadow = true;
    g.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), skinMat);
    hand.position.y = -0.76;
    g.add(hand);

    return { group: g, sleeve };
  };

  const leftArmBuilt = buildArm(-1);
  const rightArmBuilt = buildArm(1);
  root.add(leftArmBuilt.group);
  root.add(rightArmBuilt.group);

  // 4. Articulated Smooth Legs + Sneakers
  const buildLeg = (side: -1 | 1): { group: THREE.Group; pant: THREE.Mesh } => {
    const g = new THREE.Group();
    g.position.set(side * 0.17, 0.76, 0);

    const pant = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.52, 8, 14), pantsMat);
    pant.position.y = -0.34;
    pant.castShadow = true;
    g.add(pant);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.34), shoeMat);
    shoe.position.set(0, -0.68, 0.06);
    shoe.castShadow = true;
    g.add(shoe);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.05, 0.36), soleMat);
    sole.position.set(0, -0.74, 0.06);
    g.add(sole);

    return { group: g, pant };
  };

  const leftLegBuilt = buildLeg(-1);
  const rightLegBuilt = buildLeg(1);
  root.add(leftLegBuilt.group);
  root.add(rightLegBuilt.group);

  return {
    root,
    leftArm: leftArmBuilt.group,
    rightArm: rightArmBuilt.group,
    leftLeg: leftLegBuilt.group,
    rightLeg: rightLegBuilt.group,
    shirtMesh,
    leftSleeveMesh: leftArmBuilt.sleeve,
    rightSleeveMesh: rightArmBuilt.sleeve,
    pantsMesh,
    leftPantMesh: leftLegBuilt.pant,
    rightPantMesh: rightLegBuilt.pant,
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

  const length = isBus ? 10.6 : isVan ? 4.4 : isHatch ? 4.0 : 4.9;
  const width = isBus ? 2.8 : isVan ? 1.85 : 2.08;
  const bodyHeight = isBus ? 2.4 : isVan ? 1.3 : 0.76;
  const cabinHeight = isBus ? 0 : isVan ? 0.7 : 0.62;

  const paintMat = new THREE.MeshPhysicalMaterial({
    color: opts.isPolice ? "#f8fafc" : opts.color,
    metalness: 0.55,
    roughness: 0.2,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#0b1322",
    metalness: 0.9,
    roughness: 0.08,
    clearcoat: 1.0,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: "#e2e8f0",
    metalness: 0.92,
    roughness: 0.15,
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: "#0f172a", roughness: 0.8 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.85 });

  // Main chassis
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, bodyHeight, length),
    paintMat,
  );
  body.position.y = isBus ? 1.7 : isVan ? 1.15 : 0.82;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Front & Rear Bumpers + Radiator Grille
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.06, 0.24, 0.18),
    trimMat,
  );
  frontBumper.position.set(0, 0.52, length / 2 + 0.04);
  group.add(frontBumper);

  const rearBumper = frontBumper.clone();
  rearBumper.position.z = -length / 2 - 0.04;
  group.add(rearBumper);

  const grille = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.48, 0.24, 0.06),
    chromeMat,
  );
  grille.position.set(0, isBus ? 1.05 : 0.8, length / 2 + 0.03);
  group.add(grille);

  if (isBus) {
    const windowBand = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.04, 1.05, length * 0.88),
      glassMat,
    );
    windowBand.position.y = 2.18;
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
      frontSign.position.set(0, 2.58, length / 2 + 0.03);
      group.add(frontSign);
    }
  } else {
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
      new THREE.BoxGeometry(width * 0.84, 0.09, cabinLen * 0.94),
      paintMat,
    );
    roof.position.y = cabin.position.y + cabinHeight / 2;
    roof.position.z = cabin.position.z;
    group.add(roof);

    // Side mirrors
    [-width / 2 - 0.1, width / 2 + 0.1].forEach((mx) => {
      const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.16), paintMat);
      mirror.position.set(mx, 1.24, length * 0.14);
      group.add(mirror);
    });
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
      new THREE.MeshBasicMaterial({ color: "#ff2a2a" }),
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

  if (opts.isTaxi) {
    const taxiSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.24, 0.34),
      new THREE.MeshStandardMaterial({
        color: "#facc15",
        emissive: "#eab308",
        emissiveIntensity: 0.7,
      }),
    );
    taxiSign.position.set(0, 1.94, 0.1);
    group.add(taxiSign);
  }

  // Emissive Headlights & Taillights (glows with Bloom!)
  const headMat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    emissive: "#fef9c3",
    emissiveIntensity: 1.8,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: "#ef4444",
    emissive: "#ff1744",
    emissiveIntensity: 1.6,
  });
  [-width * 0.35, width * 0.35].forEach((xPos) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.08), headMat);
    hl.position.set(xPos, isBus ? 1.05 : 0.84, length / 2 + 0.03);
    group.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.08), tailMat);
    tl.position.set(xPos, isBus ? 1.05 : 0.84, -length / 2 - 0.03);
    group.add(tl);
  });

  // Wheels + Alloy Rims
  const wheelRadius = isBus ? 0.56 : 0.38;
  const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.28, 20);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelRadius * 0.58, wheelRadius * 0.58, 0.3, 14);
  rimGeo.rotateZ(Math.PI / 2);

  const zOffsets = isBus ? [-3.3, 3.3] : [-length * 0.31, length * 0.31];
  zOffsets.forEach((zOff) => {
    [-width / 2 - 0.04, width / 2 + 0.04].forEach((xOff) => {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.position.set(xOff, wheelRadius, zOff);
      wheel.castShadow = true;
      group.add(wheel);

      const rim = new THREE.Mesh(rimGeo, chromeMat);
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
    color: "#e2e8f0",
    metalness: 0.85,
    roughness: 0.22,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: "#0ea5e9",
    emissive: "#0284c7",
    emissiveIntensity: 1.1,
    metalness: 0.65,
    roughness: 0.2,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(16, 20, 6, 16), steelMat);
  base.position.y = 3;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  for (let i = 0; i < 3; i += 1) {
    const angle = (i / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(2.8, 52, 2.8), steelMat);
    leg.position.set(Math.cos(angle) * 7, 26, Math.sin(angle) * 7);
    leg.rotation.z = Math.cos(angle) * 0.22;
    leg.rotation.x = -Math.sin(angle) * 0.22;
    leg.castShadow = true;
    group.add(leg);
  }

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 5.2, 115, 20), steelMat);
  shaft.position.y = 58;
  shaft.castShadow = true;
  group.add(shaft);

  const deck1 = new THREE.Mesh(new THREE.CylinderGeometry(11, 8, 9, 24), accentMat);
  deck1.position.y = 76;
  deck1.castShadow = true;
  group.add(deck1);

  const deck2 = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 9.5, 7, 24), steelMat);
  deck2.position.y = 85;
  group.add(deck2);

  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 2.2, 65, 14), steelMat);
  spire.position.y = 142;
  group.add(spire);

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(1.7, 14, 14),
    new THREE.MeshStandardMaterial({
      color: "#ef4444",
      emissive: "#ff1744",
      emissiveIntensity: 2.5,
    }),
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

  const baseMat = new THREE.MeshStandardMaterial({ color: "#f1f5f9", roughness: 0.65 });
  const domeMat = new THREE.MeshPhysicalMaterial({
    map: tex.chorsuDome,
    roughness: 0.28,
    metalness: 0.25,
    clearcoat: 0.7,
  });

  const hall = new THREE.Mesh(new THREE.CylinderGeometry(28, 30, 10, 32), baseMat);
  hall.position.y = 5;
  hall.castShadow = true;
  hall.receiveShadow = true;
  group.add(hall);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(27, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    domeMat,
  );
  dome.position.y = 9.5;
  dome.castShadow = true;
  group.add(dome);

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

  const glassMat = new THREE.MeshPhysicalMaterial({
    map: tex.skyscraper,
    roughness: 0.14,
    metalness: 0.78,
    clearcoat: 0.85,
  });

  const nestOne = new THREE.Mesh(new THREE.BoxGeometry(20, 132, 20), glassMat);
  nestOne.position.set(-28, 66, -26);
  nestOne.castShadow = true;
  nestOne.receiveShadow = true;
  group.add(nestOne);

  const nestCrown = new THREE.Mesh(
    new THREE.ConeGeometry(13, 24, 4),
    new THREE.MeshStandardMaterial({
      color: "#38bdf8",
      emissive: "#0ea5e9",
      emissiveIntensity: 1.4,
    }),
  );
  nestCrown.position.set(-28, 144, -26);
  nestCrown.rotation.y = Math.PI / 4;
  group.add(nestCrown);

  const towers = [
    { x: 30, z: -28, w: 18, h: 88, d: 18 },
    { x: 32, z: 26, w: 16, h: 74, d: 16 },
    { x: -32, z: 28, w: 18, h: 66, d: 16 },
  ];
  towers.forEach((t) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(t.w, t.h, t.d), glassMat);
    mesh.position.set(t.x, t.h / 2, t.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  });

  const fountainRim = new THREE.Mesh(
    new THREE.CylinderGeometry(12, 13.5, 1.2, 32),
    new THREE.MeshStandardMaterial({ color: "#e2e8f0", roughness: 0.35 }),
  );
  fountainRim.position.y = 0.6;
  group.add(fountainRim);

  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(11, 11, 1.3, 32),
    new THREE.MeshStandardMaterial({
      color: "#0ea5e9",
      emissive: "#0284c7",
      emissiveIntensity: 0.85,
      roughness: 0.08,
    }),
  );
  water.position.y = 0.65;
  group.add(water);

  // Glowing Fountain Water Jet Ring
  const jet = new THREE.Mesh(
    new THREE.ConeGeometry(3.2, 9, 16),
    new THREE.MeshStandardMaterial({
      color: "#bae6fd",
      emissive: "#38bdf8",
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0.72,
    }),
  );
  jet.position.y = 5.0;
  group.add(jet);

  const sign = createSignSprite("🏙️ TOSHKENT CITY", "#0f172a", "#38bdf8");
  sign.position.set(0, 15, 0);
  group.add(sign);

  return group;
}

export function buildAirport(tex: CityTextures): {
  group: THREE.Group;
  flyingPlane: THREE.Group;
} {
  const group = new THREE.Group();

  const runwayMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 150),
    new THREE.MeshStandardMaterial({ map: tex.runway, roughness: 0.85 }),
  );
  runwayMesh.rotation.x = -Math.PI / 2;
  runwayMesh.position.set(22, 0.08, 0);
  runwayMesh.receiveShadow = true;
  group.add(runwayMesh);

  const terminal = new THREE.Mesh(
    new THREE.BoxGeometry(36, 12, 24),
    new THREE.MeshPhysicalMaterial({ map: tex.skyscraper, roughness: 0.25, metalness: 0.6 }),
  );
  terminal.position.set(-20, 6, 0);
  terminal.castShadow = true;
  terminal.receiveShadow = true;
  group.add(terminal);

  const towerStem = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 3.5, 28, 16),
    new THREE.MeshStandardMaterial({ color: "#e2e8f0" }),
  );
  towerStem.position.set(-26, 14, -22);
  towerStem.castShadow = true;
  group.add(towerStem);

  const towerCab = new THREE.Mesh(
    new THREE.CylinderGeometry(5.5, 4, 5, 16),
    new THREE.MeshStandardMaterial({
      color: "#0ea5e9",
      emissive: "#0284c7",
      emissiveIntensity: 0.9,
    }),
  );
  towerCab.position.set(-26, 29, -22);
  group.add(towerCab);

  const makePlane = () => {
    const p = new THREE.Group();
    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: "#f8fafc",
      roughness: 0.22,
      clearcoat: 0.8,
    });
    const tealMat = new THREE.MeshStandardMaterial({ color: "#06b6d4", roughness: 0.3 });

    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.5, 16, 20), whiteMat);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.position.y = 2.5;
    fuselage.castShadow = true;
    p.add(fuselage);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.2, 20), whiteMat);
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

export function buildApartmentInterior(tex: CityTextures): THREE.Group {
  const room = new THREE.Group();

  const floorMat = new THREE.MeshStandardMaterial({
    map: tex.parquetFloor,
    roughness: 0.42,
    metalness: 0.1,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: tex.wallpaper,
    roughness: 0.85,
  });
  const rugMat = new THREE.MeshStandardMaterial({
    map: tex.uzbekRug,
    roughness: 0.9,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#5c3a21", roughness: 0.48 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: "#3b2313", roughness: 0.5 });
  const mattressMat = new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.75 });
  const blanketMat1 = new THREE.MeshStandardMaterial({ color: "#1d4ed8", roughness: 0.65 });
  const blanketMat2 = new THREE.MeshStandardMaterial({ color: "#0f766e", roughness: 0.65 });
  const sofaMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.68 });
  const marbleMat = new THREE.MeshStandardMaterial({
    map: tex.marbleCounter,
    roughness: 0.25,
    metalness: 0.1,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: "#cbd5e1",
    metalness: 0.85,
    roughness: 0.2,
  });

  // 1. Oak Parquet Floor (24 x 20)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(24, 0.4, 20), floorMat);
  floor.position.y = -0.2;
  floor.receiveShadow = true;
  room.add(floor);

  // Ornate Uzbek Rug
  const rug = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.08, 6.8), rugMat);
  rug.position.set(1.2, 0.04, 1.0);
  rug.receiveShadow = true;
  room.add(rug);

  // 2. Textured Walls + Baseboards + Ceiling
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(24, 7.4, 0.4), wallMat);
  wallBack.position.set(0, 3.7, -10);
  wallBack.receiveShadow = true;
  room.add(wallBack);

  const wallFront = new THREE.Mesh(new THREE.BoxGeometry(24, 7.4, 0.4), wallMat);
  wallFront.position.set(0, 3.7, 10);
  room.add(wallFront);

  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.4, 20), wallMat);
  wallLeft.position.set(-12, 3.7, 0);
  room.add(wallLeft);

  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 7.4, 20), wallMat);
  wallRight.position.set(12, 3.7, 0);
  room.add(wallRight);

  const baseboardMat = darkWoodMat;
  const bBack = new THREE.Mesh(new THREE.BoxGeometry(23.6, 0.25, 0.1), baseboardMat);
  bBack.position.set(0, 0.12, -9.75);
  room.add(bBack);
  const bLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.25, 19.6), baseboardMat);
  bLeft.position.set(-11.75, 0.12, 0);
  room.add(bLeft);

  const ceiling = new THREE.Mesh(
    new THREE.BoxGeometry(24, 0.4, 20),
    new THREE.MeshStandardMaterial({ color: "#f8fafc", roughness: 0.9 }),
  );
  ceiling.position.y = 7.4;
  room.add(ceiling);

  // 3. Panoramic Window looking at Tashkent Skyline + Curtains
  const windowFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.25, 4.4, 8.6),
    darkWoodMat,
  );
  windowFrame.position.set(-11.75, 3.8, -0.5);
  room.add(windowFrame);

  const windowView = new THREE.Mesh(
    new THREE.PlaneGeometry(8.1, 4.0),
    new THREE.MeshStandardMaterial({
      map: tex.windowSkyline,
      emissive: "#bae6fd",
      emissiveMap: tex.windowSkyline,
      emissiveIntensity: 0.65,
    }),
  );
  windowView.rotation.y = Math.PI / 2;
  windowView.position.set(-11.6, 3.8, -0.5);
  room.add(windowView);

  const curtainMat = new THREE.MeshStandardMaterial({ color: "#1e3a8a", roughness: 0.85 });
  [-5.0, 4.0].forEach((cz) => {
    const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.2, 1.1), curtainMat);
    curtain.position.set(-11.5, 3.7, cz);
    room.add(curtain);
  });

  // 4. Two Luxury Beds (Krovatlar) + Bedside Nightstands & Warm Lamps
  const buildBed = (bx: number, bz: number, blanketMat: THREE.MeshStandardMaterial) => {
    const bed = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.55, 5.6), woodMat);
    frame.position.y = 0.28;
    frame.castShadow = true;
    frame.receiveShadow = true;
    bed.add(frame);

    const headboard = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.75, 0.28), darkWoodMat);
    headboard.position.set(0, 1.0, -2.66);
    headboard.castShadow = true;
    bed.add(headboard);

    const mattress = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.42, 5.1), mattressMat);
    mattress.position.y = 0.72;
    mattress.castShadow = true;
    bed.add(mattress);

    const duvet = new THREE.Mesh(new THREE.BoxGeometry(4.08, 0.46, 3.3), blanketMat);
    duvet.position.set(0, 0.75, 0.85);
    duvet.castShadow = true;
    bed.add(duvet);

    [-0.95, 0.95].forEach((px) => {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.26, 0.95), mattressMat);
      pillow.position.set(px, 1.05, -1.85);
      pillow.castShadow = true;
      bed.add(pillow);
    });

    // Nightstand + Glowing Lamp
    const stand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), woodMat);
    stand.position.set(2.9, 0.55, -2.0);
    stand.castShadow = true;
    bed.add(stand);

    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.45, 12), steelMat);
    lampBase.position.set(2.9, 1.32, -2.0);
    bed.add(lampBase);

    const lampShade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.36, 0.42, 14),
      new THREE.MeshStandardMaterial({
        color: "#fef3c7",
        emissive: "#fde68a",
        emissiveIntensity: 1.4,
      }),
    );
    lampShade.position.set(2.9, 1.7, -2.0);
    bed.add(lampShade);

    bed.position.set(bx, 0, bz);
    return bed;
  };

  room.add(buildBed(-8.5, -6.5, blanketMat1));
  room.add(buildBed(-8.5, 5.2, blanketMat2));

  // 5. Plush Sofa with Cushions + Glass Coffee Table with Choynak
  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.95, 2.2), sofaMat);
  sofaBase.position.set(1.2, 0.48, -2.7);
  sofaBase.castShadow = true;
  sofaBase.receiveShadow = true;
  room.add(sofaBase);

  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.45, 0.5), sofaMat);
  sofaBack.position.set(1.2, 1.15, -3.55);
  sofaBack.castShadow = true;
  room.add(sofaBack);

  const cushionColors = ["#f59e0b", "#ef4444", "#38bdf8"];
  [-1.6, 1.2, 3.2].forEach((cx, i) => {
    const cushion = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.65, 0.4),
      new THREE.MeshStandardMaterial({ color: cushionColors[i % cushionColors.length] }),
    );
    cushion.position.set(cx, 1.2, -3.15);
    cushion.rotation.x = -0.2;
    room.add(cushion);
  });

  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.6, 1.6), darkWoodMat);
  coffeeTable.position.set(1.2, 0.3, 0.4);
  coffeeTable.castShadow = true;
  room.add(coffeeTable);

  // Choynak (Teapot) on table
  const choynak = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 12, 12),
    new THREE.MeshStandardMaterial({ color: "#0284c7", metalness: 0.4, roughness: 0.2 }),
  );
  choynak.position.set(1.2, 0.85, 0.4);
  room.add(choynak);

  // 6. Media Console & 4K Smart TV
  const tvStand = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.95, 1.2), darkWoodMat);
  tvStand.position.set(1.2, 0.48, 8.2);
  tvStand.castShadow = true;
  room.add(tvStand);

  const tvFrame = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 2.5, 0.16),
    new THREE.MeshStandardMaterial({ color: "#020617", roughness: 0.3 }),
  );
  tvFrame.position.set(1.2, 2.35, 8.25);
  room.add(tvFrame);

  const tvScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(4.15, 2.25),
    new THREE.MeshStandardMaterial({
      map: tex.tvBroadcast,
      emissive: "#ffffff",
      emissiveMap: tex.tvBroadcast,
      emissiveIntensity: 0.95,
    }),
  );
  tvScreen.rotation.y = Math.PI;
  tvScreen.position.set(1.2, 2.35, 8.15);
  room.add(tvScreen);

  // 7. Tall Wardrobe (Kiyim javoni) with Mirror
  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(3.8, 4.8, 1.5), darkWoodMat);
  wardrobe.position.set(-2.5, 2.4, -8.8);
  wardrobe.castShadow = true;
  room.add(wardrobe);

  const mirror = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 3.8),
    new THREE.MeshStandardMaterial({ color: "#e0f2fe", metalness: 0.95, roughness: 0.05 }),
  );
  mirror.position.set(-2.5, 2.5, -8.02);
  room.add(mirror);

  // 8. Kitchen Area (Fridge, Marble Counter, Dining Table + 4 Chairs)
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(1.9, 4.2, 1.8), steelMat);
  fridge.position.set(10.5, 2.1, -8.2);
  fridge.castShadow = true;
  room.add(fridge);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.8, 1.8), marbleMat);
  counter.position.set(6.5, 0.9, -8.6);
  counter.castShadow = true;
  room.add(counter);

  const diningTable = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.35, 2.4), woodMat);
  diningTable.position.set(8.2, 0.68, -2.5);
  diningTable.castShadow = true;
  room.add(diningTable);

  [
    [6.1, -2.5],
    [10.3, -2.5],
    [8.2, -4.1],
    [8.2, -0.9],
  ].forEach(([cx, cz]) => {
    const chair = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.1, 0.95), sofaMat);
    chair.position.set(cx, 0.55, cz);
    chair.castShadow = true;
    room.add(chair);
  });

  // 9. Potted Plant & Chandelier
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.4, 0.9, 12),
    new THREE.MeshStandardMaterial({ color: "#b45309" }),
  );
  pot.position.set(-5.2, 0.45, 8.2);
  room.add(pot);

  const plant = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 10, 10),
    new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.8 }),
  );
  plant.position.set(-5.2, 1.55, 8.2);
  room.add(plant);

  const chandelier = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 0.9, 0.35, 16),
    new THREE.MeshStandardMaterial({
      color: "#fef08a",
      emissive: "#fde047",
      emissiveIntensity: 1.6,
    }),
  );
  chandelier.position.set(0, 6.85, 0);
  room.add(chandelier);

  // 10. Lift Exit Door
  const exitDoor = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 4.6, 0.35),
    new THREE.MeshStandardMaterial({ color: "#0f172a", metalness: 0.75, roughness: 0.2 }),
  );
  exitDoor.position.set(9.5, 2.3, 9.65);
  room.add(exitDoor);

  const doorSign = createSignSprite("🛗 LIFT (1-QAVAT KO'CHA)", "#0f172a", "#4ade80");
  doorSign.position.set(9.5, 5.2, 9.15);
  doorSign.scale.set(5.5, 1.4, 1);
  room.add(doorSign);

  // 11. Properly Scaled Physical Lighting for Three.js r174 (bright, warm, crystal clear!)
  const mainCeilingLight = new THREE.PointLight("#fff7ed", 95, 36, 1.25);
  mainCeilingLight.position.set(0, 6.2, 0);
  mainCeilingLight.castShadow = true;
  mainCeilingLight.shadow.bias = -0.002;
  room.add(mainCeilingLight);

  const bedroomLight = new THREE.PointLight("#fde68a", 65, 24, 1.25);
  bedroomLight.position.set(-7.5, 5.8, -4.5);
  room.add(bedroomLight);

  const bedroomLight2 = new THREE.PointLight("#fde68a", 55, 22, 1.25);
  bedroomLight2.position.set(-7.5, 5.8, 5.0);
  room.add(bedroomLight2);

  const kitchenLight = new THREE.PointLight("#f8fafc", 70, 26, 1.25);
  kitchenLight.position.set(7.8, 6.0, -4.0);
  room.add(kitchenLight);

  const windowBounce = new THREE.DirectionalLight("#e0f2fe", 1.1);
  windowBounce.position.set(-10, 5, 0);
  windowBounce.target.position.set(0, 2.2, 0);
  room.add(windowBounce);
  room.add(windowBounce.target);

  return room;
}
