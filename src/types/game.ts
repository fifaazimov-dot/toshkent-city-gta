export type SceneLocation = "outside" | "elevator" | "apartment";

export type GraphicsMode = "ultra4k" | "high";

export type LandmarkKind =
  | "home"
  | "city"
  | "teleminora"
  | "bozor"
  | "airport"
  | "autosalon"
  | "clothing"
  | "market"
  | "bandit"
  | "business"
  | "metro"
  | "bus";

export interface Landmark {
  id: string;
  name: string;
  subtitle: string;
  kind: LandmarkKind;
  x: number;
  z: number;
  radius: number;
  color: string;
  icon: string;
}

export interface CarSpec {
  id: string;
  name: string;
  brand: string;
  price: number;
  maxSpeed: number;
  accel: number;
  handling: number;
  color: string;
  bodyStyle: "hatch" | "van" | "sedan" | "suv";
  description: string;
}

export interface FriendNpcData {
  id: string;
  name: string;
  role: string;
  color: string;
  shirtColor: string;
  x: number;
  z: number;
  greetings: string[];
  jokes: string[];
  replies: string[];
  goodbyes: string[];
}

export interface OutfitItem {
  id: string;
  name: string;
  price: number;
  shirtColor: string;
  pantsColor: string;
  hatColor?: string;
  description: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  price: number;
  hungerRestore: number;
  hpRestore: number;
  emoji: string;
  source: "bozor" | "market";
}

export interface BusinessTemplate {
  id: string;
  name: string;
  description: string;
  x: number;
  z: number;
  buildCost: number;
  upgradeCosts: [number, number];
  incomePerMin: [number, number, number];
  color: string;
}

export interface OwnedBusinessState {
  id: string;
  level: 0 | 1 | 2 | 3; // 0 = not started, 1..3 = built & upgraded
  storedIncome: number;
}

export interface MetroStation {
  id: string;
  name: string;
  line: "Chilonzor" | "O'zbekiston" | "Yunusobod";
  lineColor: string;
  x: number;
  z: number;
  intervalSec: number;
  offsetSec: number;
}

export interface BusRoute {
  number: string;
  title: string;
  color: string;
  intervalSec: number;
  offsetSec: number;
  waypoints: Array<{ x: number; z: number }>;
}

export interface MissionDef {
  id: string;
  title: string;
  description: string;
  type: "legal" | "bandit";
  reward: number;
  wantedIncrease: number;
  targetLandmarkId: string;
}

export interface ActiveMission {
  def: MissionDef;
  startedAt: number;
}

export interface ActiveBubble {
  id: string;
  speakerName: string;
  text: string;
  x: number;
  y: number;
  z: number;
  color: string;
  expiresAt: number;
}

export interface GameHudState {
  scene: SceneLocation;
  elevatorFloor: number;
  money: number;
  hp: number;
  hunger: number;
  energy: number;
  wantedStars: number;
  inVehicle: boolean;
  vehicleName: string | null;
  speedKmh: number;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  timeOfDay: number; // 0..24 hours
  ownedCars: string[];
  activeCarId: string | null;
  ownedOutfits: string[];
  activeOutfitId: string;
  groceries: Record<string, number>;
  businesses: Record<string, OwnedBusinessState>;
  gpsTarget: { name: string; x: number; z: number } | null;
  nearbyPrompt: {
    id: string;
    label: string;
    actionKey: string;
    kind: LandmarkKind | "car" | "friend" | "interior_bed" | "interior_fridge" | "interior_wardrobe" | "interior_tv" | "interior_door";
    payload?: string;
  } | null;
  activeMission: ActiveMission | null;
  speechLog: Array<{ id: string; speaker: string; text: string; time: string }>;
  friendBubbles: Array<{ id: string; name: string; text: string; screenX: number; screenY: number; visible: boolean }>;
  graphics: GraphicsMode;
}
