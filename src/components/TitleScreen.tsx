import React, { useEffect } from 'react';
import { Faction } from '../game/types';

const FLAG_USSR = '/assets/aistudio/t_l_chargement__5__6d3944d8.png';
const FLAG_NATO = '/assets/aistudio/t_l_chargement__2__002a7747.png';
const FLAG_UN = '/assets/aistudio/t_l_chargement__3__579acb0d.png';

interface TitleScreenProps {
  selectedFaction: Faction;
  onSelectFaction: (f: Faction) => void;
  onStart: () => void;
  onBackToGrandStrategy?: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedFaction,
  onSelectFaction,
  onStart,
  onBackToGrandStrategy,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-8 md:p-12 bg-gradient-to-r from-[#090d10]/92 via-[#090d10]/45 to-transparent">
      {/* Top Theater Tag with UN Buffer Mandate Flag */}
      <div className="flex items-center gap-3 text-xs font-mono-tabular text-slate-200 tracking-wider">
        <img
          src={FLAG_UN}
          alt="UN Buffer Sector"
          className="w-6 h-4 object-cover rounded-[1px] border border-sky-300/40"
        />
        <span>UN DEMILITARIZED BUFFER</span>
        <span aria-hidden="true">·</span>
        <span>SECTOR NEUSTADT (1400×960m)</span>
        <span aria-hidden="true">·</span>
        <span>AUGUST 1989</span>
      </div>

      {/* Left-Anchored Tactical Command Lockup */}
      <div className="max-w-xl pointer-events-auto my-auto">
        <div className="flex items-center gap-4 mb-4">
          <svg
            width="46"
            height="46"
            viewBox="0 0 46 46"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="2"
              y="2"
              width="42"
              height="42"
              rx="3"
              stroke="#e2e8f0"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <path d="M9 31L23 13L37 31H9Z" stroke="#38bdf8" strokeWidth="2" />
            <circle cx="23" cy="24" r="3" fill="#f59e0b" />
            <line x1="23" y1="6" x2="23" y2="12" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="6" y1="23" x2="12" y2="23" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="34" y1="23" x2="40" y2="23" stroke="#e2e8f0" strokeWidth="1.5" />
          </svg>
          <div>
            <h1 className="font-display text-5xl md:text-6xl font-bold tracking-tight text-white leading-none uppercase">
              Iron Corridor ’89
            </h1>
            <p className="text-sm text-slate-300 mt-1.5">
              Combined-arms tactical command across Fliegerhorst Airbase, Neustadt City, rural villages, and a live frontline territory map.
            </p>
          </div>
        </div>

        {/* Faction Battlegroup Selector with Authentic NATO & USSR Flags */}
        <div className="mt-8">
          <div className="text-xs font-mono-tabular uppercase tracking-wider text-slate-400 mb-2.5">
            Select Battlegroup
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onSelectFaction('NATO')}
              className={`text-left p-4 rounded-sm border transition-colors cursor-pointer ${
                selectedFaction === 'NATO'
                  ? 'bg-[#0e2233] border-sky-400 text-white'
                  : 'bg-[#0b1015]/92 border-slate-400/20 text-slate-300 hover:border-slate-400/45'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <img
                    src={FLAG_NATO}
                    alt="NATO Flag"
                    className="w-7 h-4.5 object-cover rounded-[1px] border border-white/25 shrink-0"
                  />
                  <span className="font-display text-xl font-bold tracking-wide text-sky-400">
                    NATO COALITION
                  </span>
                </div>
                <span className="text-[10px] font-mono-tabular text-slate-400">US / FRG</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                M1A1 Abrams, Leopard 2A4, Bradley CFV, M109 Paladin, AH-64 Apache.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onSelectFaction('PACT')}
              className={`text-left p-4 rounded-sm border transition-colors cursor-pointer ${
                selectedFaction === 'PACT'
                  ? 'bg-[#2c1215] border-red-400 text-white'
                  : 'bg-[#0b1015]/92 border-slate-400/20 text-slate-300 hover:border-slate-400/45'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <img
                    src={FLAG_USSR}
                    alt="USSR Flag"
                    className="w-7 h-4.5 object-cover rounded-[1px] border border-white/25 shrink-0"
                  />
                  <span className="font-display text-xl font-bold tracking-wide text-red-400">
                    WARSAW PACT
                  </span>
                </div>
                <span className="text-[10px] font-mono-tabular text-slate-400">USSR</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                T-80BV Guards, T-72B1, BMP-2, BRDM-2, 2S3M Akatsiya, Mi-24V Hind.
              </p>
            </button>
          </div>
        </div>

        {/* Primary Launch Action */}
        <div className="mt-6 flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={onStart}
            className="px-7 py-3 rounded-sm bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm tracking-wide transition-colors cursor-pointer"
          >
            Deploy Command
          </button>
          {onBackToGrandStrategy && (
            <button
              type="button"
              onClick={onBackToGrandStrategy}
              className="px-4 py-3 rounded-sm bg-[#161f28] hover:bg-[#1f2c38] text-slate-200 font-medium text-sm border border-white/15 cursor-pointer"
            >
              Back to Grand Strategy
            </button>
          )}
          <span className="text-xs text-slate-400">Press Enter to launch skirmish</span>
        </div>
      </div>

      {/* Single Flat Control-Hint Line */}
      <div className="text-xs font-mono-tabular text-slate-300/90">
        WASD Pan · Scroll Zoom · Drag Box Select · Right-Click Move / Attack · 1-9 Deploy · G Artillery · X Smoke · H Deck · Space Pause
      </div>
    </div>
  );
};
