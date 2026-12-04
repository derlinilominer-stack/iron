export type Faction = 'NATO' | 'PACT';

export type UnitCategory = 'LOG' | 'INF' | 'REC' | 'TNK' | 'IFV' | 'ART' | 'HEL';

export type OrderType =
  | 'IDLE'
  | 'MOVE'
  | 'FAST_MOVE'
  | 'ATTACK_MOVE'
  | 'REVERSE'
  | 'ATTACK_TARGET'
  | 'FIRE_POS';

export type CohesionState = 'STEADY' | 'SHAKEN' | 'PINNED' | 'ROUTED';

export type TerrainSurface = 'ROAD' | 'URBAN' | 'FOREST' | 'WATER' | 'BRIDGE' | 'AIRFIELD' | 'FIELD';

export interface WeaponSpec {
  name: string;
  range: number;
  damage: number;
  ap: number;
  suppression: number;
  reloadTime: number;
  projectileSpeed: number;
  splashRadius: number;
  isGuided?: boolean;
  isIndirect?: boolean;
  canTargetHeli?: boolean;
  canTargetGround?: boolean;
  salvoCount?: number;
  ammoCost?: number;
}

export interface UnitSpec {
  id: string;
  faction: Faction;
  nationCode: 'US' | 'FRG' | 'USSR';
  category: UnitCategory;
  name: string;
  shortName: string;
  roleDesc: string;
  cost: number;
  maxAvailability: number;
  speed: number;
  roadMult: number;
  optics: number;
  stealth: number;
  armorFront: number;
  armorSide: number;
  armorRear: number;
  maxHp: number;
  maxAmmo: number;
  isHelicopter?: boolean;
  isCommand?: boolean;
  isSupply?: boolean;
  isArtillery?: boolean;
  isInfantry?: boolean;
  hasSmoke?: boolean;
  primaryWeapon?: WeaponSpec;
  secondaryWeapon?: WeaponSpec;
}

export interface SectorState {
  id: string;
  name: string;
  subtitle: string;
  kind: 'CITY' | 'AIRPORT' | 'VILLAGE' | 'DEPOT' | 'BRIDGE';
  x: number;
  z: number;
  radius: number;
  owner: Faction | 'NEUTRAL';
  contesting: Faction | 'CONTESTED' | 'NONE';
  captureProgress: number; // -100 (PACT) to +100 (NATO)
  incomeRate: number;
  vpValue: number;
}

export interface UnitHudSummary {
  uid: string;
  specId: string;
  name: string;
  shortName: string;
  category: UnitCategory;
  faction: Faction;
  hp: number;
  maxHp: number;
  morale: number;
  cohesion: CohesionState;
  ammo: number;
  maxAmmo: number;
  cover: TerrainSurface;
  order: OrderType;
  holdFire: boolean;
  smokeCooldown: number;
  hasSmoke: boolean;
  isArtillery: boolean;
  isCommand: boolean;
  isSupply: boolean;
  isHelicopter: boolean;
  supplyCut: boolean;
  kills: number;
  x: number;
  z: number;
}

export interface MinimapBlip {
  x: number;
  z: number;
  faction: Faction;
  category: UnitCategory;
  selected: boolean;
}

export interface WorldLabel {
  id: string;
  screenX: number;
  screenY: number;
  visible: boolean;
  kind: 'SECTOR' | 'UNIT';
  title: string;
  sub?: string;
  faction: Faction | 'NEUTRAL';
  hpRatio?: number;
  moraleRatio?: number;
  category?: UnitCategory;
  selected?: boolean;
  isCommand?: boolean;
  supplyCut?: boolean;
}

export interface FastLabelPosition {
  id: string;
  screenX: number;
  screenY: number;
  visible: boolean;
  kind: 'SECTOR' | 'UNIT';
}

export type GamePhase = 'TITLE' | 'PLAYING' | 'VICTORY' | 'DEFEAT';

export type ActiveCursorMode =
  | 'DEFAULT'
  | 'ATTACK_MOVE'
  | 'FAST_MOVE'
  | 'REVERSE'
  | 'FIRE_POS'
  | 'DEPLOY';

export interface StrategicBattleContext {
  sectorTitle: string;
  sectorSubtitle: string;
  worldPoint: { x: number; y: number; z: number };
  isAtWar: boolean;
  playerCountryId: number;
  playerCountryName: string;
  playerShortCode: string;
  playerColorRgb: [number, number, number];
  playerFlagUrl?: string | null;
  enemyCountryId: number | null;
  enemyCountryName: string;
  enemyShortCode: string;
  enemyColorRgb: [number, number, number];
  enemyFlagUrl?: string | null;
  playerFaction: Faction;
  playerCpBonus: number;
  enemyCpBonus: number;
  playerDivisionCount: number;
  enemyDivisionCount: number;
  sampledTerritoryGrid: number[];
  playerSpawnAnchor: { x: number; z: number; yaw: number; edgeX: number; edgeZ: number };
  enemySpawnAnchor: { x: number; z: number; yaw: number; edgeX: number; edgeZ: number };
  localSectors: Omit<SectorState, 'contesting'>[];
  worldSpanX: number;
  worldSpanZ: number;
}

export interface TacticalBattleOutcome {
  ctx: StrategicBattleContext;
  playerFaction: Faction;
  playerLandPct: number;
  enemyLandPct: number;
  natoScore: number;
  pactScore: number;
  enemyDestroyed: number;
  unitsLost: number;
  sectorsOwnedByPlayer: number;
  sectorsOwnedByEnemy: number;
  phase: GamePhase;
}

export interface HudSnapshot {
  phase: GamePhase;
  paused: boolean;
  speed: 1 | 2;
  playerFaction: Faction;
  natoScore: number;
  pactScore: number;
  targetScore: number;
  natoLandPct: number;
  pactLandPct: number;
  territoryGrid: Int8Array; // 1 = NATO, -1 = PACT, 0 = NEUTRAL
  gridCols: number;
  gridRows: number;
  matchTime: number;
  commandPoints: number;
  cpIncomePerMin: number;
  sectors: SectorState[];
  selectedUnits: UnitHudSummary[];
  unitCounts: Record<string, number>;
  activeDeploySpecId: string | null;
  cursorMode: ActiveCursorMode;
  losPreviewActive: boolean;
  muted: boolean;
  minimapBlips: MinimapBlip[];
  cameraRect: { x: number; z: number; w: number; h: number };
  worldLabels: WorldLabel[];
  stats: {
    unitsDeployed: number;
    enemyDestroyed: number;
    unitsLost: number;
  };
  battleAlert: string | null;
  strategicContext?: StrategicBattleContext | null;
  camDistance?: number;
  zoomOutEscapeProgress?: number;
}
