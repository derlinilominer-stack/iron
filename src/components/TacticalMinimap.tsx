import React, { useEffect, useRef } from 'react';
import {
  BRIDGE_ZS,
  BUILDING_FOOTPRINTS,
  FOREST_ZONES,
  MAP_HALF_H,
  MAP_HALF_W,
  riverCenterX,
  roadZAtX,
} from '../game/terrain';
import { Faction, MinimapBlip, SectorState, StrategicBattleContext } from '../game/types';

interface TacticalMinimapProps {
  territoryGrid: Int8Array;
  gridCols: number;
  gridRows: number;
  sectors: SectorState[];
  blips: MinimapBlip[];
  cameraRect: { x: number; z: number; w: number; h: number };
  strategicContext?: StrategicBattleContext | null;
  playerFaction?: Faction;
  onJumpCamera: (x: number, z: number) => void;
}

function liftRgb(rgb: [number, number, number]): [number, number, number] {
  const maxC = Math.max(rgb[0], rgb[1], rgb[2], 1);
  const boost = maxC < 155 ? 155 / maxC : 1.0;
  return [
    Math.min(255, Math.round(rgb[0] * boost)),
    Math.min(255, Math.round(rgb[1] * boost)),
    Math.min(255, Math.round(rgb[2] * boost)),
  ];
}

export const TacticalMinimap: React.FC<TacticalMinimapProps> = ({
  territoryGrid,
  gridCols,
  gridRows,
  sectors,
  blips,
  cameraRect,
  strategicContext,
  playerFaction = 'NATO',
  onJumpCamera,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const w = 252;
  const h = 172;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const toMx = (wx: number) => ((wx + MAP_HALF_W) / (MAP_HALF_W * 2)) * w;
    const toMy = (wz: number) => ((wz + MAP_HALF_H) / (MAP_HALF_H * 2)) * h;
    const sx = w / (MAP_HALF_W * 2);
    const sy = h / (MAP_HALF_H * 2);

    const pRgb = strategicContext ? liftRgb(strategicContext.playerColorRgb) : [56, 189, 248];
    const eRgb = strategicContext ? liftRgb(strategicContext.enemyColorRgb) : [239, 68, 68];
    const natoRgb = playerFaction === 'NATO' ? pRgb : eRgb;
    const pactRgb = playerFaction === 'PACT' ? pRgb : eRgb;
    const natoFill = `rgba(${natoRgb[0]}, ${natoRgb[1]}, ${natoRgb[2]}, 0.24)`;
    const pactFill = `rgba(${pactRgb[0]}, ${pactRgb[1]}, ${pactRgb[2]}, 0.24)`;
    const natoStroke = `rgba(${natoRgb[0]}, ${natoRgb[1]}, ${natoRgb[2]}, 0.78)`;
    const pactStroke = `rgba(${pactRgb[0]}, ${pactRgb[1]}, ${pactRgb[2]}, 0.78)`;

    // Base map
    ctx.fillStyle = '#141c17';
    ctx.fillRect(0, 0, w, h);

    // Real-time territory grid ownership overlay
    if (gridCols > 0 && gridRows > 0 && territoryGrid.length === gridCols * gridRows) {
      const cw = w / gridCols;
      const ch = h / gridRows;
      for (let r = 0; r < gridRows; r++) {
        for (let c = 0; c < gridCols; c++) {
          const val = territoryGrid[r * gridCols + c];
          if (val === 1) {
            ctx.fillStyle = natoFill;
            ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
          } else if (val === -1) {
            ctx.fillStyle = pactFill;
            ctx.fillRect(c * cw, r * ch, cw + 0.5, ch + 0.5);
          }
        }
      }

      // Crisp frontline border strokes
      ctx.lineWidth = 1;
      for (let r = 0; r < gridRows; r++) {
        for (let c = 0; c < gridCols; c++) {
          const val = territoryGrid[r * gridCols + c];
          if (val === 0) continue;
          ctx.strokeStyle = val === 1 ? natoStroke : pactStroke;
          const px = c * cw;
          const py = r * ch;
          if (c + 1 < gridCols && territoryGrid[r * gridCols + (c + 1)] !== val) {
            ctx.beginPath();
            ctx.moveTo(px + cw, py);
            ctx.lineTo(px + cw, py + ch);
            ctx.stroke();
          }
          if (r + 1 < gridRows && territoryGrid[(r + 1) * gridCols + c] !== val) {
            ctx.beginPath();
            ctx.moveTo(px, py + ch);
            ctx.lineTo(px + cw, py + ch);
            ctx.stroke();
          }
        }
      }
    }

    // Forests
    ctx.fillStyle = 'rgba(38, 66, 38, 0.78)';
    for (const fz of FOREST_ZONES) {
      ctx.beginPath();
      ctx.arc(toMx(fz.x), toMy(fz.z), fz.radius * sx, 0, Math.PI * 2);
      ctx.fill();
    }

    // Urban zones
    ctx.fillStyle = 'rgba(72, 78, 84, 0.55)';
    ctx.fillRect(toMx(-178), toMy(-136), 224 * sx, 272 * sy);
    ctx.fillRect(toMx(-486), toMy(172), 102 * sx, 100 * sy);
    ctx.fillRect(toMx(386), toMy(-248), 106 * sx, 98 * sy);
    ctx.fillRect(toMx(358), toMy(202), 106 * sx, 96 * sy);
    ctx.fillRect(toMx(242), toMy(-324), 146 * sx, 106 * sy);

    // Airbase Apron & Runway
    ctx.fillStyle = '#383e44';
    ctx.fillRect(toMx(-462), toMy(-348), 296 * sx, 136 * sy);
    ctx.fillStyle = '#1e2226';
    ctx.fillRect(toMx(-446), toMy(-318), 260 * sx, 28 * sy);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(toMx(-430), toMy(-304));
    ctx.lineTo(toMx(-200), toMy(-304));
    ctx.stroke();
    ctx.setLineDash([]);

    // River
    ctx.strokeStyle = '#255b7a';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let wz = -MAP_HALF_H; wz <= MAP_HALF_H; wz += 14) {
      const rx = riverCenterX(wz);
      if (wz === -MAP_HALF_H) ctx.moveTo(toMx(rx), toMy(wz));
      else ctx.lineTo(toMx(rx), toMy(wz));
    }
    ctx.stroke();

    // Road Network
    ctx.strokeStyle = '#687078';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let wx = -MAP_HALF_W; wx <= MAP_HALF_W; wx += 24) {
      const rz = roadZAtX(wx);
      if (wx === -MAP_HALF_W) ctx.moveTo(toMx(wx), toMy(rz));
      else ctx.lineTo(toMx(wx), toMy(rz));
    }
    ctx.stroke();

    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(toMx(-480), toMy(-265));
    ctx.lineTo(toMx(530), toMy(-265));
    ctx.moveTo(toMx(-190), toMy(115));
    ctx.lineTo(toMx(210), toMy(115));
    ctx.moveTo(toMx(-510), toMy(250));
    ctx.lineTo(toMx(510), toMy(250));
    ctx.moveTo(toMx(-76), toMy(-272));
    ctx.lineTo(toMx(-76), toMy(258));
    ctx.moveTo(toMx(-436), toMy(-270));
    ctx.lineTo(toMx(-436), toMy(260));
    ctx.moveTo(toMx(430), toMy(-270));
    ctx.lineTo(toMx(430), toMy(260));
    ctx.stroke();

    // 4 River Bridges
    ctx.fillStyle = '#9aa3aa';
    for (const bz of BRIDGE_ZS) {
      const rx = riverCenterX(bz);
      ctx.fillRect(toMx(rx) - 3.5, toMy(bz) - 1.8, 7, 3.6);
    }

    // Buildings
    ctx.fillStyle = '#94a3b8';
    for (const b of BUILDING_FOOTPRINTS) {
      ctx.fillRect(
        toMx(b.x - b.halfW),
        toMy(b.z - b.halfD),
        Math.max(1.5, b.halfW * 2 * sx),
        Math.max(1.5, b.halfD * 2 * sy),
      );
    }

    // Strategic Sectors
    for (const sec of sectors) {
      const stroke =
        sec.owner === 'NATO'
          ? natoStroke
          : sec.owner === 'PACT'
            ? pactStroke
            : 'rgba(250, 204, 21, 0.72)';
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(toMx(sec.x), toMy(sec.z), sec.radius * sx, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = stroke;
      ctx.fillRect(toMx(sec.x) - 1.5, toMy(sec.z) - 1.5, 3, 3);
    }

    // Unit Blips
    for (const b of blips) {
      const bx = toMx(b.x);
      const by = toMy(b.z);
      ctx.fillStyle = b.selected
        ? '#fde047'
        : b.faction === 'NATO'
          ? `rgb(${natoRgb[0]}, ${natoRgb[1]}, ${natoRgb[2]})`
          : `rgb(${pactRgb[0]}, ${pactRgb[1]}, ${pactRgb[2]})`;
      if (b.category === 'HEL') {
        ctx.beginPath();
        ctx.moveTo(bx, by - 2.4);
        ctx.lineTo(bx + 2.4, by + 2);
        ctx.lineTo(bx - 2.4, by + 2);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(bx - 1.7, by - 1.7, 3.4, 3.4);
      }
    }

    // Camera Viewport Reticle
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
    ctx.lineWidth = 1;
    const cw = cameraRect.w * sx;
    const ch = cameraRect.h * sy;
    ctx.strokeRect(toMx(cameraRect.x) - cw / 2, toMy(cameraRect.z) - ch / 2, cw, ch);
  }, [territoryGrid, gridCols, gridRows, sectors, blips, cameraRect]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const wx = nx * (MAP_HALF_W * 2) - MAP_HALF_W;
    const wz = ny * (MAP_HALF_H * 2) - MAP_HALF_H;
    onJumpCamera(wx, wz);
  };

  return (
    <div className="bg-[#0b1015]/95 border border-slate-400/20 rounded-sm p-1.5 shadow-xl pointer-events-auto">
      <div className="flex items-center justify-between px-1 pb-1 text-[10px] font-mono-tabular text-slate-400 tracking-wider uppercase">
        <span>Tactical Radar</span>
        <span>1400×960m Theater</span>
      </div>
      <canvas
        ref={canvasRef}
        width={w}
        height={h}
        onClick={handleClick}
        className="block rounded-xs cursor-crosshair border border-white/10"
      />
    </div>
  );
};
