import { getRealFlagUrl } from '../data/flagAssets';
import type { GrandStrategyEngine } from '../sim/gameEngine';
import { CwIdeology, DivisionType, Vec3 } from '../sim/types';
import { GRID_COLS, GRID_ROWS, MAP_HALF_H, MAP_HALF_W } from './terrain';
import type {
  Faction,
  SectorState,
  StrategicBattleContext,
  TacticalBattleOutcome,
} from './types';

function resolveIdeologyToWarnoFaction(
  engine: GrandStrategyEngine,
  countryId: number,
): Faction {
  const rec = engine.grid.getCountry(countryId);
  const ideology = engine.politics.getState(countryId).rulingIdeology;
  const name = rec?.name ?? '';

  if (
    ideology === CwIdeology.Communist ||
    /Russia|Soviet|USSR|Belarus|North Korea|China|Cuba/i.test(name)
  ) {
    return 'PACT';
  }
  return 'NATO';
}

export function getCountryShortCode(name: string): string {
  const trimmed = name.trim();
  if (/united states|\busa\b/i.test(trimmed)) return 'USA';
  if (/united kingdom|\buk\b|britain/i.test(trimmed)) return 'UK';
  if (/russia|soviet|ussr/i.test(trimmed)) return /soviet|ussr/i.test(trimmed) ? 'USSR' : 'RUS';
  if (/mexico/i.test(trimmed)) return 'MEX';
  if (/canada/i.test(trimmed)) return 'CAN';
  if (/china/i.test(trimmed)) return 'CHN';
  if (/germany/i.test(trimmed)) return 'GER';
  if (/france/i.test(trimmed)) return 'FRA';
  if (/ukraine/i.test(trimmed)) return 'UKR';
  if (/brazil/i.test(trimmed)) return 'BRA';
  if (/japan/i.test(trimmed)) return 'JPN';
  if (/india/i.test(trimmed)) return 'IND';
  if (/south korea/i.test(trimmed)) return 'KOR';
  if (/north korea/i.test(trimmed)) return 'PRK';
  if (/poland/i.test(trimmed)) return 'POL';
  if (/italy/i.test(trimmed)) return 'ITA';
  if (/spain/i.test(trimmed)) return 'ESP';
  if (/turkey|türkiye/i.test(trimmed)) return 'TUR';
  if (/israel/i.test(trimmed)) return 'ISR';
  if (/iran/i.test(trimmed)) return 'IRN';
  if (/taiwan/i.test(trimmed)) return 'TWN';
  const cleaned = trimmed.replace(/[^A-Za-z]/g, '').toUpperCase();
  return cleaned.slice(0, 3) || 'CMD';
}

const LANDMARK_SLOTS: Array<{
  id: string;
  defaultName: string;
  subtitle: string;
  kind: SectorState['kind'];
  x: number;
  z: number;
  radius: number;
  incomeRate: number;
  vpValue: number;
}> = [
  {
    id: 'AIRBASE',
    defaultName: 'Airfield Sector',
    subtitle: 'Forward Airfield',
    kind: 'AIRPORT',
    x: -315,
    z: -280,
    radius: 75,
    incomeRate: 1.35,
    vpValue: 1.3,
  },
  {
    id: 'WEST_SECTOR',
    defaultName: 'West Outpost',
    subtitle: 'Western Approach',
    kind: 'VILLAGE',
    x: -436,
    z: 220,
    radius: 56,
    incomeRate: 1.0,
    vpValue: 1.0,
  },
  {
    id: 'CENTRAL_CITY',
    defaultName: 'Central District',
    subtitle: 'Urban Core',
    kind: 'CITY',
    x: -65,
    z: 0,
    radius: 76,
    incomeRate: 1.5,
    vpValue: 1.5,
  },
  {
    id: 'BRIDGE',
    defaultName: 'Highway Bridge',
    subtitle: 'River Crossing',
    kind: 'BRIDGE',
    x: 105,
    z: 0,
    radius: 46,
    incomeRate: 1.15,
    vpValue: 1.15,
  },
  {
    id: 'DEPOT',
    defaultName: 'Rail Logistics',
    subtitle: 'North Freight Yard',
    kind: 'DEPOT',
    x: 310,
    z: -270,
    radius: 62,
    incomeRate: 1.25,
    vpValue: 1.2,
  },
  {
    id: 'SOUTH_SECTOR',
    defaultName: 'South Hamlet',
    subtitle: 'Southern Approach',
    kind: 'VILLAGE',
    x: 405,
    z: 250,
    radius: 56,
    incomeRate: 1.05,
    vpValue: 1.05,
  },
  {
    id: 'EAST_RIDGE',
    defaultName: 'East Ridge',
    subtitle: 'High Ground Sector',
    kind: 'VILLAGE',
    x: 432,
    z: -200,
    radius: 56,
    incomeRate: 1.0,
    vpValue: 1.0,
  },
];

function clampVal(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function computePerimeterEdge(ax: number, az: number): { edgeX: number; edgeZ: number } {
  const normX = Math.abs(ax) / MAP_HALF_W;
  const normZ = Math.abs(az) / MAP_HALF_H;
  if (normZ >= normX && normZ > 0.05) {
    return {
      edgeX: clampVal(ax, -520, 520),
      edgeZ: az < 0 ? -MAP_HALF_H + 30 : MAP_HALF_H - 30,
    };
  }
  return {
    edgeX: ax < 0 ? -MAP_HALF_W + 35 : MAP_HALF_W - 35,
    edgeZ: clampVal(az, -400, 400),
  };
}

export function buildStrategicBattleContext(
  engine: GrandStrategyEngine,
  worldPoint: Vec3,
): StrategicBattleContext {
  const playerCountry = engine.getPlayerCountry();
  const playerCountryId = playerCountry?.id ?? engine.playerCountryId;
  const playerCountryName = playerCountry?.name ?? 'Player Command';
  const playerColorRgb: [number, number, number] = playerCountry?.colorRgb ?? [56, 189, 248];
  const playerFaction = resolveIdeologyToWarnoFaction(engine, playerCountryId);
  const enemyFaction: Faction = playerFaction === 'NATO' ? 'PACT' : 'NATO';
  const playerSign = playerFaction === 'NATO' ? 1 : -1;
  const enemySign = -playerSign;

  // Sampling window in Grand Strategy world units matching 1400x960 (1.4583 aspect)
  const worldSpanX = 11.2;
  const worldSpanZ = 7.68;

  // 1. Sample 42x28 territory IDs directly from WorldMapGrid
  const sampledCids = new Int32Array(GRID_COLS * GRID_ROWS);
  const warCountryCounts = new Map<number, number>();
  const ownerCountryCounts = new Map<number, number>();

  for (let r = 0; r < GRID_ROWS; r++) {
    const wz = worldPoint.z + ((r + 0.5) / GRID_ROWS - 0.5) * worldSpanZ;
    for (let c = 0; c < GRID_COLS; c++) {
      const wx = worldPoint.x + ((c + 0.5) / GRID_COLS - 0.5) * worldSpanX;
      const cid = engine.grid.getCountryIdAtWorldPoint({ x: wx, y: 0, z: wz });
      const idx = r * GRID_COLS + c;
      sampledCids[idx] = cid;
      if (cid >= 0) {
        ownerCountryCounts.set(cid, (ownerCountryCounts.get(cid) ?? 0) + 1);
        if (
          cid !== playerCountryId &&
          engine.diplomacy.areEffectivelyAtWar(playerCountryId, cid, engine.alliances)
        ) {
          warCountryCounts.set(cid, (warCountryCounts.get(cid) ?? 0) + 1);
        }
      }
    }
  }

  // Primary location owner under crosshair
  let locationOwnerId = engine.grid.getCountryIdAtWorldPoint(worldPoint);
  if (locationOwnerId < 0 && ownerCountryCounts.size > 0) {
    let bestC = -1;
    let bestN = 0;
    for (const [cid, cnt] of ownerCountryCounts) {
      if (cnt > bestN) {
        bestN = cnt;
        bestC = cid;
      }
    }
    locationOwnerId = bestC;
  }
  const locationOwner = locationOwnerId >= 0 ? engine.grid.getCountry(locationOwnerId) : undefined;

  // 2. Count nearby troops & detect ACTUAL active war combatants in this theater
  const THEATER_RADIUS = 15;
  let playerDivs = 0;
  let enemyDivs = 0;
  let nearestWarEnemyId: number | null = null;
  let nearestWarEnemyDist = Infinity;
  let nearestEnemyTroopWorld: Vec3 | null = null;
  let hasTanks = false;
  let hasHeli = false;

  for (const t of engine.troops) {
    if (t.health <= 0) continue;
    const d = Math.hypot(t.position.x - worldPoint.x, t.position.z - worldPoint.z);
    if (d > THEATER_RADIUS) continue;

    if (
      t.ownerCountryId === playerCountryId ||
      engine.alliances.areAllied(playerCountryId, t.ownerCountryId)
    ) {
      playerDivs++;
      if (t.divisionType === DivisionType.Tank || t.divisionType === DivisionType.HeavyTank) hasTanks = true;
      if (t.divisionType === DivisionType.Heli) hasHeli = true;
    } else if (
      engine.diplomacy.areEffectivelyAtWar(playerCountryId, t.ownerCountryId, engine.alliances)
    ) {
      enemyDivs++;
      if (d < nearestWarEnemyDist) {
        nearestWarEnemyDist = d;
        nearestWarEnemyId = t.ownerCountryId;
        nearestEnemyTroopWorld = t.position;
      }
    }
  }

  // Pick enemy from sampled war border pixels if no war troop was closer
  if (warCountryCounts.size > 0 && nearestWarEnemyId === null) {
    let bestCnt = 0;
    for (const [cid, cnt] of warCountryCounts) {
      if (cnt > bestCnt) {
        bestCnt = cnt;
        nearestWarEnemyId = cid;
      }
    }
  }

  const isAtWar = nearestWarEnemyId !== null;
  const enemyCountry = isAtWar && nearestWarEnemyId !== null
    ? engine.grid.getCountry(nearestWarEnemyId)
    : undefined;
  const enemyCountryName = enemyCountry?.name ?? '';
  const enemyColorRgb: [number, number, number] = enemyCountry?.colorRgb ?? [239, 68, 68];

  // 3. Convert sampled territory IDs into RTS territory grid (+1 NATO-slot, -1 PACT-slot, 0 NEUTRAL)
  // AND measure true geographic centroids for Player vs Enemy!
  const sampledTerritoryGrid = new Array<number>(GRID_COLS * GRID_ROWS).fill(0);
  const cellW = (MAP_HALF_W * 2) / GRID_COLS;
  const cellH = (MAP_HALF_H * 2) / GRID_ROWS;

  let pSumX = 0;
  let pSumZ = 0;
  let pCount = 0;
  let eSumX = 0;
  let eSumZ = 0;
  let eCount = 0;

  for (let r = 0; r < GRID_ROWS; r++) {
    const rtsZ = -MAP_HALF_H + (r + 0.5) * cellH;
    for (let c = 0; c < GRID_COLS; c++) {
      const rtsX = -MAP_HALF_W + (c + 0.5) * cellW;
      const idx = r * GRID_COLS + c;
      const cid = sampledCids[idx];
      if (cid < 0) continue;

      if (
        cid === playerCountryId ||
        engine.alliances.areAllied(playerCountryId, cid)
      ) {
        sampledTerritoryGrid[idx] = playerSign;
        pSumX += rtsX;
        pSumZ += rtsZ;
        pCount++;
      } else if (
        isAtWar &&
        (cid === nearestWarEnemyId ||
          engine.diplomacy.areEffectivelyAtWar(playerCountryId, cid, engine.alliances))
      ) {
        sampledTerritoryGrid[idx] = enemySign;
        eSumX += rtsX;
        eSumZ += rtsZ;
        eCount++;
      }
    }
  }

  // 4. Determine true geographical spawn anchors & facings
  let px = pCount > 0 ? pSumX / pCount : 0;
  let pz = pCount > 0 ? pSumZ / pCount : 0;
  let ex = eCount > 0 ? eSumX / eCount : 0;
  let ez = eCount > 0 ? eSumZ / eCount : 0;

  if (isAtWar) {
    if (eCount === 0 && nearestEnemyTroopWorld) {
      ex = ((nearestEnemyTroopWorld.x - worldPoint.x) / worldSpanX) * (MAP_HALF_W * 2);
      ez = ((nearestEnemyTroopWorld.z - worldPoint.z) / worldSpanZ) * (MAP_HALF_H * 2);
    } else if (eCount === 0 && enemyCountry) {
      ex = ((enemyCountry.capitalWorld.x - worldPoint.x) / worldSpanX) * (MAP_HALF_W * 2);
      ez = ((enemyCountry.capitalWorld.z - worldPoint.z) / worldSpanZ) * (MAP_HALF_H * 2);
    }
    if (pCount === 0 && playerCountry) {
      px = ((playerCountry.capitalWorld.x - worldPoint.x) / worldSpanX) * (MAP_HALF_W * 2);
      pz = ((playerCountry.capitalWorld.z - worldPoint.z) / worldSpanZ) * (MAP_HALF_H * 2);
    }

    // Ensure minimum tactical separation along the true border vector
    const dx = ex - px;
    const dz = ez - pz;
    const dist = Math.hypot(dx, dz);
    if (dist < 40) {
      px = -320;
      pz = 0;
      ex = 320;
      ez = 0;
    } else if (dist < 420) {
      const ux = dx / dist;
      const uz = dz / dist;
      const midX = (px + ex) * 0.5;
      const midZ = (pz + ez) * 0.5;
      px = midX - ux * 240;
      pz = midZ - uz * 240;
      ex = midX + ux * 240;
      ez = midZ + uz * 240;
    }
  } else {
    // Peacetime: anchor inside player's side of the sampled region (or center if neutral)
    if (pCount === 0) {
      px = -120;
      pz = 40;
    }
    ex = 0;
    ez = 0;
  }

  px = clampVal(px, -460, 460);
  pz = clampVal(pz, -310, 310);
  ex = clampVal(ex, -460, 460);
  ez = clampVal(ez, -310, 310);

  const playerYaw = isAtWar ? Math.atan2(ex - px, ez - pz) : Math.atan2(-px, -pz);
  const enemyYaw = Math.atan2(px - ex, pz - ez);
  const pEdge = computePerimeterEdge(px, pz);
  const eEdge = computePerimeterEdge(ex, ez);

  // 5. Build local sectors from actual cities inside/near this zoomed region
  const usedCityIds = new Set<string>();
  const localSectors: Omit<SectorState, 'contesting'>[] = LANDMARK_SLOTS.map((slot) => {
    const c = clampVal(Math.floor((slot.x + MAP_HALF_W) / cellW), 0, GRID_COLS - 1);
    const r = clampVal(Math.floor((slot.z + MAP_HALF_H) / cellH), 0, GRID_ROWS - 1);
    const cellVal = sampledTerritoryGrid[r * GRID_COLS + c];

    let owner: SectorState['owner'] = 'NEUTRAL';
    let captureProgress = 0;
    if (cellVal === playerSign) {
      owner = playerFaction;
      captureProgress = playerFaction === 'NATO' ? 100 : -100;
    } else if (isAtWar && cellVal === enemySign) {
      owner = enemyFaction;
      captureProgress = enemyFaction === 'NATO' ? 100 : -100;
    }

    // Match closest regional city to this landmark's mapped world coordinates
    const mapWx = worldPoint.x + (slot.x / (MAP_HALF_W * 2)) * worldSpanX;
    const mapWz = worldPoint.z + (slot.z / (MAP_HALF_H * 2)) * worldSpanZ;
    let bestCityName: string | null = null;
    let bestCityId: string | null = null;
    let bestDist = 11.5;
    for (const city of engine.cities) {
      if (usedCityIds.has(city.id)) continue;
      const d = Math.hypot(city.position.x - mapWx, city.position.z - mapWz);
      if (d < bestDist) {
        bestDist = d;
        bestCityName = city.name;
        bestCityId = city.id;
      }
    }
    if (bestCityId) usedCityIds.add(bestCityId);

    const ownerCountryLabel =
      owner === playerFaction
        ? getCountryShortCode(playerCountryName)
        : isAtWar && owner === enemyFaction
          ? getCountryShortCode(enemyCountryName)
          : slot.subtitle;

    return {
      id: slot.id,
      name: bestCityName ?? slot.defaultName,
      subtitle: ownerCountryLabel,
      kind: slot.kind,
      x: slot.x,
      z: slot.z,
      radius: slot.radius,
      owner,
      captureProgress,
      incomeRate: slot.incomeRate,
      vpValue: slot.vpValue,
    };
  });

  // Nearest city for overall header title
  let nearestCityName: string | null = null;
  let bestOverallCityDist = 15;
  for (const city of engine.cities) {
    const d = Math.hypot(city.position.x - worldPoint.x, city.position.z - worldPoint.z);
    if (d < bestOverallCityDist) {
      bestOverallCityDist = d;
      nearestCityName = city.name;
    }
  }

  const regionOwnerLabel = (locationOwner?.name ?? (isAtWar ? enemyCountryName : playerCountryName)).toUpperCase();
  const sectorTitle = nearestCityName
    ? `${nearestCityName.toUpperCase()} — ${regionOwnerLabel}`
    : `${regionOwnerLabel} SECTOR`;

  const subtitle = isAtWar
    ? `${playerCountryName} (${playerDivs || 1} Divs${hasTanks ? ' • Armor' : ''}${hasHeli ? ' • Air' : ''}) vs ${enemyCountryName} (${enemyDivs || 1} Divs)`
    : `${playerCountryName} Peacetime Garrison (${playerDivs} Divs nearby • No active war)`;

  const playerCpBonus = Math.min(450, playerDivs * 75);
  const enemyCpBonus = isAtWar ? Math.min(450, enemyDivs * 75) : 0;

  return {
    sectorTitle,
    sectorSubtitle: subtitle,
    worldPoint: { x: worldPoint.x, y: 0, z: worldPoint.z },
    isAtWar,
    playerCountryId,
    playerCountryName,
    playerShortCode: getCountryShortCode(playerCountryName),
    playerColorRgb,
    playerFlagUrl: getRealFlagUrl(playerCountryName),
    enemyCountryId: isAtWar ? nearestWarEnemyId : null,
    enemyCountryName,
    enemyShortCode: isAtWar ? getCountryShortCode(enemyCountryName) : '',
    enemyColorRgb,
    enemyFlagUrl: enemyCountry ? getRealFlagUrl(enemyCountry.name) : null,
    playerFaction,
    playerCpBonus,
    enemyCpBonus,
    playerDivisionCount: playerDivs,
    enemyDivisionCount: isAtWar ? enemyDivs : 0,
    sampledTerritoryGrid,
    playerSpawnAnchor: { x: px, z: pz, yaw: playerYaw, edgeX: pEdge.edgeX, edgeZ: pEdge.edgeZ },
    enemySpawnAnchor: { x: ex, z: ez, yaw: enemyYaw, edgeX: eEdge.edgeX, edgeZ: eEdge.edgeZ },
    localSectors,
    worldSpanX,
    worldSpanZ,
  };
}

export function applyTacticalOutcomeToGrandStrategy(
  engine: GrandStrategyEngine,
  outcome: TacticalBattleOutcome,
): string | null {
  const { ctx } = outcome;
  // Peacetime maneuver: no casualties, no war conquest
  if (!ctx.isAtWar || ctx.enemyCountryId === null) {
    return null;
  }

  const landDelta = outcome.playerLandPct - outcome.enemyLandPct;
  const playerWon =
    outcome.phase === 'VICTORY' ||
    (outcome.phase !== 'DEFEAT' &&
      (landDelta >= 6 ||
        outcome.sectorsOwnedByPlayer > outcome.sectorsOwnedByEnemy ||
        outcome.enemyDestroyed > outcome.unitsLost + 2));

  const THEATER_RADIUS = 16;
  let touchedFriendly = 0;
  let touchedEnemy = 0;

  for (const t of engine.troops) {
    const d = Math.hypot(t.position.x - ctx.worldPoint.x, t.position.z - ctx.worldPoint.z);
    if (d > THEATER_RADIUS) continue;

    if (
      t.ownerCountryId === ctx.playerCountryId ||
      engine.alliances.areAllied(ctx.playerCountryId, t.ownerCountryId)
    ) {
      touchedFriendly++;
      const lossPenalty = Math.min(28, outcome.unitsLost * 2.2);
      if (playerWon) {
        t.organization = Math.min(100, t.organization + 14);
        t.health = Math.max(18, t.health - lossPenalty * 0.45);
        t.experience = Math.min(100, (t.experience ?? 0) + 12);
      } else {
        t.health = Math.max(12, t.health - lossPenalty);
        t.organization = Math.max(8, t.organization - 15);
      }
    } else if (
      t.ownerCountryId === ctx.enemyCountryId ||
      engine.diplomacy.areEffectivelyAtWar(ctx.playerCountryId, t.ownerCountryId, engine.alliances)
    ) {
      touchedEnemy++;
      const dmg = Math.min(48, outcome.enemyDestroyed * 4.2 + (playerWon ? 18 : 4));
      t.health = Math.max(8, t.health - dmg);
      t.organization = Math.max(5, t.organization - (playerWon ? 24 : 8));
    }
  }

  // Paint real territory advance on Grand Strategy map if player won an active war engagement
  let painted = false;
  if (
    playerWon &&
    engine.diplomacy.areEffectivelyAtWar(ctx.playerCountryId, ctx.enemyCountryId, engine.alliances)
  ) {
    const brushPx = outcome.phase === 'VICTORY' ? 6 : 4;
    painted = engine.grid.paintInvasionTerritory(
      ctx.worldPoint,
      ctx.playerCountryId,
      brushPx,
      (victimId) =>
        victimId === ctx.enemyCountryId ||
        engine.diplomacy.areEffectivelyAtWar(ctx.playerCountryId, victimId, engine.alliances),
    );
  }

  const ppReward = playerWon ? 16 : 5;
  const prevPp = engine.focus.politicalPower.get(ctx.playerCountryId) ?? 0;
  engine.focus.politicalPower.set(ctx.playerCountryId, prevPp + ppReward);

  const summary = playerWon
    ? `Tactical Victory at ${ctx.sectorTitle}: ${outcome.enemyDestroyed} enemy destroyed${painted ? ' • Frontline advanced' : ''} (+${ppReward} PP)`
    : `Tactical Engagement at ${ctx.sectorTitle}: ${outcome.enemyDestroyed} enemy / ${outcome.unitsLost} friendly casualties (${touchedFriendly}/${touchedEnemy} divs)`;

  engine.showToast(summary);
  return summary;
}
