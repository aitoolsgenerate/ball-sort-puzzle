import React from 'react';
import {
  ArrowLeft,
  Clock,
  Footprints,
  Infinity as InfinityIcon,
  Layers,
  Play,
  Snowflake,
} from 'lucide-react';
import { GAME_MODES } from '../game/data';
import { GameMode, PlayerProgress } from '../game/types';

interface ModesScreenProps {
  progress: PlayerProgress;
  onSelectMode: (mode: GameMode, level: number) => void;
  onOpenLevels: (mode: GameMode) => void;
  onBack: () => void;
}

const MODE_ICONS: Record<GameMode, React.ComponentType<{ className?: string }>> = {
  classic: Layers,
  time: Clock,
  moves: Footprints,
  christmas: Snowflake,
  relax: InfinityIcon,
};

export const ModesScreen: React.FC<ModesScreenProps> = ({
  progress,
  onSelectMode,
  onOpenLevels,
  onBack,
}) => {
  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col min-h-full">
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to home"
          className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center text-white transition-colors shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Game Modes
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Choose a classic climb, timed sprint, move puzzle, holiday edition, or chill session
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-8">
        {GAME_MODES.map((mode) => {
          const Icon = MODE_ICONS[mode.id];
          const unlocked = progress.unlockedLevels[mode.id] ?? 1;
          const completedCount = Object.keys(progress.levelRecords).filter((k) =>
            k.startsWith(`${mode.id}:`)
          ).length;

          return (
            <div
              key={mode.id}
              className="rounded-3xl border border-white/12 bg-white/6 hover:bg-white/9 transition-all p-5 flex flex-col justify-between shadow-[0_14px_34px_rgba(0,0,0,0.28)]"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-slate-950 shadow-lg shrink-0"
                    style={{ backgroundColor: mode.accent }}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-medium text-slate-300 tabular-nums">
                    {mode.badge} · {completedCount}/500
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold text-white">
                  {mode.name}
                </h2>
                <p className="text-sm text-amber-200/90 font-medium mt-0.5">
                  {mode.tagline}
                </p>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  {mode.description}
                </p>
              </div>

              <div className="flex items-center gap-2.5 mt-6">
                <button
                  type="button"
                  onClick={() => onSelectMode(mode.id, unlocked)}
                  className="flex-1 py-2.5 px-4 rounded-2xl font-display font-bold text-sm text-slate-950 flex items-center justify-center gap-1.5 transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  style={{ backgroundColor: mode.accent }}
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  Play Lv. {unlocked}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLevels(mode.id)}
                  className="py-2.5 px-3.5 rounded-2xl bg-white/10 hover:bg-white/18 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  Levels
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
