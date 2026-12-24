import React, { useMemo, useState } from 'react';
import { ArrowLeft, Lock, Play, Star } from 'lucide-react';
import { GAME_MODES } from '../game/data';
import { recordKey } from '../game/storage';
import { DifficultyTier, GameMode, PlayerProgress } from '../game/types';

interface LevelSelectScreenProps {
  progress: PlayerProgress;
  selectedMode: GameMode;
  onModeChange: (mode: GameMode) => void;
  onSelectLevel: (level: number, mode: GameMode) => void;
  onBack: () => void;
}

const TIER_RANGES: Array<{ tier: DifficultyTier; start: number; end: number; desc: string }> = [
  { tier: 'Easy', start: 1, end: 10, desc: '3–4 tubes' },
  { tier: 'Normal', start: 11, end: 50, desc: '5–6 colors' },
  { tier: 'Medium', start: 51, end: 100, desc: '7–8 colors' },
  { tier: 'Hard', start: 101, end: 200, desc: '9–10 colors' },
  { tier: 'Expert', start: 201, end: 350, desc: '11–12 colors' },
  { tier: 'Master', start: 351, end: 500, desc: '13–15 colors' },
];

function getInitialTier(unlocked: number): DifficultyTier {
  const match = TIER_RANGES.find((r) => unlocked >= r.start && unlocked <= r.end);
  return match ? match.tier : 'Easy';
}

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({
  progress,
  selectedMode,
  onModeChange,
  onSelectLevel,
  onBack,
}) => {
  const unlocked = progress.unlockedLevels[selectedMode] ?? 1;
  const [activeTier, setActiveTier] = useState<DifficultyTier>(() => getInitialTier(unlocked));

  const tierInfo = useMemo(
    () => TIER_RANGES.find((t) => t.tier === activeTier) ?? TIER_RANGES[0],
    [activeTier]
  );

  const levels = useMemo(() => {
    const arr: number[] = [];
    for (let i = tierInfo.start; i <= tierInfo.end; i++) {
      arr.push(i);
    }
    return arr;
  }, [tierInfo]);

  const completedInMode = useMemo(() => {
    return Object.keys(progress.levelRecords).filter((k) => k.startsWith(`${selectedMode}:`)).length;
  }, [progress.levelRecords, selectedMode]);

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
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
              Select Level
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 tabular-nums">
              {completedInMode} / 500 completed · Unlocked up to {unlocked}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectLevel(unlocked, selectedMode)}
          className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm flex items-center gap-2 shadow-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Play className="w-4 h-4 fill-slate-950" />
          Play Lv. {unlocked}
        </button>
      </div>

      {/* Mode segmented selector */}
      <div className="flex items-center gap-1.5 overflow-x-auto custom-scroll pb-2 mb-4">
        {GAME_MODES.map((m) => {
          const active = selectedMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onModeChange(m.id);
                setActiveTier(getInitialTier(progress.unlockedLevels[m.id] ?? 1));
              }}
              className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 border ${
                active
                  ? 'bg-white text-slate-950 border-white shadow-sm'
                  : 'bg-white/6 hover:bg-white/12 text-slate-200 border-white/10'
              }`}
            >
              {m.name.replace(' Mode', '')}
            </button>
          );
        })}
      </div>

      {/* Difficulty tier tabs */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-5">
        {TIER_RANGES.map((t) => {
          const active = activeTier === t.tier;
          const hasUnlocked = unlocked >= t.start;
          return (
            <button
              key={t.tier}
              type="button"
              onClick={() => setActiveTier(t.tier)}
              className={`px-3 py-2.5 rounded-2xl text-left border transition-colors ${
                active
                  ? 'bg-sky-400/20 border-sky-300/70 text-white'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-display font-semibold text-sm">{t.tier}</span>
                {!hasUnlocked && <Lock className="w-3 h-3 text-slate-400 shrink-0" />}
              </div>
              <div className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                {t.start}–{t.end} · {t.desc}
              </div>
            </button>
          );
        })}
      </div>

      {/* Level grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5 pb-8">
        {levels.map((lvl) => {
          const rec = progress.levelRecords[recordKey(selectedMode, lvl)];
          const isUnlocked = lvl <= unlocked;
          const isCurrent = lvl === unlocked;
          const stars = rec?.stars ?? 0;

          return (
            <button
              key={lvl}
              type="button"
              disabled={!isUnlocked}
              onClick={() => onSelectLevel(lvl, selectedMode)}
              aria-label={`Level ${lvl}${isUnlocked ? `, ${stars} stars` : ', locked'}`}
              className={`relative aspect-square min-h-[58px] rounded-2xl border flex flex-col items-center justify-center transition-all duration-150 ${
                !isUnlocked
                  ? 'bg-slate-900/45 border-white/6 text-slate-500 cursor-not-allowed'
                  : isCurrent
                  ? 'bg-amber-400/20 border-amber-300/80 text-white shadow-[0_0_20px_rgba(251,191,36,0.28)] hover:scale-[1.04]'
                  : stars > 0
                  ? 'bg-white/10 border-emerald-300/35 text-white hover:bg-white/16 hover:scale-[1.04]'
                  : 'bg-white/8 border-white/14 text-slate-100 hover:bg-white/15 hover:scale-[1.04]'
              }`}
            >
              {isUnlocked ? (
                <>
                  <span className="font-display font-bold text-lg tabular-nums leading-none">
                    {lvl}
                  </span>
                  <div className="flex items-center gap-0.5 mt-1.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${
                          s <= stars
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-white/20 fill-white/5'
                        }`}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-slate-500 mb-0.5" />
                  <span className="text-[11px] tabular-nums text-slate-500">{lvl}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
