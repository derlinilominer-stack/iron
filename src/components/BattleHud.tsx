import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Crosshair,
  Eye,
  Flame,
  Globe2,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { WarnoEngine } from '../game/engine';
import { FastLabelPosition, HudSnapshot, SectorState, UnitCategory } from '../game/types';
import { CATEGORY_LABELS, getDeckForFaction } from '../game/unitsCatalog';
import { NatoSymbol } from './NatoSymbol';
import { TacticalMinimap } from './TacticalMinimap';
import { FlagSvg } from './FlagSvg';

const FLAG_USSR = '/assets/aistudio/t_l_chargement__5__6d3944d8.png';
const FLAG_NATO = '/assets/aistudio/t_l_chargement__2__002a7747.png';
const FLAG_UN = '/assets/aistudio/t_l_chargement__3__579acb0d.png';

function liftCountryRgb(rgb: [number, number, number]): [number, number, number] {
  const maxC = Math.max(rgb[0], rgb[1], rgb[2], 1);
  const boost = maxC < 155 ? 155 / maxC : 1.0;
  return [
    Math.min(255, Math.round(rgb[0] * boost)),
    Math.min(255, Math.round(rgb[1] * boost)),
    Math.min(255, Math.round(rgb[2] * boost)),
  ];
}

interface BattleHudProps {
  hud: HudSnapshot;
  engine: WarnoEngine | null;
  selectionBox: { x: number; y: number; w: number; h: number } | null;
  labelSyncHandlerRef: React.MutableRefObject<((items: FastLabelPosition[]) => void) | null>;
}

const DECK_TABS: ('ALL' | UnitCategory)[] = ['ALL', 'LOG', 'INF', 'REC', 'TNK', 'IFV', 'ART', 'HEL'];

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function sectorShortCode(sec: SectorState): string {
  switch (sec.id) {
    case 'AIRBASE':
      return sec.name === 'Airfield Sector' || sec.name.includes('Fliegerhorst') ? 'AB' : sec.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'AB';
    case 'KALTENBACH':
      return 'KAL';
    case 'NEUSTADT':
      return 'NEU';
    case 'BRIDGE':
      return sec.name === 'Highway Bridge' || sec.name.includes('Fulda') ? 'BRG' : sec.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'BRG';
    case 'DEPOT':
      return sec.name === 'Rail Logistics' || sec.name.includes('Rail') ? 'RLY' : sec.name.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || 'RLY';
    case 'BERGDORF':
      return 'BRD';
    case 'EICHENFELD':
      return 'EIC';
    default: {
      const cleaned = sec.name.replace(/[^A-Za-z]/g, '').toUpperCase();
      return cleaned.slice(0, 3) || sec.id.slice(0, 3).toUpperCase();
    }
  }
}

export const BattleHud: React.FC<BattleHudProps> = ({
  hud,
  engine,
  selectionBox,
  labelSyncHandlerRef,
}) => {
  const [dockOpen, setDockOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'ALL' | UnitCategory>('ALL');
  const labelElsRef = useRef<Map<string, HTMLDivElement>>(new Map());

  const registerLabelEl = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) {
      labelElsRef.current.set(id, el);
    } else {
      labelElsRef.current.delete(id);
    }
  }, []);

  // Zero-lag 60FPS direct DOM transform synchronization synced to camera movement
  useEffect(() => {
    labelSyncHandlerRef.current = (items: FastLabelPosition[]) => {
      const map = labelElsRef.current;
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const el = map.get(item.id);
        if (!el) continue;
        if (!item.visible) {
          el.style.display = 'none';
        } else {
          el.style.display = '';
          const anchorY = item.kind === 'UNIT' ? '-100%' : '-50%';
          el.style.transform = `translate3d(${item.screenX}px, ${item.screenY}px, 0) translate(-50%, ${anchorY})`;
        }
      }
    };
    return () => {
      labelSyncHandlerRef.current = null;
    };
  }, [labelSyncHandlerRef]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyH' && !e.repeat) {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const deck = getDeckForFaction(hud.playerFaction).filter(
    (u) => activeTab === 'ALL' || u.category === activeTab,
  );
  const fullDeck = getDeckForFaction(hud.playerFaction);

  const primarySelected = hud.selectedUnits[0] ?? null;
  const anyArtillerySelected = hud.selectedUnits.some((u) => u.isArtillery);
  const anySmokeReady = hud.selectedUnits.some((u) => u.hasSmoke && u.smokeCooldown <= 0);
  const anySelectedSupplyCut = hud.selectedUnits.some((u) => u.supplyCut);
  const ctx = hud.strategicContext ?? null;
  const pCountryObj = ctx
    ? { id: ctx.playerCountryId, name: ctx.playerCountryName, colorRgb: ctx.playerColorRgb }
    : null;
  const eCountryObj =
    ctx && ctx.isAtWar && ctx.enemyCountryId !== null
      ? { id: ctx.enemyCountryId, name: ctx.enemyCountryName, colorRgb: ctx.enemyColorRgb }
      : null;
  const pRgb = ctx ? liftCountryRgb(ctx.playerColorRgb) : ([56, 189, 248] as [number, number, number]);
  const eRgb = ctx ? liftCountryRgb(ctx.enemyColorRgb) : ([239, 68, 68] as [number, number, number]);
  const pCss = `rgb(${pRgb[0]}, ${pRgb[1]}, ${pRgb[2]})`;
  const eCss = `rgb(${eRgb[0]}, ${eRgb[1]}, ${eRgb[2]})`;
  const pBgCss = `rgba(${pRgb[0]}, ${pRgb[1]}, ${pRgb[2]}, 0.16)`;
  const eBgCss = `rgba(${eRgb[0]}, ${eRgb[1]}, ${eRgb[2]}, 0.16)`;

  const playerScore = hud.playerFaction === 'NATO' ? hud.natoScore : hud.pactScore;
  const enemyScore = hud.playerFaction === 'NATO' ? hud.pactScore : hud.natoScore;
  const playerLandPct = hud.playerFaction === 'NATO' ? hud.natoLandPct : hud.pactLandPct;
  const enemyLandPct =
    ctx && !ctx.isAtWar ? 0 : hud.playerFaction === 'NATO' ? hud.pactLandPct : hud.natoLandPct;
  const neutralLandPct = ctx
    ? Math.max(0, 100 - playerLandPct - enemyLandPct)
    : Math.max(0, 100 - hud.natoLandPct - hud.pactLandPct);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
      {/* World-Space Projected Sector & Unit NATO Badges (60FPS zero-lag sync) */}
      {hud.worldLabels.map((lbl) => {
        if (lbl.kind === 'SECTOR') {
          if (ctx) {
            const isPlayerOwner = lbl.faction === hud.playerFaction;
            const isEnemyOwner =
              ctx.isAtWar && lbl.faction !== 'NEUTRAL' && lbl.faction !== hud.playerFaction;
            const customBorder = isPlayerOwner
              ? pCss
              : isEnemyOwner
                ? eCss
                : 'rgba(203, 213, 225, 0.45)';

            return (
              <div
                key={lbl.id}
                ref={(el) => registerLabelEl(lbl.id, el)}
                style={{
                  display: lbl.visible ? undefined : 'none',
                  transform: `translate3d(${lbl.screenX}px, ${lbl.screenY}px, 0) translate(-50%, -50%)`,
                  willChange: 'transform',
                  borderColor: customBorder,
                }}
                className="absolute top-0 left-0 px-2 py-0.5 rounded-xs border bg-[#0b1218]/92 text-slate-100 text-[10px] font-mono-tabular whitespace-nowrap shadow-md flex items-center gap-1.5"
              >
                {isPlayerOwner && pCountryObj ? (
                  <FlagSvg country={pCountryObj} className="w-4 h-2.5" />
                ) : isEnemyOwner && eCountryObj ? (
                  <FlagSvg country={eCountryObj} className="w-4 h-2.5" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-amber-300/75 border border-black/50 shrink-0" />
                )}
                <span className="font-bold tracking-wide">{lbl.title}</span>
                {lbl.sub && <span className="text-slate-400 hidden sm:inline">{lbl.sub}</span>}
              </div>
            );
          }

          const borderColor =
            lbl.faction === 'NATO'
              ? 'border-sky-400/75 text-sky-200 bg-[#0b1824]/92'
              : lbl.faction === 'PACT'
                ? 'border-red-400/75 text-red-200 bg-[#260f12]/92'
                : 'border-sky-300/60 text-slate-100 bg-[#0d141b]/92';
          const flagSrc =
            lbl.faction === 'NATO' ? FLAG_NATO : lbl.faction === 'PACT' ? FLAG_USSR : FLAG_UN;

          return (
            <div
              key={lbl.id}
              ref={(el) => registerLabelEl(lbl.id, el)}
              style={{
                display: lbl.visible ? undefined : 'none',
                transform: `translate3d(${lbl.screenX}px, ${lbl.screenY}px, 0) translate(-50%, -50%)`,
                willChange: 'transform',
              }}
              className={`absolute top-0 left-0 px-2 py-0.5 rounded-xs border ${borderColor} text-[10px] font-mono-tabular whitespace-nowrap shadow-md flex items-center gap-1.5`}
            >
              <img
                src={flagSrc}
                alt=""
                className="w-4 h-2.5 object-cover rounded-[1px] border border-white/20 shrink-0"
              />
              <span className="font-bold tracking-wide">{lbl.title}</span>
              {lbl.sub && <span className="text-slate-400 hidden sm:inline">{lbl.sub}</span>}
            </div>
          );
        }

        const isFriendly = lbl.faction === hud.playerFaction;
        const factionKey = ctx
          ? isFriendly
            ? 'NATO'
            : 'PACT'
          : lbl.faction === 'PACT'
            ? 'PACT'
            : 'NATO';
        const badgeBg = lbl.selected
          ? 'bg-amber-400/95 text-slate-950 border-amber-200'
          : isFriendly
            ? 'bg-[#0a1622]/92 text-slate-100 border-sky-400/60'
            : 'bg-[#260e11]/92 text-red-100 border-red-400/60';
        const hpPct = Math.round((lbl.hpRatio ?? 1) * 100);
        const morPct = Math.round((lbl.moraleRatio ?? 1) * 100);

        return (
          <div
            key={lbl.id}
            ref={(el) => registerLabelEl(lbl.id, el)}
            style={{
              display: lbl.visible ? undefined : 'none',
              transform: `translate3d(${lbl.screenX}px, ${lbl.screenY}px, 0) translate(-50%, -100%)`,
              willChange: 'transform',
              borderColor: !lbl.selected && ctx ? (isFriendly ? pCss : eCss) : undefined,
            }}
            className={`absolute top-0 left-0 px-1.5 py-[2px] rounded-[2px] border ${badgeBg} shadow-sm whitespace-nowrap`}
          >
            <div className="flex items-center gap-1 text-[9px] font-mono-tabular leading-none font-semibold">
              <NatoSymbol
                category={lbl.category ?? 'INF'}
                faction={factionKey}
                isCommand={lbl.isCommand}
                selected={lbl.selected}
                size={14}
              />
              <span>{lbl.title}</span>
              {lbl.supplyCut && (
                <span className="px-1 py-[1px] bg-red-600 text-white text-[8px] font-bold tracking-wider rounded-[1px]">
                  CUT
                </span>
              )}
            </div>
            <div className="mt-[2px] w-full min-w-[54px] h-[3px] bg-black/70 overflow-hidden flex flex-col gap-[1px]">
              <div
                style={{
                  width: `${hpPct}%`,
                  backgroundColor: ctx ? (isFriendly ? pCss : eCss) : undefined,
                }}
                className={`h-[1.5px] ${!ctx ? (isFriendly ? 'bg-sky-400' : 'bg-red-400') : ''}`}
              />
              <div style={{ width: `${morPct}%` }} className="h-[1px] bg-amber-300" />
            </div>
          </div>
        );
      })}

      {/* Drag Box Selection Rectangle */}
      {selectionBox && (
        <div
          style={{
            left: selectionBox.x,
            top: selectionBox.y,
            width: selectionBox.w,
            height: selectionBox.h,
          }}
          className="absolute border border-sky-400 bg-sky-400/15"
        />
      )}

      {/* TOP PERIMETER CLUSTER */}
      <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-3">
        {/* Left: Return to Grand Strategy World Map (if linked) + Command Points & Active Order Prompt */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {hud.strategicContext && (
            <button
              type="button"
              onClick={() => engine?.requestExitToStrategic()}
              className="bg-[#0b1015]/95 hover:bg-[#132030] border border-amber-400/50 rounded-sm px-3 py-2 flex items-center gap-2 shadow-lg cursor-pointer transition-colors"
              title="Zoom all the way out or click to return to the Grand Strategy World Map"
            >
              <Globe2 className="w-4 h-4 text-amber-400 shrink-0" />
              <div className="text-left leading-tight">
                <div className="text-[10px] font-mono-tabular font-bold text-amber-300 uppercase tracking-wider">
                  World Map
                </div>
                <div className="text-[9px] font-mono-tabular text-slate-400">
                  Zoom Out ({hud.camDistance ?? 150}m)
                </div>
              </div>
            </button>
          )}
          <div className="bg-[#0b1015]/95 border border-slate-400/20 rounded-sm px-3.5 py-2 flex items-center gap-4 shadow-lg">
            <div>
              <div className="text-[10px] font-mono-tabular text-slate-400 uppercase tracking-wider">
                Command Points
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-mono-tabular font-bold text-amber-400">
                  {hud.commandPoints}
                </span>
                <span className="text-[11px] font-mono-tabular text-emerald-400">
                  +{hud.cpIncomePerMin}/m
                </span>
              </div>
            </div>
            {ctx && (
              <div className="pl-3 border-l border-white/10 hidden md:block">
                <div className="flex items-center gap-1.5 text-[10px] font-mono-tabular font-bold text-sky-200 uppercase tracking-wider">
                  {pCountryObj && <FlagSvg country={pCountryObj} className="w-4 h-2.5" />}
                  <span>{ctx.sectorTitle}</span>
                  {eCountryObj && <FlagSvg country={eCountryObj} className="w-4 h-2.5" />}
                </div>
                <div className="text-[10px] text-slate-400 truncate max-w-[260px]">
                  {ctx.sectorSubtitle}
                </div>
              </div>
            )}
            {hud.cursorMode !== 'DEFAULT' && (
              <div className="pl-3 border-l border-white/10 text-xs font-mono-tabular text-amber-300">
                {hud.cursorMode === 'DEPLOY'
                  ? 'Click battlefield to deploy'
                  : hud.cursorMode === 'FIRE_POS'
                    ? 'Click target for artillery barrage'
                    : `Click destination (${hud.cursorMode.replace('_', ' ')})`}
              </div>
            )}
          </div>
        </div>

        {/* Center: Country Flags / Sectors / Continuous Territory Gauge */}
        <div className="bg-[#0b1015]/95 border border-slate-400/20 rounded-sm px-3.5 py-1.5 pointer-events-auto shadow-lg flex flex-col gap-1.5">
          {ctx ? (
            <>
              <div className="flex items-center gap-3.5">
                <div className="flex items-center gap-2 font-mono-tabular">
                  {pCountryObj && <FlagSvg country={pCountryObj} className="w-6 h-4" />}
                  <span style={{ color: pCss }} className="text-[11px] font-bold tracking-wider">
                    {ctx.playerShortCode}
                  </span>
                  {ctx.isAtWar && (
                    <span className="text-base font-bold text-white">{playerScore}</span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {hud.sectors.map((sec) => {
                    const isPlayerSec = sec.owner === hud.playerFaction;
                    const isEnemySec =
                      ctx.isAtWar && sec.owner !== 'NEUTRAL' && sec.owner !== hud.playerFaction;
                    const contestedRing =
                      sec.contesting === 'CONTESTED' ? 'ring-1 ring-amber-300' : '';
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => engine?.jumpCameraTo(sec.x, sec.z)}
                        title={`${sec.name} (${sec.subtitle}) — Click to focus`}
                        style={
                          isPlayerSec
                            ? { backgroundColor: pBgCss, borderColor: pCss, color: '#f8fafc' }
                            : isEnemySec
                              ? { backgroundColor: eBgCss, borderColor: eCss, color: '#f8fafc' }
                              : undefined
                        }
                        className={`px-1.5 py-0.5 rounded-xs border text-[10px] font-mono-tabular font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                          !isPlayerSec && !isEnemySec
                            ? 'bg-slate-700/35 border-slate-400/40 text-slate-200'
                            : ''
                        } ${contestedRing}`}
                      >
                        {!isPlayerSec && !isEnemySec && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-300/75" />
                        )}
                        <span>{sectorShortCode(sec)}</span>
                      </button>
                    );
                  })}
                </div>

                {ctx.isAtWar && eCountryObj ? (
                  <div className="flex items-center gap-2 font-mono-tabular">
                    <span className="text-base font-bold text-white">{enemyScore}</span>
                    <span style={{ color: eCss }} className="text-[11px] font-bold tracking-wider">
                      {ctx.enemyShortCode}
                    </span>
                    <FlagSvg country={eCountryObj} className="w-6 h-4" />
                  </div>
                ) : (
                  <span className="px-2 py-0.5 rounded-xs bg-emerald-500/15 border border-emerald-400/40 text-[10px] font-mono-tabular font-bold text-emerald-300 tracking-wider uppercase">
                    Peacetime Garrison
                  </span>
                )}

                <div className="pl-3 border-l border-white/10 text-[11px] font-mono-tabular text-slate-300">
                  {ctx.isAtWar
                    ? `${formatClock(hud.matchTime)} · /${hud.targetScore}`
                    : formatClock(hud.matchTime)}
                </div>
              </div>

              {/* Continuous Territory Ownership Gauge */}
              <div className="flex items-center gap-2 text-[10px] font-mono-tabular">
                <span style={{ color: pCss }} className="w-9 text-right">
                  {playerLandPct}%
                </span>
                <div className="flex-1 h-1.5 bg-slate-800 rounded-xs overflow-hidden flex border border-white/10">
                  <div
                    style={{ width: `${playerLandPct}%`, backgroundColor: pCss }}
                    className="transition-all duration-300"
                  />
                  <div
                    style={{ width: `${neutralLandPct}%` }}
                    className="bg-slate-500/50 transition-all duration-300"
                  />
                  {ctx.isAtWar && (
                    <div
                      style={{ width: `${enemyLandPct}%`, backgroundColor: eCss }}
                      className="transition-all duration-300"
                    />
                  )}
                </div>
                <span
                  style={{ color: ctx.isAtWar ? eCss : undefined }}
                  className={`w-9 ${!ctx.isAtWar ? 'text-slate-400' : ''}`}
                >
                  {ctx.isAtWar ? `${enemyLandPct}%` : `${neutralLandPct}%`}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3.5">
                <div className="flex items-center gap-2 font-mono-tabular">
                  <img
                    src={FLAG_NATO}
                    alt="NATO"
                    className="w-6 h-4 object-cover rounded-[1px] border border-sky-400/50"
                  />
                  <span className="text-[11px] font-bold text-sky-400 tracking-wider">NATO</span>
                  <span className="text-base font-bold text-white">{hud.natoScore}</span>
                </div>

                <div className="flex items-center gap-1">
                  {hud.sectors.map((sec) => {
                    const cls =
                      sec.owner === 'NATO'
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : sec.owner === 'PACT'
                          ? 'bg-red-500/20 border-red-400 text-red-200'
                          : 'bg-slate-600/25 border-sky-300/45 text-slate-100';
                    const contestedRing =
                      sec.contesting === 'CONTESTED' ? 'ring-1 ring-amber-300' : '';
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => engine?.jumpCameraTo(sec.x, sec.z)}
                        title={`${sec.name} (${sec.subtitle}) — Click to focus`}
                        className={`px-1.5 py-0.5 rounded-xs border text-[10px] font-mono-tabular font-semibold transition-colors cursor-pointer flex items-center gap-1 ${cls} ${contestedRing}`}
                      >
                        {sec.owner === 'NEUTRAL' && (
                          <img
                            src={FLAG_UN}
                            alt="UN Buffer"
                            className="w-3 h-2 object-cover rounded-[1px]"
                          />
                        )}
                        <span>{sectorShortCode(sec)}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 font-mono-tabular">
                  <span className="text-base font-bold text-white">{hud.pactScore}</span>
                  <span className="text-[11px] font-bold text-red-400 tracking-wider">USSR</span>
                  <img
                    src={FLAG_USSR}
                    alt="USSR"
                    className="w-6 h-4 object-cover rounded-[1px] border border-red-400/50"
                  />
                </div>

                <div className="pl-3 border-l border-white/10 text-[11px] font-mono-tabular text-slate-300">
                  {formatClock(hud.matchTime)} · /{hud.targetScore}
                </div>
              </div>

              {/* Continuous Territory Ownership Gauge */}
              <div className="flex items-center gap-2 text-[10px] font-mono-tabular">
                <span className="text-sky-300 w-9 text-right">{hud.natoLandPct}%</span>
                <div className="flex-1 h-1.5 bg-slate-800 rounded-xs overflow-hidden flex border border-white/10">
                  <div
                    style={{ width: `${hud.natoLandPct}%` }}
                    className="bg-sky-500 transition-all duration-300"
                  />
                  <div
                    style={{ width: `${neutralLandPct}%` }}
                    className="bg-slate-500/50 transition-all duration-300"
                  />
                  <div
                    style={{ width: `${hud.pactLandPct}%` }}
                    className="bg-red-500 transition-all duration-300"
                  />
                </div>
                <span className="text-red-300 w-9">{hud.pactLandPct}%</span>
              </div>
            </>
          )}
        </div>

        {/* Right: Simulation & Utility Controls */}
        <div className="bg-[#0b1015]/95 border border-slate-400/20 rounded-sm px-2.5 py-1.5 pointer-events-auto flex items-center gap-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => engine?.togglePause()}
            className={`p-1.5 rounded-xs text-xs transition-colors cursor-pointer ${
              hud.paused ? 'bg-amber-500 text-slate-950' : 'text-slate-200 hover:bg-white/10'
            }`}
            title="Pause / Resume (Space)"
          >
            {hud.paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => engine?.setSpeed(hud.speed === 1 ? 2 : 1)}
            className={`px-2 py-1 rounded-xs text-xs font-mono-tabular font-semibold cursor-pointer ${
              hud.speed === 2
                ? 'bg-amber-500/25 text-amber-300 border border-amber-400/50'
                : 'text-slate-300 hover:bg-white/10'
            }`}
            title="Toggle Simulation Speed"
          >
            {hud.speed}x
          </button>
          <button
            type="button"
            onClick={() => engine?.toggleLosPreview()}
            className={`p-1.5 rounded-xs cursor-pointer ${
              hud.losPreviewActive
                ? 'bg-amber-500/25 text-amber-300'
                : 'text-slate-300 hover:bg-white/10'
            }`}
            title="Toggle Optics / LOS Ring (Hold C)"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => engine?.toggleMute()}
            className="p-1.5 rounded-xs text-slate-300 hover:bg-white/10 cursor-pointer"
            title="Mute / Unmute Audio"
          >
            {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() =>
              ctx ? engine?.requestExitToStrategic() : engine?.returnToTitle()
            }
            className="p-1.5 rounded-xs text-slate-300 hover:bg-white/10 cursor-pointer"
            title={ctx ? 'Return to World Map' : 'Return to Command HQ'}
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Transient Battle Event Notice */}
      {hud.battleAlert && (
        <div className="absolute top-[74px] left-1/2 -translate-x-1/2 bg-[#0b1015]/95 border border-amber-400/60 rounded-sm px-4 py-1 text-xs font-mono-tabular font-medium text-amber-300 shadow-lg">
          {hud.battleAlert}
        </div>
      )}

      {/* BOTTOM-RIGHT: Tactical Minimap */}
      <div className="absolute bottom-3 right-3">
        <TacticalMinimap
          territoryGrid={hud.territoryGrid}
          gridCols={hud.gridCols}
          gridRows={hud.gridRows}
          sectors={hud.sectors}
          blips={hud.minimapBlips}
          cameraRect={hud.cameraRect}
          strategicContext={hud.strategicContext}
          playerFaction={hud.playerFaction}
          onJumpCamera={(x, z) => engine?.jumpCameraTo(x, z)}
        />
      </div>

      {/* BOTTOM-LEFT/CENTER: Collapsible Deployment & Tactical Orders Dock */}
      <div className="absolute bottom-3 left-3 max-w-[calc(100vw-292px)] flex flex-col items-start pointer-events-auto">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="mb-1 px-2.5 py-1 rounded-t-sm bg-[#0b1015]/95 border border-b-0 border-slate-400/20 text-[11px] font-mono-tabular text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer"
        >
          {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          <span>{dockOpen ? 'Hide Command Deck (H)' : 'Show Command Deck (H)'}</span>
        </button>

        {dockOpen && (
          <div className="bg-[#0b1015]/95 border border-slate-400/20 rounded-sm rounded-tl-none p-2.5 shadow-xl w-full">
            {/* Selected Units Inspector & Order Controls */}
            {hud.selectedUnits.length > 0 && primarySelected && (
              <div className="mb-2.5 pb-2 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs">
                  <NatoSymbol
                    category={primarySelected.category}
                    faction={
                      ctx
                        ? primarySelected.faction === hud.playerFaction
                          ? 'NATO'
                          : 'PACT'
                        : primarySelected.faction
                    }
                    isCommand={primarySelected.isCommand}
                    size={28}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white">
                        {hud.selectedUnits.length === 1
                          ? primarySelected.name
                          : `${hud.selectedUnits.length} Units Selected`}
                      </span>
                      {anySelectedSupplyCut && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-red-500/20 border border-red-400/60 text-[10px] font-mono-tabular font-bold text-red-300">
                          <AlertTriangle className="w-3 h-3" />
                          SUPPLY CUT
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono-tabular text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>
                        HP {primarySelected.hp}/{primarySelected.maxHp}
                      </span>
                      <span>·</span>
                      <span
                        className={
                          primarySelected.cohesion === 'STEADY'
                            ? 'text-emerald-400'
                            : primarySelected.cohesion === 'SHAKEN'
                              ? 'text-amber-300'
                              : 'text-red-400'
                        }
                      >
                        {primarySelected.cohesion} ({primarySelected.morale}%)
                      </span>
                      <span>·</span>
                      <span>Ammo {primarySelected.ammo}</span>
                      <span>·</span>
                      <span>Cover: {primarySelected.cover}</span>
                      {primarySelected.kills > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-amber-300">{primarySelected.kills} Kills</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Tactical Order Buttons */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => engine?.setCursorMode('ATTACK_MOVE')}
                    className={`px-2.5 py-1 rounded-xs text-[11px] font-medium border cursor-pointer ${
                      hud.cursorMode === 'ATTACK_MOVE'
                        ? 'bg-orange-500 text-slate-950 border-orange-300'
                        : 'bg-[#151e26] text-slate-200 border-white/15 hover:border-white/35'
                    }`}
                  >
                    Attack Move (A)
                  </button>
                  <button
                    type="button"
                    onClick={() => engine?.setCursorMode('FAST_MOVE')}
                    className={`px-2.5 py-1 rounded-xs text-[11px] font-medium border cursor-pointer ${
                      hud.cursorMode === 'FAST_MOVE'
                        ? 'bg-amber-500 text-slate-950 border-amber-300'
                        : 'bg-[#151e26] text-slate-200 border-white/15 hover:border-white/35'
                    }`}
                  >
                    Fast Road (F)
                  </button>
                  <button
                    type="button"
                    onClick={() => engine?.setCursorMode('REVERSE')}
                    className={`px-2.5 py-1 rounded-xs text-[11px] font-medium border cursor-pointer ${
                      hud.cursorMode === 'REVERSE'
                        ? 'bg-sky-500 text-slate-950 border-sky-300'
                        : 'bg-[#151e26] text-slate-200 border-white/15 hover:border-white/35'
                    }`}
                  >
                    Reverse (R)
                  </button>
                  {anyArtillerySelected && (
                    <button
                      type="button"
                      onClick={() => engine?.setCursorMode('FIRE_POS')}
                      className={`px-2.5 py-1 rounded-xs text-[11px] font-medium border flex items-center gap-1 cursor-pointer ${
                        hud.cursorMode === 'FIRE_POS'
                          ? 'bg-red-500 text-white border-red-300'
                          : 'bg-[#2a1518] text-red-200 border-red-400/50 hover:border-red-400'
                      }`}
                    >
                      <Flame className="w-3 h-3" />
                      Fire Mission (G)
                    </button>
                  )}
                  {anySmokeReady && (
                    <button
                      type="button"
                      onClick={() => engine?.triggerSmokeForSelected()}
                      className="px-2.5 py-1 rounded-xs text-[11px] font-medium border bg-[#151e26] text-slate-200 border-white/15 hover:border-white/35 flex items-center gap-1 cursor-pointer"
                    >
                      <Shield className="w-3 h-3" />
                      Smoke (X)
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => engine?.toggleHoldFireSelected()}
                    className={`px-2.5 py-1 rounded-xs text-[11px] font-medium border cursor-pointer ${
                      primarySelected.holdFire
                        ? 'bg-amber-500/25 text-amber-300 border-amber-400/60'
                        : 'bg-[#151e26] text-slate-300 border-white/15 hover:border-white/35'
                    }`}
                  >
                    {primarySelected.holdFire ? 'Weapons Free' : 'Hold Fire'}
                  </button>
                  <button
                    type="button"
                    onClick={() => engine?.stopSelectedUnits()}
                    className="px-2.5 py-1 rounded-xs text-[11px] font-medium border bg-[#151e26] text-slate-300 border-white/15 hover:border-white/35 cursor-pointer"
                  >
                    Halt
                  </button>
                </div>
              </div>
            )}

            {/* Category Filter Tabs */}
            <div className="flex items-center gap-1 mb-2 overflow-x-auto">
              {DECK_TABS.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-2.5 py-1 rounded-xs text-[11px] font-mono-tabular font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === tab
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-[#151e26] text-slate-300 hover:text-white border border-white/10'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Deployment Cards Strip with NATO Symbols */}
            <div className="flex items-stretch gap-1.5 overflow-x-auto pb-0.5">
              {deck.map((spec) => {
                const hotkey = fullDeck.findIndex((u) => u.id === spec.id) + 1;
                const avail = hud.unitCounts[spec.id] ?? 0;
                const canAfford = hud.commandPoints >= spec.cost && avail > 0;
                const isSelected = hud.activeDeploySpecId === spec.id;

                return (
                  <button
                    key={spec.id}
                    type="button"
                    onClick={() => engine?.selectDeployCard(spec.id)}
                    title={spec.roleDesc}
                    className={`min-w-[126px] text-left p-2 rounded-xs border transition-colors shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400 text-white'
                        : canAfford
                          ? 'bg-[#131b22] border-white/15 hover:border-white/35 text-slate-100'
                          : 'bg-[#0e1318] border-white/5 text-slate-500 opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono-tabular text-slate-400">
                      <span>
                        [{hotkey}] {CATEGORY_LABELS[spec.category]}
                      </span>
                      <span>x{avail}</span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <NatoSymbol
                        category={spec.category}
                        faction={ctx ? 'NATO' : spec.faction}
                        isCommand={spec.isCommand}
                        selected={isSelected}
                        size={22}
                      />
                      <div className="text-xs font-semibold truncate">{spec.shortName}</div>
                    </div>
                    <div className="flex items-center justify-between mt-1.5 text-[11px] font-mono-tabular">
                      <span className={canAfford ? 'text-amber-400 font-semibold' : 'text-slate-500'}>
                        {spec.cost} CP
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {ctx ? ctx.playerShortCode : spec.nationCode}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* VICTORY / DEFEAT DEBRIEF MODAL */}
      {(hud.phase === 'VICTORY' || hud.phase === 'DEFEAT') && (
        <div className="fixed inset-0 z-30 bg-black/75 flex items-center justify-center p-6 pointer-events-auto">
          <div className="bg-[#0b1015] border border-slate-400/25 rounded-sm p-8 max-w-md w-full text-center shadow-2xl">
            <div className="inline-flex items-center justify-center gap-3 mb-4">
              {ctx && pCountryObj ? (
                <FlagSvg country={pCountryObj} className="w-12 h-8" />
              ) : (
                <img
                  src={hud.playerFaction === 'NATO' ? FLAG_NATO : FLAG_USSR}
                  alt={hud.playerFaction}
                  className="w-12 h-8 object-cover rounded-xs border border-white/25"
                />
              )}
              <div className="w-10 h-8 rounded-xs bg-white/5 border border-white/10 flex items-center justify-center">
                <Crosshair
                  className={`w-5 h-5 ${hud.phase === 'VICTORY' ? 'text-emerald-400' : 'text-red-400'}`}
                />
              </div>
            </div>
            <h2 className="font-display text-4xl font-bold uppercase tracking-wide text-white">
              {hud.phase === 'VICTORY' ? 'Sector Secured' : 'Battlegroup Defeated'}
            </h2>
            <p className="text-sm text-slate-300 mt-1.5">
              {hud.phase === 'VICTORY'
                ? `Your forces established decisive territorial control across ${ctx ? ctx.sectorTitle : 'the operational corridor'}.`
                : `Opposing forces broke through the main frontline across ${ctx ? ctx.sectorTitle : 'the corridor'}.`}
            </p>

            <div className="grid grid-cols-4 gap-2 my-6 py-4 border-y border-white/10 font-mono-tabular">
              <div>
                <div className="text-[10px] text-slate-400">Territory</div>
                <div className="text-base font-bold text-sky-400">
                  {hud.playerFaction === 'NATO' ? hud.natoLandPct : hud.pactLandPct}%
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Deployed</div>
                <div className="text-base font-bold text-white">{hud.stats.unitsDeployed}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Destroyed</div>
                <div className="text-base font-bold text-emerald-400">{hud.stats.enemyDestroyed}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Lost</div>
                <div className="text-base font-bold text-red-400">{hud.stats.unitsLost}</div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 flex-wrap">
              {hud.strategicContext ? (
                <button
                  type="button"
                  onClick={() => engine?.requestExitToStrategic()}
                  className="px-5 py-2.5 rounded-sm bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <Globe2 className="w-4 h-4" />
                  Apply Result & Return to World Map
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => engine?.startBattle(hud.playerFaction)}
                  className="px-5 py-2.5 rounded-sm bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm cursor-pointer"
                >
                  Play Again
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  hud.strategicContext
                    ? engine?.startStrategicBattle(hud.strategicContext)
                    : engine?.returnToTitle()
                }
                className="px-5 py-2.5 rounded-sm bg-[#161f28] hover:bg-[#1f2c38] text-slate-200 font-medium text-sm border border-white/15 cursor-pointer"
              >
                {hud.strategicContext ? 'Replay Sector Battle' : 'Switch Faction'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
