import * as THREE from "three";
import {
  BUS_ROUTES,
  BUSINESS_TEMPLATES,
  FRIENDS_DATA,
  LANDMARKS,
  METRO_STATIONS,
  OUTFITS,
  ROAD_STEP,
  UZBEK_CARS,
  WORLD_HALF_SIZE,
  formatSom,
} from "@/data/toshkentData";
import { gameAudio } from "@/engine/audioSystem";
import {
  type CharacterRig,
  buildAirport,
  buildApartmentInterior,
  buildCharacterMesh,
  buildChorsuBozori,
  buildTeleminora,
  buildToshkentCity,
  buildVehicleMesh,
  createSignSprite,
} from "@/engine/meshBuilders";
import { type CityTextures, createCityTextures } from "@/engine/proceduralTextures";
import type {
  ActiveMission,
  ActiveBubble,
  GameHudState,
  GraphicsMode,
  MissionDef,
  OwnedBusinessState,
  SceneLocation,
} from "@/types/game";

const SAVE_KEY = "toshkent_city_gta_save_v1";
const INTERIOR_ORIGIN = new THREE.Vector3(5000, 0, 5000);

interface BuildingCollider {
  x: number;
  z: number;
  halfW: number;
  halfD: number;
}

interface TrafficCar {
  mesh: THREE.Group;
  x: number;
  z: number;
  dirX: number;
  dirZ: number;
  speed: number;
}

interface ActiveBus {
  mesh: THREE.Group;
  routeIndex: number;
  segIndex: number;
  segT: number;
  x: number;
  z: number;
}

interface FriendEntity {
  id: string;
  name: string;
  rig: CharacterRig;
  homeX: number;
  homeZ: number;
  x: number;
  z: number;
  yaw: number;
  greetedPlayer: boolean;
  lastSpokeAt: number;
}

interface PoliceUnit {
  mesh: THREE.Group;
  x: number;
  z: number;
  yaw: number;
  redLight: THREE.Mesh;
  blueLight: THREE.Mesh;
}

export interface PersistedSaveData {
  money: number;
  hp: number;
  hunger: number;
  energy: number;
  ownedCars: string[];
  activeCarId: string | null;
  ownedOutfits: string[];
  activeOutfitId: string;
  groceries: Record<string, number>;
  businesses: Record<string, OwnedBusinessState>;
  timeOfDay: number;
}

export class GameEngine {
  private container: HTMLElement;
  private onHudUpdate: (hud: GameHudState) => void;
  private onActionTrigger: (
    kind: string,
    payload?: string,
  ) => void;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private textures!: CityTextures;

  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private ambientLight!: THREE.AmbientLight;
  private skyscraperMaterials: THREE.MeshStandardMaterial[] = [];
  private teleBeacon!: THREE.Mesh;
  private flyingPlane!: THREE.Group;

  private playerRig!: CharacterRig;
  private playerCarMesh: THREE.Group | null = null;
  private playerCarPos = new THREE.Vector3(-262, 0, 232);
  private playerCarYaw = 0;

  private playerPos = new THREE.Vector3(-272, 0, 226);
  private playerYaw = Math.PI;
  private interiorPos = new THREE.Vector3(5004, 0, 5006);
  private interiorYaw = Math.PI;

  private sceneLocation: SceneLocation = "outside";
  private elevatorFloor = 1;
  private graphics: GraphicsMode = "ultra4k";

  private money = 500000;
  private hp = 100;
  private hunger = 90;
  private energy = 100;
  private wantedStars = 0;
  private wantedDecayTimer = 0;

  private inVehicle = false;
  private speed = 0;
  private ownedCars: string[] = [];
  private activeCarId: string | null = null;
  private ownedOutfits: string[] = ["default"];
  private activeOutfitId = "default";
  private groceries: Record<string, number> = { non: 2, choy: 1 };
  private businesses: Record<string, OwnedBusinessState> = {};
  private businessVisuals: Record<string, THREE.Group> = {};

  private timeOfDay = 11.5; // 11:30 AM sunny Tashkent
  private activeMission: ActiveMission | null = null;
  private gpsTarget: { name: string; x: number; z: number } | null = null;
  private gpsLine: THREE.Line | null = null;
  private gpsBeacon: THREE.Mesh | null = null;

  private colliders: BuildingCollider[] = [];
  private trafficCars: TrafficCar[] = [];
  private buses: ActiveBus[] = [];
  private friends: FriendEntity[] = [];
  private policeUnits: PoliceUnit[] = [];
  private bubbles: ActiveBubble[] = [];
  private speechLog: Array<{ id: string; speaker: string; text: string; time: string }> = [];

  private keys: Record<string, boolean> = {};
  private touchMove = { x: 0, y: 0, sprint: false };
  private camYaw = 0;
  private camPitch = 0.36;
  private camDist = 14;
  private isDraggingCam = false;
  private lastPointer = { x: 0, y: 0 };

  private animFrameId = 0;
  private lastTime = 0;
  private hudEmitAcc = 0;
  private businessTickAcc = 0;
  private friendChatterTimer = 3;
  private sirenTimer = 0;
  private disposed = false;

  constructor(
    container: HTMLElement,
    onHudUpdate: (hud: GameHudState) => void,
    onActionTrigger: (kind: string, payload?: string) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onActionTrigger = onActionTrigger;

    this.initDefaults();
    this.loadSave();
    this.initThree();
    this.buildWorld();
    this.rebuildPlayerOutfit();
    this.spawnOwnedCarIfAny();
    this.rebuildBusinessVisuals();
    this.bindEvents();

    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private initDefaults() {
    BUSINESS_TEMPLATES.forEach((b) => {
      this.businesses[b.id] = { id: b.id, level: 0, storedIncome: 0 };
    });
  }

  private loadSave() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<PersistedSaveData>;
      if (typeof saved.money === "number") this.money = saved.money;
      if (typeof saved.hp === "number") this.hp = saved.hp;
      if (typeof saved.hunger === "number") this.hunger = saved.hunger;
      if (typeof saved.energy === "number") this.energy = saved.energy;
      if (Array.isArray(saved.ownedCars)) this.ownedCars = saved.ownedCars;
      if (saved.activeCarId !== undefined) this.activeCarId = saved.activeCarId;
      if (Array.isArray(saved.ownedOutfits)) this.ownedOutfits = saved.ownedOutfits;
      if (saved.activeOutfitId) this.activeOutfitId = saved.activeOutfitId;
      if (saved.groceries) this.groceries = saved.groceries;
      if (saved.businesses) {
        this.businesses = { ...this.businesses, ...saved.businesses };
      }
      if (typeof saved.timeOfDay === "number") this.timeOfDay = saved.timeOfDay;
    } catch {
      // Ignore corrupted save
    }
  }

  public saveProgress() {
    try {
      const payload: PersistedSaveData = {
        money: this.money,
        hp: this.hp,
        hunger: this.hunger,
        energy: this.energy,
        ownedCars: this.ownedCars,
        activeCarId: this.activeCarId,
        ownedOutfits: this.ownedOutfits,
        activeOutfitId: this.activeOutfitId,
        groceries: this.groceries,
        businesses: this.businesses,
        timeOfDay: this.timeOfDay,
      };
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }

  private initThree() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#7dd3fc");
    this.scene.fog = new THREE.FogExp2("#7dd3fc", 0.0014);

    this.camera = new THREE.PerspectiveCamera(60, w / h, 0.25, 1300);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.applyGraphicsQuality(this.graphics);

    this.container.appendChild(this.renderer.domElement);

    const maxAniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.textures = createCityTextures(maxAniso);

    // Lighting
    this.ambientLight = new THREE.AmbientLight("#ffffff", 0.45);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight("#bae6fd", "#1e293b", 0.65);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight("#fffbeb", 1.85);
    this.sunLight.position.set(160, 240, 120);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 700;
    const d = 170;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
  }

  public setGraphicsMode(mode: GraphicsMode) {
    this.graphics = mode;
    this.applyGraphicsQuality(mode);
    this.emitHud();
  }

  private applyGraphicsQuality(mode: GraphicsMode) {
    if (!this.renderer) return;
    const dpr = window.devicePixelRatio || 1;
    this.renderer.setPixelRatio(
      mode === "ultra4k" ? Math.min(dpr * 1.25, 2.5) : Math.min(dpr, 1.4),
    );
    this.renderer.shadowMap.enabled = true;
  }

  private buildWorld() {
    // 1. Ground & Sidewalk Grid
    const grass = new THREE.Mesh(
      new THREE.PlaneGeometry(WORLD_HALF_SIZE * 2 + 240, WORLD_HALF_SIZE * 2 + 240),
      new THREE.MeshStandardMaterial({ map: this.textures.grass, roughness: 0.95 }),
    );
    grass.rotation.x = -Math.PI / 2;
    grass.receiveShadow = true;
    this.scene.add(grass);

    // Asphalt Avenues every ROAD_STEP
    const roadMat = new THREE.MeshStandardMaterial({
      map: this.textures.asphalt,
      roughness: 0.85,
    });
    const roadWidth = 22;
    const totalLen = WORLD_HALF_SIZE * 2;
    const coords = [-560, -420, -280, -140, 0, 140, 280, 420, 560];

    const lineMat = new THREE.MeshBasicMaterial({ color: "#f8fafc" });

    coords.forEach((pos) => {
      const roadH = new THREE.Mesh(new THREE.PlaneGeometry(totalLen, roadWidth), roadMat);
      roadH.rotation.x = -Math.PI / 2;
      roadH.position.set(0, 0.04, pos);
      roadH.receiveShadow = true;
      this.scene.add(roadH);

      const roadV = new THREE.Mesh(new THREE.PlaneGeometry(roadWidth, totalLen), roadMat);
      roadV.rotation.x = -Math.PI / 2;
      roadV.position.set(pos, 0.045, 0);
      roadV.receiveShadow = true;
      this.scene.add(roadV);

      // Dashed center lines
      for (let d = -WORLD_HALF_SIZE + 20; d < WORLD_HALF_SIZE; d += 26) {
        const dashH = new THREE.Mesh(new THREE.PlaneGeometry(10, 0.45), lineMat);
        dashH.rotation.x = -Math.PI / 2;
        dashH.position.set(d, 0.06, pos);
        this.scene.add(dashH);

        const dashV = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 10), lineMat);
        dashV.rotation.x = -Math.PI / 2;
        dashV.position.set(pos, 0.065, d);
        this.scene.add(dashV);
      }
    });

    // Tashkent City Marble Plaza
    const cityPlaza = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 110),
      new THREE.MeshStandardMaterial({ map: this.textures.sidewalk, roughness: 0.5 }),
    );
    cityPlaza.rotation.x = -Math.PI / 2;
    cityPlaza.position.set(0, 0.055, 0);
    cityPlaza.receiveShadow = true;
    this.scene.add(cityPlaza);

    // 2. Iconic Landmarks
    const city = buildToshkentCity(this.textures);
    this.scene.add(city);

    const tele = buildTeleminora();
    tele.group.position.set(190, 0, -350);
    this.scene.add(tele.group);
    this.teleBeacon = tele.beacon;
    this.colliders.push({ x: 190, z: -350, halfW: 15, halfD: 15 });

    const chorsu = buildChorsuBozori(this.textures);
    chorsu.position.set(-350, 0, -240);
    this.scene.add(chorsu);
    this.colliders.push({ x: -350, z: -240, halfW: 26, halfD: 26 });

    const airport = buildAirport(this.textures);
    airport.group.position.set(470, 0, 370);
    this.scene.add(airport.group);
    this.flyingPlane = airport.flyingPlane;
    this.scene.add(this.flyingPlane);
    this.colliders.push({ x: 450, z: 370, halfW: 18, halfD: 12 });

    // 3. Player's Dom (9-story residential block + Lift entrance)
    this.buildPlayerDom(-280, 210);

    // 4. UzAuto Avtosalon, Clothing Store, Korzinka Magazin, Qora Bozor
    this.buildShopBuilding(240, 110, 24, 10, 18, "#f59e0b", "🚗 UzAuto AVTOSALON");
    // Showcase Tico outside Avtosalon
    const demoCar = buildVehicleMesh({ bodyStyle: "hatch", color: "#facc15" });
    demoCar.position.set(240, 0.5, 125);
    demoCar.rotation.y = 0.5;
    this.scene.add(demoCar);

    this.buildShopBuilding(-115, 115, 18, 8, 16, "#ec4899", "👕 KIYIM DO'KONI");
    this.buildShopBuilding(-205, 115, 18, 8, 16, "#10b981", "🏪 KORZINKA 24/7");
    this.buildShopBuilding(-470, 390, 20, 7, 16, "#991b1b", "🕶️ QORA BOZOR (BANDITLAR)");

    // 5. Metro Stations & Bus Stops
    METRO_STATIONS.forEach((st) => {
      const mGroup = new THREE.Group();
      const kiosk = new THREE.Mesh(
        new THREE.BoxGeometry(6, 4, 6),
        new THREE.MeshStandardMaterial({ color: st.lineColor }),
      );
      kiosk.position.y = 2;
      kiosk.castShadow = true;
      mGroup.add(kiosk);

      const sign = createSignSprite(`Ⓜ️ ${st.name}`, "#0f172a", "#38bdf8");
      sign.position.set(0, 6.8, 0);
      sign.scale.set(13, 3.2, 1);
      mGroup.add(sign);

      mGroup.position.set(st.x, 0, st.z);
      this.scene.add(mGroup);
    });

    // Bus stops near major landmarks
    BUS_ROUTES.forEach((route, idx) => {
      const stopPt = route.waypoints[0];
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 4.2, 8),
        new THREE.MeshStandardMaterial({ color: "#cbd5e1" }),
      );
      pole.position.set(stopPt.x + 12, 2.1, stopPt.z + 12);
      this.scene.add(pole);

      const badge = createSignSprite(`🚌 AVTOBUS №${route.number}`, "#064e3b", "#fde047");
      badge.position.set(stopPt.x + 12, 5.2, stopPt.z + 12);
      badge.scale.set(9, 2.3, 1);
      this.scene.add(badge);

      // Spawn actual driving Tashkent Bus
      const busMesh = buildVehicleMesh({
        bodyStyle: "bus",
        color: idx % 2 === 0 ? "#16a34a" : "#0284c7",
        busNumber: route.number,
      });
      busMesh.position.set(stopPt.x, 0, stopPt.z);
      this.scene.add(busMesh);
      this.buses.push({
        mesh: busMesh,
        routeIndex: idx,
        segIndex: 0,
        segT: 0,
        x: stopPt.x,
        z: stopPt.z,
      });
    });

    // 6. Many Additional Residential Houses (Domlar) & Trees across City Blocks
    this.populateCityBlocks();

    // 7. Apartment Interior (Isolated at 5000, 0, 5000)
    const interior = buildApartmentInterior();
    interior.position.copy(INTERIOR_ORIGIN);
    this.scene.add(interior);

    // 8. Friends NPCs
    FRIENDS_DATA.forEach((f) => {
      const rig = buildCharacterMesh(f.shirtColor, "#1e293b");
      rig.root.position.set(f.x, 0, f.z);
      this.scene.add(rig.root);

      const tag = createSignSprite(f.name, "rgba(15,23,42,0.85)", f.color);
      tag.position.set(0, 3.3, 0);
      tag.scale.set(5, 1.3, 1);
      rig.root.add(tag);

      this.friends.push({
        id: f.id,
        name: f.name,
        rig,
        homeX: f.x,
        homeZ: f.z,
        x: f.x,
        z: f.z,
        yaw: 0,
        greetedPlayer: false,
        lastSpokeAt: 0,
      });
    });

    // 9. NPC Uzbek Traffic Cars
    const npcStyles: Array<{ style: "hatch" | "van" | "sedan"; color: string }> = [
      { style: "van", color: "#f8fafc" }, // Damas
      { style: "hatch", color: "#facc15" }, // Tico
      { style: "sedan", color: "#e2e8f0" }, // Nexia 3
      { style: "sedan", color: "#94a3b8" }, // Cobalt
      { style: "sedan", color: "#0f172a" }, // Gentra
      { style: "hatch", color: "#38bdf8" }, // Matiz
    ];
    for (let i = 0; i < 20; i += 1) {
      const spec = npcStyles[i % npcStyles.length];
      const mesh = buildVehicleMesh({
        bodyStyle: spec.style,
        color: spec.color,
        isTaxi: i % 4 === 0,
      });
      const horiz = i % 2 === 0;
      const lane = coords[(i * 3) % coords.length];
      const offset = ((i * 173) % 900) - 450;
      const x = horiz ? offset : lane + 4.5;
      const z = horiz ? lane + 4.5 : offset;
      mesh.position.set(x, 0, z);
      this.scene.add(mesh);
      this.trafficCars.push({
        mesh,
        x,
        z,
        dirX: horiz ? (i % 4 === 0 ? 1 : -1) : 0,
        dirZ: horiz ? 0 : i % 4 === 1 ? 1 : -1,
        speed: 14 + (i % 5) * 3,
      });
    }

    // 10. Player Character
    this.playerRig = buildCharacterMesh("#3390ec", "#1e293b");
    this.playerRig.root.position.copy(this.playerPos);
    this.scene.add(this.playerRig.root);
  }

  private buildPlayerDom(x: number, z: number) {
    const dom = new THREE.Mesh(
      new THREE.BoxGeometry(26, 36, 18),
      new THREE.MeshStandardMaterial({ map: this.textures.domFacade, roughness: 0.75 }),
    );
    dom.position.set(x, 18, z);
    dom.castShadow = true;
    dom.receiveShadow = true;
    this.scene.add(dom);
    this.colliders.push({ x, z, halfW: 13, halfD: 9 });

    // Glowing Pod'ezd & Lift Entry
    const entry = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 4.5, 2.2),
      new THREE.MeshStandardMaterial({
        color: "#0f172a",
        emissive: "#22c55e",
        emissiveIntensity: 0.4,
      }),
    );
    entry.position.set(x, 2.25, z + 9.5);
    this.scene.add(entry);

    const sign = createSignSprite("🏠 UYIM (7-QAVAT • LIFT)", "#052e16", "#4ade80");
    sign.position.set(x, 8.5, z + 11);
    this.scene.add(sign);
  }

  private buildShopBuilding(
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    accent: string,
    label: string,
  ) {
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.6 }),
    );
    body.position.set(x, h / 2, z);
    body.castShadow = true;
    body.receiveShadow = true;
    this.scene.add(body);

    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.6, 1.4, d + 0.6),
      new THREE.MeshStandardMaterial({
        color: accent,
        emissive: accent,
        emissiveIntensity: 0.35,
      }),
    );
    trim.position.set(x, h - 0.8, z);
    this.scene.add(trim);

    const sign = createSignSprite(label, "#0f172a", "#ffffff");
    sign.position.set(x, h + 3.5, z);
    this.scene.add(sign);

    this.colliders.push({ x, z, halfW: w / 2, halfD: d / 2 });
  }

  private populateCityBlocks() {
    const skyMat = new THREE.MeshStandardMaterial({
      map: this.textures.skyscraper,
      roughness: 0.25,
      metalness: 0.6,
    });
    this.skyscraperMaterials.push(skyMat);

    const domMat = new THREE.MeshStandardMaterial({
      map: this.textures.domFacade,
      roughness: 0.8,
    });

    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: "#5c4033" });
    const treeLeafMat = new THREE.MeshStandardMaterial({ color: "#15803d", roughness: 0.85 });

    const blockCenters = [-490, -350, -210, -70, 70, 210, 350, 490];
    const protectedSpots = [
      ...LANDMARKS.map((l) => ({ x: l.x, z: l.z, r: 58 })),
      ...BUSINESS_TEMPLATES.map((b) => ({ x: b.x, z: b.z, r: 28 })),
    ];

    blockCenters.forEach((bx, ix) => {
      blockCenters.forEach((bz, iz) => {
        const tooClose = protectedSpots.some(
          (p) => Math.hypot(bx - p.x, bz - p.z) < p.r,
        );
        if (tooClose) return;

        // Place 2 residential domlar / skyscrapers per city block
        const seed = (ix * 13 + iz * 7) % 5;
        const isTower = Math.abs(bx) <= 210 && Math.abs(bz) <= 210 && seed % 2 === 0;
        const h = isTower ? 38 + seed * 12 : 20 + seed * 6;
        const w = 24 + (seed % 3) * 4;
        const d = 18 + (seed % 2) * 4;

        const bldg = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, d),
          isTower ? skyMat : domMat,
        );
        bldg.position.set(bx - 18, h / 2, bz - 15);
        bldg.castShadow = true;
        bldg.receiveShadow = true;
        this.scene.add(bldg);
        this.colliders.push({ x: bx - 18, z: bz - 15, halfW: w / 2, halfD: d / 2 });

        // Second building in the same block
        const h2 = 18 + ((seed + 2) % 4) * 7;
        const bldg2 = new THREE.Mesh(
          new THREE.BoxGeometry(20, h2, 16),
          domMat,
        );
        bldg2.position.set(bx + 20, h2 / 2, bz + 18);
        bldg2.castShadow = true;
        bldg2.receiveShadow = true;
        this.scene.add(bldg2);
        this.colliders.push({ x: bx + 20, z: bz + 18, halfW: 10, halfD: 8 });

        // Green Tashkent trees in every block
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 3.2, 6), treeTrunkMat);
        trunk.position.set(bx + 20, 1.6, bz - 20);
        this.scene.add(trunk);

        const leaves = new THREE.Mesh(new THREE.SphereGeometry(2.6, 8, 8), treeLeafMat);
        leaves.position.set(bx + 20, 4.4, bz - 20);
        leaves.castShadow = true;
        this.scene.add(leaves);
      });
    });
  }

  public rebuildPlayerOutfit() {
    const outfit = OUTFITS.find((o) => o.id === this.activeOutfitId) ?? OUTFITS[0];
    if (!this.playerRig) return;
    (this.playerRig.shirtMesh.material as THREE.MeshStandardMaterial).color.set(
      outfit.shirtColor,
    );
    (this.playerRig.pantsMesh.material as THREE.MeshStandardMaterial).color.set(
      outfit.pantsColor,
    );
    this.playerRig.hatMesh.visible = Boolean(outfit.hatColor);
    if (outfit.hatColor) {
      (this.playerRig.hatMesh.material as THREE.MeshStandardMaterial).color.set(
        outfit.hatColor,
      );
    }
  }

  public spawnOwnedCarIfAny(nearPlayer = false) {
    if (this.playerCarMesh) {
      this.scene.remove(this.playerCarMesh);
      this.playerCarMesh = null;
    }
    if (!this.activeCarId) return;
    const spec = UZBEK_CARS.find((c) => c.id === this.activeCarId);
    if (!spec) return;

    this.playerCarMesh = buildVehicleMesh({
      bodyStyle: spec.bodyStyle,
      color: spec.color,
    });

    if (nearPlayer) {
      this.playerCarPos.set(this.playerPos.x + 6, 0, this.playerPos.z + 6);
    }
    this.playerCarMesh.position.copy(this.playerCarPos);
    this.playerCarMesh.rotation.y = this.playerCarYaw;
    this.scene.add(this.playerCarMesh);
  }

  public rebuildBusinessVisuals() {
    BUSINESS_TEMPLATES.forEach((tpl) => {
      const existing = this.businessVisuals[tpl.id];
      if (existing) {
        this.scene.remove(existing);
      }
      const state = this.businesses[tpl.id] ?? { id: tpl.id, level: 0, storedIncome: 0 };
      const g = new THREE.Group();
      g.position.set(tpl.x, 0, tpl.z);

      if (state.level === 0) {
        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(14, 0.25, 12),
          new THREE.MeshStandardMaterial({ color: "#334155" }),
        );
        pad.position.y = 0.12;
        g.add(pad);
        const sign = createSignSprite(`🏗️ BO'SH JOY: ${tpl.name}`, "#0f172a", "#fbbf24");
        sign.position.set(0, 5.5, 0);
        g.add(sign);
      } else {
        const h = 5 + state.level * 2.5;
        const shop = new THREE.Mesh(
          new THREE.BoxGeometry(14, h, 12),
          new THREE.MeshStandardMaterial({ color: "#1e293b", roughness: 0.5 }),
        );
        shop.position.y = h / 2;
        shop.castShadow = true;
        g.add(shop);

        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(15, 1.1, 13),
          new THREE.MeshStandardMaterial({
            color: tpl.color,
            emissive: tpl.color,
            emissiveIntensity: 0.35 + state.level * 0.15,
          }),
        );
        roof.position.y = h + 0.4;
        g.add(roof);

        const sign = createSignSprite(
          `💼 ${tpl.name} (Daraja ${state.level})`,
          "#064e3b",
          "#4ade80",
        );
        sign.position.set(0, h + 3.5, 0);
        g.add(sign);
      }

      this.scene.add(g);
      this.businessVisuals[tpl.id] = g;
    });
  }

  private bindEvents() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("resize", this.handleResize);

    const dom = this.renderer.domElement;
    dom.addEventListener("pointerdown", this.handlePointerDown);
    window.addEventListener("pointermove", this.handlePointerMove);
    window.addEventListener("pointerup", this.handlePointerUp);
    dom.addEventListener("wheel", this.handleWheel, { passive: true });
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    if (
      document.activeElement instanceof HTMLInputElement ||
      document.activeElement instanceof HTMLTextAreaElement
    ) {
      return;
    }
    gameAudio.unlock();
    const k = e.key.toLowerCase();
    this.keys[k] = true;

    if (k === "e" || k === "f") {
      this.triggerNearestInteraction();
    } else if (k === "h" && this.inVehicle) {
      gameAudio.playHorn();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.key.toLowerCase()] = false;
  };

  private handlePointerDown = (e: PointerEvent) => {
    gameAudio.unlock();
    this.isDraggingCam = true;
    this.lastPointer = { x: e.clientX, y: e.clientY };
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.isDraggingCam) return;
    const dx = e.clientX - this.lastPointer.x;
    const dy = e.clientY - this.lastPointer.y;
    this.lastPointer = { x: e.clientX, y: e.clientY };
    this.camYaw -= dx * 0.006;
    this.camPitch = Math.max(0.08, Math.min(1.15, this.camPitch + dy * 0.005));
  };

  private handlePointerUp = () => {
    this.isDraggingCam = false;
  };

  private handleWheel = (e: WheelEvent) => {
    this.camDist = Math.max(6, Math.min(34, this.camDist + e.deltaY * 0.01));
  };

  private handleResize = () => {
    if (!this.renderer || !this.camera) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  public setTouchInput(x: number, y: number, sprint: boolean) {
    this.touchMove = { x, y, sprint };
  }

  public setGpsTarget(target: { name: string; x: number; z: number } | null) {
    this.gpsTarget = target;
    if (this.gpsLine) {
      this.scene.remove(this.gpsLine);
      this.gpsLine.geometry.dispose();
      this.gpsLine = null;
    }
    if (this.gpsBeacon) {
      this.scene.remove(this.gpsBeacon);
      this.gpsBeacon.geometry.dispose();
      this.gpsBeacon = null;
    }
    if (target) {
      this.gpsBeacon = new THREE.Mesh(
        new THREE.CylinderGeometry(2.5, 2.5, 80, 16, 1, true),
        new THREE.MeshBasicMaterial({
          color: "#22c55e",
          transparent: true,
          opacity: 0.35,
          side: THREE.DoubleSide,
        }),
      );
      this.gpsBeacon.position.set(target.x, 40, target.z);
      this.scene.add(this.gpsBeacon);
      this.updateGpsLine();
    }
    this.emitHud();
  }

  public routeHome() {
    const home = LANDMARKS.find((l) => l.id === "home")!;
    this.setGpsTarget({ name: home.name, x: home.x, z: home.z + 14 });
    this.addSpeechLog("GPS Navigator", "Uyga qaytish yo'li xaritada va ko'chada belgilandi!");
  }

  private updateGpsLine() {
    if (!this.gpsTarget || this.sceneLocation !== "outside") return;
    if (this.gpsLine) {
      this.scene.remove(this.gpsLine);
      this.gpsLine.geometry.dispose();
    }

    const start = this.inVehicle ? this.playerCarPos : this.playerPos;
    const end = new THREE.Vector3(this.gpsTarget.x, 0.55, this.gpsTarget.z);
    // Road-aligned L-bend waypoint through nearest avenue
    const cornerX = Math.round(start.x / ROAD_STEP) * ROAD_STEP;
    const mid1 = new THREE.Vector3(cornerX, 0.55, start.z);
    const mid2 = new THREE.Vector3(cornerX, 0.55, end.z);

    const pts = [
      new THREE.Vector3(start.x, 0.55, start.z),
      mid1,
      mid2,
      end,
    ];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: "#22c55e" });
    this.gpsLine = new THREE.Line(geo, mat);
    this.scene.add(this.gpsLine);

    if (Math.hypot(start.x - end.x, start.z - end.z) < 14) {
      this.setGpsTarget(null);
      gameAudio.playCashSound();
      this.addSpeechLog("GPS Navigator", "Manzilga yetib keldingiz!");
    }
  }

  public enterDomElevator() {
    if (this.inVehicle) return;
    this.sceneLocation = "elevator";
    this.elevatorFloor = 1;
    gameAudio.playElevatorChime();
    this.emitHud();
  }

  public selectElevatorFloor(floor: number) {
    this.elevatorFloor = floor;
    gameAudio.playElevatorChime();
    if (floor === 7) {
      this.sceneLocation = "apartment";
      this.interiorPos.set(INTERIOR_ORIGIN.x + 8.5, 0, INTERIOR_ORIGIN.z + 6.5);
      this.interiorYaw = Math.PI;
    } else {
      this.sceneLocation = "outside";
      this.playerPos.set(-280, 0, 224);
      this.playerYaw = 0;
    }
    this.emitHud();
  }

  public sleepInBed() {
    this.hp = 100;
    this.energy = 100;
    this.timeOfDay = (this.timeOfDay + 7) % 24;
    this.saveProgress();
    gameAudio.playElevatorChime();
    this.addSpeechLog("Uyim", "Krovatda dam oldingiz — Jon va Energiya 100% tiklandi!");
    this.emitHud();
  }

  public eatGrocery(itemId: string, hungerAdd: number, hpAdd: number, label: string) {
    const qty = this.groceries[itemId] ?? 0;
    if (qty <= 0) return false;
    this.groceries[itemId] = qty - 1;
    this.hunger = Math.min(100, this.hunger + hungerAdd);
    this.hp = Math.min(100, this.hp + hpAdd);
    this.saveProgress();
    gameAudio.playCashSound();
    this.addSpeechLog("Ro'zg'or", `${label} yedingiz! To'qlik: ${Math.round(this.hunger)}%`);
    this.emitHud();
    return true;
  }

  public buyCar(carId: string): { ok: boolean; msg: string } {
    const spec = UZBEK_CARS.find((c) => c.id === carId);
    if (!spec) return { ok: false, msg: "Mashina topilmadi." };
    if (this.ownedCars.includes(carId)) {
      this.activeCarId = carId;
      this.spawnOwnedCarIfAny(true);
      this.saveProgress();
      this.emitHud();
      return { ok: true, msg: `${spec.name} ko'chaga chaqirildi!` };
    }
    if (this.money < spec.price) {
      return { ok: false, msg: `Pul yetarli emas (${formatSom(spec.price)} kerak).` };
    }
    this.money -= spec.price;
    this.ownedCars.push(carId);
    this.activeCarId = carId;
    this.playerCarPos.set(228, 0, 130);
    this.spawnOwnedCarIfAny(false);
    this.saveProgress();
    gameAudio.playCashSound();
    this.emitHud();
    return { ok: true, msg: `Tabriklaymiz! ${spec.name} sotib oldingiz!` };
  }

  public buyOrEquipOutfit(outfitId: string): { ok: boolean; msg: string } {
    const item = OUTFITS.find((o) => o.id === outfitId);
    if (!item) return { ok: false, msg: "Kiyim topilmadi." };
    if (!this.ownedOutfits.includes(outfitId)) {
      if (this.money < item.price) {
        return { ok: false, msg: `Pul yetarli emas (${formatSom(item.price)} kerak).` };
      }
      this.money -= item.price;
      this.ownedOutfits.push(outfitId);
    }
    this.activeOutfitId = outfitId;
    this.rebuildPlayerOutfit();
    this.saveProgress();
    gameAudio.playCashSound();
    this.emitHud();
    return { ok: true, msg: `${item.name} kiyildi!` };
  }

  public buyGrocery(itemId: string, price: number, label: string): { ok: boolean; msg: string } {
    if (this.money < price) {
      return { ok: false, msg: "Pul yetarli emas." };
    }
    this.money -= price;
    this.groceries[itemId] = (this.groceries[itemId] ?? 0) + 1;
    this.saveProgress();
    gameAudio.playCashSound();
    this.emitHud();
    return { ok: true, msg: `${label} xarid qilindi!` };
  }

  public buildOrUpgradeBusiness(bizId: string): { ok: boolean; msg: string } {
    const tpl = BUSINESS_TEMPLATES.find((b) => b.id === bizId);
    if (!tpl) return { ok: false, msg: "Biznes topilmadi." };
    const state = this.businesses[bizId] ?? { id: bizId, level: 0, storedIncome: 0 };

    if (state.level >= 3) {
      return { ok: false, msg: "Bu biznes allaqachon eng yuqori darajada!" };
    }

    const cost =
      state.level === 0 ? tpl.buildCost : tpl.upgradeCosts[state.level - 1];
    if (this.money < cost) {
      return { ok: false, msg: `Pul yetarli emas (${formatSom(cost)} kerak).` };
    }

    this.money -= cost;
    state.level = (state.level + 1) as 1 | 2 | 3;
    this.businesses[bizId] = state;
    this.rebuildBusinessVisuals();
    this.saveProgress();
    gameAudio.playCashSound();
    this.emitHud();
    return {
      ok: true,
      msg:
        state.level === 1
          ? `${tpl.name} noldan ochildi!`
          : `${tpl.name} ${state.level}-darajaga ko'tarildi!`,
    };
  }

  public collectBusinessIncome(): number {
    let total = 0;
    Object.values(this.businesses).forEach((b) => {
      total += b.storedIncome;
      b.storedIncome = 0;
    });
    if (total > 0) {
      this.money += total;
      this.saveProgress();
      gameAudio.playCashSound();
      this.addSpeechLog("Biznes Daromadi", `+${formatSom(total)} kassa yig'ildi!`);
      this.emitHud();
    }
    return total;
  }

  public startMission(def: MissionDef) {
    const target = LANDMARKS.find((l) => l.id === def.targetLandmarkId);
    if (!target) return;
    this.activeMission = { def, startedAt: Date.now() };
    this.setGpsTarget({ name: target.name, x: target.x, z: target.z + 12 });
    this.addSpeechLog("Topshiriq", `${def.title} boshlandi! Yashil GPS chizig'idan boring.`);
    this.emitHud();
  }

  public takeTaxiTo(landmarkId: string): { ok: boolean; msg: string } {
    const target = LANDMARKS.find((l) => l.id === landmarkId);
    if (!target) return { ok: false, msg: "Manzil topilmadi." };
    const fare = 25000;
    if (this.money < fare) {
      return { ok: false, msg: `Taksi haqi uchun ${formatSom(fare)} kerak.` };
    }
    this.money -= fare;
    if (this.sceneLocation !== "outside") {
      this.sceneLocation = "outside";
    }
    this.inVehicle = false;
    this.playerPos.set(target.x, 0, target.z + 14);
    this.saveProgress();
    gameAudio.playHorn();
    this.addSpeechLog("Toshkent Taxi", `Cobalt taksi sizni ${target.name} ga yetkazdi (-${formatSom(fare)}).`);
    this.emitHud();
    return { ok: true, msg: `${target.name} ga yetib keldingiz!` };
  }

  public rideTransitTo(x: number, z: number, label: string, fare: number) {
    if (this.money < fare) {
      this.addSpeechLog("Transport", `Yo'l haqi uchun ${formatSom(fare)} kerak.`);
      return;
    }
    this.money -= fare;
    this.sceneLocation = "outside";
    this.inVehicle = false;
    this.playerPos.set(x, 0, z + 8);
    this.saveProgress();
    gameAudio.playCashSound();
    this.addSpeechLog("Toshkent Transport", `${label} ga yetib keldingiz (-${formatSom(fare)}).`);
    this.emitHud();
  }

  public clearWantedWithFine(): boolean {
    const fine = this.wantedStars * 150000;
    if (this.money < fine || this.wantedStars === 0) return false;
    this.money -= fine;
    this.wantedStars = 0;
    this.clearPoliceUnits();
    this.saveProgress();
    gameAudio.playCashSound();
    this.addSpeechLog("YPX", `Jarima to'landi (-${formatSom(fine)}). Qidiruv bekor qilindi!`);
    this.emitHud();
    return true;
  }

  public toggleDayNight() {
    this.timeOfDay = this.timeOfDay >= 6 && this.timeOfDay < 19 ? 22.0 : 11.5;
    this.emitHud();
  }

  public callFriend(friendId: string): {
    name: string;
    role: string;
    line: string;
    goodbye: string;
  } | null {
    const f = FRIENDS_DATA.find((x) => x.id === friendId);
    if (!f) return null;
    gameAudio.playRingtone();
    const line = f.jokes[Math.floor(Math.random() * f.jokes.length)];
    const goodbye = f.goodbyes[Math.floor(Math.random() * f.goodbyes.length)];
    this.addSpeechLog(`${f.name} (Telefon)`, line);
    setTimeout(() => {
      gameAudio.speakText(line, friendId === "madina" ? 1.25 : 0.95);
    }, 350);
    return { name: f.name, role: f.role, line, goodbye };
  }

  public hangUpFriend(name: string, goodbye: string) {
    this.addSpeechLog(`${name} (Telefon)`, goodbye);
    gameAudio.speakText(goodbye, 1.0);
  }

  public addSpeechLog(speaker: string, text: string) {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, "0")}:${now
      .getMinutes()
      .toString()
      .padStart(2, "0")}`;
    this.speechLog = [
      { id: `${Date.now()}-${Math.random()}`, speaker, text, time },
      ...this.speechLog.slice(0, 14),
    ];
    this.emitHud();
  }

  private spawnPoliceChase() {
    while (this.policeUnits.length < Math.min(3, this.wantedStars)) {
      const mesh = buildVehicleMesh({
        bodyStyle: "sedan",
        color: "#ffffff",
        isPolice: true,
      });
      const angle = Math.random() * Math.PI * 2;
      const px = this.playerPos.x + Math.cos(angle) * 75;
      const pz = this.playerPos.z + Math.sin(angle) * 75;
      mesh.position.set(px, 0, pz);
      this.scene.add(mesh);
      this.policeUnits.push({
        mesh,
        x: px,
        z: pz,
        yaw: 0,
        redLight: mesh.children[mesh.children.length - 1] as THREE.Mesh,
        blueLight: mesh.children[mesh.children.length - 2] as THREE.Mesh,
      });
    }
  }

  private clearPoliceUnits() {
    this.policeUnits.forEach((p) => this.scene.remove(p.mesh));
    this.policeUnits = [];
  }

  public triggerNearestInteraction() {
    if (this.sceneLocation === "elevator") return;

    if (this.sceneLocation === "apartment") {
      const prompt = this.computeNearbyPrompt();
      if (!prompt) return;
      if (prompt.kind === "interior_door") {
        this.sceneLocation = "elevator";
        this.elevatorFloor = 7;
        gameAudio.playElevatorChime();
        this.emitHud();
      } else if (prompt.kind === "interior_bed") {
        this.sleepInBed();
      } else {
        this.onActionTrigger(prompt.kind, prompt.payload);
      }
      return;
    }

    // Outside: Enter or Exit owned vehicle
    if (this.inVehicle) {
      this.inVehicle = false;
      this.speed = 0;
      this.playerPos.set(
        this.playerCarPos.x + Math.cos(this.playerCarYaw) * 2.8,
        0,
        this.playerCarPos.z - Math.sin(this.playerCarYaw) * 2.8,
      );
      this.playerRig.root.visible = true;
      gameAudio.updateEngine(0, false);
      this.emitHud();
      return;
    }

    if (
      this.playerCarMesh &&
      Math.hypot(
        this.playerPos.x - this.playerCarPos.x,
        this.playerPos.z - this.playerCarPos.z,
      ) < 5.5
    ) {
      this.inVehicle = true;
      this.playerRig.root.visible = false;
      this.emitHud();
      return;
    }

    const prompt = this.computeNearbyPrompt();
    if (!prompt) return;
    if (prompt.kind === "home") {
      this.enterDomElevator();
      return;
    }
    if (prompt.kind === "friend" && prompt.payload) {
      const friend = FRIENDS_DATA.find((f) => f.id === prompt.payload);
      if (friend) {
        const msg = friend.jokes[Math.floor(Math.random() * friend.jokes.length)];
        this.showFriendBubble(friend.id, friend.name, msg, friend.color);
        gameAudio.speakText(msg, friend.id === "madina" ? 1.2 : 0.95);
      }
      return;
    }
    this.onActionTrigger(prompt.kind, prompt.payload);
  }

  private showFriendBubble(id: string, name: string, text: string, color: string) {
    const f = this.friends.find((x) => x.id === id);
    if (!f) return;
    this.bubbles = this.bubbles.filter((b) => b.id !== id);
    this.bubbles.push({
      id,
      speakerName: name,
      text,
      x: f.x,
      y: 3.8,
      z: f.z,
      color,
      expiresAt: performance.now() + 5500,
    });
    this.addSpeechLog(name, text);
  }

  private computeNearbyPrompt(): GameHudState["nearbyPrompt"] {
    if (this.sceneLocation === "apartment") {
      const p = this.interiorPos;
      const dxDoor = p.x - (INTERIOR_ORIGIN.x + 9.5);
      const dzDoor = p.z - (INTERIOR_ORIGIN.z + 9.2);
      if (Math.hypot(dxDoor, dzDoor) < 3.4) {
        return { id: "door", label: "Liftga chiqish (1-qavatga tushish)", actionKey: "E", kind: "interior_door" };
      }
      if (
        Math.hypot(p.x - (INTERIOR_ORIGIN.x - 8.5), p.z - (INTERIOR_ORIGIN.z - 6.5)) < 4 ||
        Math.hypot(p.x - (INTERIOR_ORIGIN.x - 8.5), p.z - (INTERIOR_ORIGIN.z + 4.5)) < 4
      ) {
        return { id: "bed", label: "Krovatda uxlash (Jon & Energiya 100%)", actionKey: "E", kind: "interior_bed" };
      }
      if (Math.hypot(p.x - (INTERIOR_ORIGIN.x + 10.2), p.z - (INTERIOR_ORIGIN.z - 8.0)) < 3.8) {
        return { id: "fridge", label: "Muzlatgich / Ro'zg'or yeyish", actionKey: "E", kind: "interior_fridge" };
      }
      if (Math.hypot(p.x - (INTERIOR_ORIGIN.x - 2.5), p.z - (INTERIOR_ORIGIN.z - 8.8)) < 3.8) {
        return { id: "wardrobe", label: "Kiyim javoni (Kiyim almashtirish)", actionKey: "E", kind: "interior_wardrobe" };
      }
      return null;
    }

    if (this.inVehicle) return null;

    if (
      this.playerCarMesh &&
      Math.hypot(
        this.playerPos.x - this.playerCarPos.x,
        this.playerPos.z - this.playerCarPos.z,
      ) < 5.5
    ) {
      const carName =
        UZBEK_CARS.find((c) => c.id === this.activeCarId)?.name ?? "Mashina";
      return { id: "car", label: `${carName} ga minish`, actionKey: "E", kind: "car" };
    }

    for (const f of this.friends) {
      if (Math.hypot(this.playerPos.x - f.x, this.playerPos.z - f.z) < 7) {
        return {
          id: `friend-${f.id}`,
          label: `${f.name} bilan gaplashish (hazil)`,
          actionKey: "E",
          kind: "friend",
          payload: f.id,
        };
      }
    }

    for (const lm of LANDMARKS) {
      const dist = Math.hypot(this.playerPos.x - lm.x, this.playerPos.z - lm.z);
      if (dist < lm.radius + 6) {
        return {
          id: lm.id,
          label: `${lm.icon} ${lm.name}`,
          actionKey: "E",
          kind: lm.kind,
          payload: lm.id,
        };
      }
    }

    for (const biz of BUSINESS_TEMPLATES) {
      if (Math.hypot(this.playerPos.x - biz.x, this.playerPos.z - biz.z) < 14) {
        return {
          id: biz.id,
          label: `💼 ${biz.name}`,
          actionKey: "E",
          kind: "business",
          payload: biz.id,
        };
      }
    }

    for (const st of METRO_STATIONS) {
      if (Math.hypot(this.playerPos.x - st.x, this.playerPos.z - st.z) < 11) {
        return {
          id: st.id,
          label: `🚇 ${st.name} (Metro jadvali)`,
          actionKey: "E",
          kind: "metro",
          payload: st.id,
        };
      }
    }

    return null;
  }

  private isColliding(nx: number, nz: number, radius = 1.2): boolean {
    if (Math.abs(nx) > WORLD_HALF_SIZE - 4 || Math.abs(nz) > WORLD_HALF_SIZE - 4) {
      return true;
    }
    for (const c of this.colliders) {
      if (
        Math.abs(nx - c.x) < c.halfW + radius &&
        Math.abs(nz - c.z) < c.halfD + radius
      ) {
        return true;
      }
    }
    return false;
  }

  private loop = (now: number) => {
    if (this.disposed) return;
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    this.updateAtmosphere(dt);
    this.updatePlayerMovement(dt);
    this.updateTrafficAndBuses(dt);
    this.updateFriends(dt, now);
    this.updatePolice(dt);
    this.updateActiveMission();
    this.updateBusinessIncome(dt);
    this.updateCamera();

    this.renderer.render(this.scene, this.camera);

    this.hudEmitAcc += dt;
    if (this.hudEmitAcc >= 0.08) {
      this.hudEmitAcc = 0;
      this.updateGpsLine();
      this.emitHud();
    }

    this.animFrameId = requestAnimationFrame(this.loop);
  };

  private updateAtmosphere(dt: number) {
    this.timeOfDay = (this.timeOfDay + dt * 0.06) % 24;
    const isNight = this.timeOfDay >= 19.5 || this.timeOfDay < 5.5;
    const isSunset =
      (this.timeOfDay >= 17.5 && this.timeOfDay < 19.5) ||
      (this.timeOfDay >= 5.5 && this.timeOfDay < 7.5);

    const skyColor = isNight ? "#070b19" : isSunset ? "#fb923c" : "#7dd3fc";
    (this.scene.background as THREE.Color).lerp(new THREE.Color(skyColor), 0.05);
    (this.scene.fog as THREE.FogExp2).color.copy(this.scene.background as THREE.Color);

    this.sunLight.intensity = isNight ? 0.35 : isSunset ? 1.2 : 1.85;
    this.ambientLight.intensity = isNight ? 0.35 : 0.48;
    this.hemiLight.intensity = isNight ? 0.32 : 0.68;

    const targetTex = isNight ? this.textures.skyscraperNight : this.textures.skyscraper;
    this.skyscraperMaterials.forEach((mat) => {
      if (mat.map !== targetTex) {
        mat.map = targetTex;
        mat.needsUpdate = true;
      }
    });

    if (this.teleBeacon) {
      const pulse = 0.7 + 0.3 * Math.sin(performance.now() * 0.006);
      this.teleBeacon.scale.setScalar(pulse);
    }

    if (this.flyingPlane) {
      const t = performance.now() * 0.00018;
      this.flyingPlane.position.set(
        470 + Math.cos(t) * 180,
        85,
        370 + Math.sin(t) * 180,
      );
      this.flyingPlane.rotation.y = -t;
    }
  }

  private updatePlayerMovement(dt: number) {
    if (this.sceneLocation === "elevator") return;

    const fwd = (this.keys["w"] || this.keys["arrowup"] ? 1 : 0) -
      (this.keys["s"] || this.keys["arrowdown"] ? 1 : 0) +
      this.touchMove.y;
    const strafe = (this.keys["d"] || this.keys["arrowright"] ? 1 : 0) -
      (this.keys["a"] || this.keys["arrowleft"] ? 1 : 0) +
      this.touchMove.x;
    const sprinting = this.keys["shift"] || this.touchMove.sprint;

    if (this.sceneLocation === "apartment") {
      if (Math.abs(fwd) > 0.05 || Math.abs(strafe) > 0.05) {
        const moveAngle = Math.atan2(strafe, -fwd) + this.camYaw;
        const speed = sprinting ? 9.5 : 6.2;
        const nx = this.interiorPos.x + Math.sin(moveAngle) * speed * dt;
        const nz = this.interiorPos.z + Math.cos(moveAngle) * speed * dt;
        this.interiorPos.x = Math.max(INTERIOR_ORIGIN.x - 10.8, Math.min(INTERIOR_ORIGIN.x + 10.8, nx));
        this.interiorPos.z = Math.max(INTERIOR_ORIGIN.z - 8.8, Math.min(INTERIOR_ORIGIN.z + 8.8, nz));
        this.interiorYaw = moveAngle;
        this.animateWalk(performance.now() * 0.01);
      } else {
        this.animateIdle();
      }
      this.playerRig.root.visible = true;
      this.playerRig.root.position.copy(this.interiorPos);
      this.playerRig.root.rotation.y = this.interiorYaw;
      return;
    }

    if (this.inVehicle && this.playerCarMesh) {
      const spec = UZBEK_CARS.find((c) => c.id === this.activeCarId) ?? UZBEK_CARS[0];
      if (fwd > 0.05) {
        this.speed = Math.min(spec.maxSpeed, this.speed + spec.accel * dt);
      } else if (fwd < -0.05) {
        this.speed = Math.max(-spec.maxSpeed * 0.4, this.speed - spec.accel * 1.2 * dt);
      } else {
        this.speed *= Math.pow(0.25, dt);
        if (Math.abs(this.speed) < 0.2) this.speed = 0;
      }

      if (Math.abs(this.speed) > 0.5 && Math.abs(strafe) > 0.05) {
        const turnSign = this.speed >= 0 ? -1 : 1;
        this.playerCarYaw += strafe * turnSign * spec.handling * dt;
      }

      const nx = this.playerCarPos.x + Math.sin(this.playerCarYaw) * this.speed * dt;
      const nz = this.playerCarPos.z + Math.cos(this.playerCarYaw) * this.speed * dt;
      if (!this.isColliding(nx, nz, 2.2)) {
        this.playerCarPos.x = nx;
        this.playerCarPos.z = nz;
      } else {
        this.speed *= -0.3;
      }

      this.playerCarMesh.position.copy(this.playerCarPos);
      this.playerCarMesh.rotation.y = this.playerCarYaw;
      this.playerPos.copy(this.playerCarPos);
      gameAudio.updateEngine(this.speed / spec.maxSpeed, true);
      return;
    }

    gameAudio.updateEngine(0, false);

    if (Math.abs(fwd) > 0.05 || Math.abs(strafe) > 0.05) {
      const moveAngle = Math.atan2(strafe, -fwd) + this.camYaw;
      const moveSpeed = sprinting ? 17 : 10;
      const nx = this.playerPos.x + Math.sin(moveAngle) * moveSpeed * dt;
      const nz = this.playerPos.z + Math.cos(moveAngle) * moveSpeed * dt;

      if (!this.isColliding(nx, this.playerPos.z, 1.0)) this.playerPos.x = nx;
      if (!this.isColliding(this.playerPos.x, nz, 1.0)) this.playerPos.z = nz;

      this.playerYaw = moveAngle;
      this.animateWalk(performance.now() * (sprinting ? 0.015 : 0.01));
    } else {
      this.animateIdle();
    }

    this.hunger = Math.max(0, this.hunger - dt * 0.08);
    this.playerRig.root.visible = true;
    this.playerRig.root.position.copy(this.playerPos);
    this.playerRig.root.rotation.y = this.playerYaw;
  }

  private animateWalk(phase: number) {
    const swing = Math.sin(phase) * 0.65;
    this.playerRig.leftLeg.rotation.x = swing;
    this.playerRig.rightLeg.rotation.x = -swing;
    this.playerRig.leftArm.rotation.x = -swing * 0.8;
    this.playerRig.rightArm.rotation.x = swing * 0.8;
  }

  private animateIdle() {
    this.playerRig.leftLeg.rotation.x = 0;
    this.playerRig.rightLeg.rotation.x = 0;
    this.playerRig.leftArm.rotation.x = 0;
    this.playerRig.rightArm.rotation.x = 0;
  }

  private updateTrafficAndBuses(dt: number) {
    this.trafficCars.forEach((car) => {
      car.x += car.dirX * car.speed * dt;
      car.z += car.dirZ * car.speed * dt;
      if (car.x > WORLD_HALF_SIZE) car.x = -WORLD_HALF_SIZE;
      if (car.x < -WORLD_HALF_SIZE) car.x = WORLD_HALF_SIZE;
      if (car.z > WORLD_HALF_SIZE) car.z = -WORLD_HALF_SIZE;
      if (car.z < -WORLD_HALF_SIZE) car.z = WORLD_HALF_SIZE;
      car.mesh.position.set(car.x, 0, car.z);
      car.mesh.rotation.y = Math.atan2(car.dirX, car.dirZ);
    });

    this.buses.forEach((bus) => {
      const route = BUS_ROUTES[bus.routeIndex];
      const a = route.waypoints[bus.segIndex];
      const b = route.waypoints[(bus.segIndex + 1) % route.waypoints.length];
      const dist = Math.max(1, Math.hypot(b.x - a.x, b.z - a.z));
      bus.segT += (18 * dt) / dist;
      if (bus.segT >= 1) {
        bus.segT = 0;
        bus.segIndex = (bus.segIndex + 1) % route.waypoints.length;
      }
      const p1 = route.waypoints[bus.segIndex];
      const p2 = route.waypoints[(bus.segIndex + 1) % route.waypoints.length];
      bus.x = p1.x + (p2.x - p1.x) * bus.segT;
      bus.z = p1.z + (p2.z - p1.z) * bus.segT;
      bus.mesh.position.set(bus.x, 0, bus.z);
      bus.mesh.rotation.y = Math.atan2(p2.x - p1.x, p2.z - p1.z);
    });
  }

  private updateFriends(dt: number, now: number) {
    this.bubbles = this.bubbles.filter((b) => b.expiresAt > now);

    // Friends greet & say goodbye when player approaches / leaves
    this.friends.forEach((f) => {
      const data = FRIENDS_DATA.find((d) => d.id === f.id)!;
      const dist = Math.hypot(this.playerPos.x - f.x, this.playerPos.z - f.z);

      if (this.sceneLocation === "outside" && dist < 11) {
        const targetYaw = Math.atan2(this.playerPos.x - f.x, this.playerPos.z - f.z);
        f.rig.root.rotation.y = targetYaw;
        if (!f.greetedPlayer) {
          f.greetedPlayer = true;
          const greeting = data.greetings[Math.floor(Math.random() * data.greetings.length)];
          this.showFriendBubble(f.id, data.name, greeting, data.color);
          gameAudio.speakText(greeting, f.id === "madina" ? 1.2 : 0.95);
        }
      } else if (f.greetedPlayer && dist > 16) {
        f.greetedPlayer = false;
        const bye = data.goodbyes[Math.floor(Math.random() * data.goodbyes.length)];
        this.showFriendBubble(f.id, data.name, bye, data.color);
        gameAudio.speakText(bye, f.id === "madina" ? 1.2 : 0.95);
      }
    });

    // Friends tell jokes to each other autonomously!
    this.friendChatterTimer -= dt;
    if (this.friendChatterTimer <= 0) {
      this.friendChatterTimer = 11;
      const sardor = FRIENDS_DATA[0];
      const dilshod = FRIENDS_DATA[1];
      const sardorNearby =
        Math.hypot(this.playerPos.x - sardor.x, this.playerPos.z - sardor.z) < 42;
      if (this.sceneLocation === "outside" && sardorNearby) {
        const joke = sardor.jokes[Math.floor(Math.random() * sardor.jokes.length)];
        this.showFriendBubble(sardor.id, sardor.name, joke, sardor.color);
        setTimeout(() => {
          if (this.disposed) return;
          const reply = dilshod.replies[Math.floor(Math.random() * dilshod.replies.length)];
          this.showFriendBubble(dilshod.id, dilshod.name, reply, dilshod.color);
        }, 3200);
      }
    }
  }

  private updatePolice(dt: number) {
    if (this.wantedStars <= 0) {
      if (this.policeUnits.length > 0) this.clearPoliceUnits();
      return;
    }

    this.spawnPoliceChase();

    this.sirenTimer += dt;
    if (this.sirenTimer >= 0.45) {
      this.sirenTimer = 0;
      if (this.sceneLocation === "outside") {
        gameAudio.playSirenPulse(Math.floor(performance.now() / 450) % 2 === 0);
      }
    }

    // Decay wanted level if player hides inside Dom or outruns police
    this.wantedDecayTimer += dt;
    if (this.sceneLocation === "apartment" && this.wantedDecayTimer > 6) {
      this.wantedStars = 0;
      this.wantedDecayTimer = 0;
      this.clearPoliceUnits();
      this.addSpeechLog("YPX", "Uyingizga yashirindingiz — qidiruv to'xtadi!");
      return;
    }

    let minPoliceDist = 999;
    this.policeUnits.forEach((p) => {
      const dx = this.playerPos.x - p.x;
      const dz = this.playerPos.z - p.z;
      const dist = Math.hypot(dx, dz);
      minPoliceDist = Math.min(minPoliceDist, dist);

      const angle = Math.atan2(dx, dz);
      const speed = 28;
      if (dist > 5 && this.sceneLocation === "outside") {
        p.x += Math.sin(angle) * speed * dt;
        p.z += Math.cos(angle) * speed * dt;
      }
      p.mesh.position.set(p.x, 0, p.z);
      p.mesh.rotation.y = angle;
    });

    if (minPoliceDist > 110 && this.wantedDecayTimer > 12) {
      this.wantedStars = Math.max(0, this.wantedStars - 1);
      this.wantedDecayTimer = 0;
    }
  }

  private updateActiveMission() {
    if (!this.activeMission || this.sceneLocation !== "outside") return;
    const lm = LANDMARKS.find((l) => l.id === this.activeMission!.def.targetLandmarkId);
    if (!lm) return;

    const pos = this.inVehicle ? this.playerCarPos : this.playerPos;
    if (Math.hypot(pos.x - lm.x, pos.z - lm.z) < lm.radius + 6) {
      const completed = this.activeMission.def;
      this.activeMission = null;
      this.money += completed.reward;
      if (completed.wantedIncrease > 0) {
        this.wantedStars = Math.min(5, this.wantedStars + completed.wantedIncrease);
      }
      this.setGpsTarget(null);
      this.saveProgress();
      gameAudio.playCashSound();
      this.addSpeechLog(
        completed.type === "bandit" ? "Banditlar" : "Ish Bajarildi",
        `${completed.title} tugadi! +${formatSom(completed.reward)}`,
      );
      this.emitHud();
    }
  }

  private updateBusinessIncome(dt: number) {
    this.businessTickAcc += dt;
    if (this.businessTickAcc < 10) return;
    this.businessTickAcc = 0;

    let changed = false;
    BUSINESS_TEMPLATES.forEach((tpl) => {
      const b = this.businesses[tpl.id];
      if (b && b.level > 0) {
        const per10s = Math.round(tpl.incomePerMin[b.level - 1] / 6);
        b.storedIncome += per10s;
        changed = true;
      }
    });
    if (changed) {
      this.saveProgress();
    }
  }

  private updateCamera() {
    const focus =
      this.sceneLocation === "apartment"
        ? new THREE.Vector3(this.interiorPos.x, 2.2, this.interiorPos.z)
        : this.inVehicle
          ? new THREE.Vector3(this.playerCarPos.x, 1.8, this.playerCarPos.z)
          : new THREE.Vector3(this.playerPos.x, 2.2, this.playerPos.z);

    const dist =
      this.sceneLocation === "apartment"
        ? Math.min(10, this.camDist)
        : this.inVehicle
          ? Math.max(11, this.camDist + 3)
          : this.camDist;

    const targetYaw = this.inVehicle && !this.isDraggingCam
      ? this.playerCarYaw + Math.PI + this.camYaw * 0.25
      : this.camYaw;

    const cx = focus.x + Math.sin(targetYaw) * Math.cos(this.camPitch) * dist;
    const cy = focus.y + Math.sin(this.camPitch) * dist + 1.2;
    const cz = focus.z + Math.cos(targetYaw) * Math.cos(this.camPitch) * dist;

    this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), 0.18);
    this.camera.lookAt(focus);

    // Keep sun shadow frustum centered near player outside
    if (this.sceneLocation === "outside") {
      this.sunLight.position.set(focus.x + 120, 200, focus.z + 100);
      this.sunLight.target.position.copy(focus);
    }
  }

  private projectBubbles() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    return this.bubbles.map((b) => {
      const vec = new THREE.Vector3(b.x, b.y, b.z);
      vec.project(this.camera);
      const visible = vec.z < 1 && vec.z > -1;
      return {
        id: b.id,
        name: b.speakerName,
        text: b.text,
        screenX: (vec.x * 0.5 + 0.5) * w,
        screenY: (-vec.y * 0.5 + 0.5) * h,
        visible,
      };
    });
  }

  public emitHud() {
    const activeCarName =
      this.inVehicle && this.activeCarId
        ? UZBEK_CARS.find((c) => c.id === this.activeCarId)?.name ?? null
        : null;

    this.onHudUpdate({
      scene: this.sceneLocation,
      elevatorFloor: this.elevatorFloor,
      money: this.money,
      hp: this.hp,
      hunger: this.hunger,
      energy: this.energy,
      wantedStars: this.wantedStars,
      inVehicle: this.inVehicle,
      vehicleName: activeCarName,
      speedKmh: Math.round(Math.abs(this.speed) * 3.1),
      playerX: this.sceneLocation === "apartment" ? -280 : this.playerPos.x,
      playerZ: this.sceneLocation === "apartment" ? 210 : this.playerPos.z,
      playerYaw: this.inVehicle ? this.playerCarYaw : this.playerYaw,
      timeOfDay: this.timeOfDay,
      ownedCars: [...this.ownedCars],
      activeCarId: this.activeCarId,
      ownedOutfits: [...this.ownedOutfits],
      activeOutfitId: this.activeOutfitId,
      groceries: { ...this.groceries },
      businesses: { ...this.businesses },
      gpsTarget: this.gpsTarget,
      nearbyPrompt: this.computeNearbyPrompt(),
      activeMission: this.activeMission,
      speechLog: this.speechLog,
      friendBubbles: this.projectBubbles(),
      graphics: this.graphics,
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.animFrameId);
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("pointermove", this.handlePointerMove);
    window.removeEventListener("pointerup", this.handlePointerUp);
    gameAudio.updateEngine(0, false);
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
