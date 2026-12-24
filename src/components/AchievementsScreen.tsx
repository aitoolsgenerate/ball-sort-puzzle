import React from 'react';
import {
  ArrowLeft,
  Award,
  Brain,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  Flame,
  Gift,
  Medal,
  Palette,
  Sparkles,
  Star,
  Trophy,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../game/data';
import { getTotalStars } from '../game/storage';
import { PlayerProgress } from '../game/types';

interface AchievementsScreenProps {
  progress: PlayerProgress;
  onBack: () => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles,
  trophy: Trophy,
  star: Star,
  crown: Crown,
  medal: Medal,
  award: Award,
  zap: Zap,
  gift: Gift,
  flame: Flame,
  brain: Brain,
  compass: Compass,
  palette: Palette,
};

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({
  progress,
  onBack,
}) => {
  const totalStars = getTotalStars(progress);
  const unlockedCount = progress.unlockedAchievements.length;

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-col min-h-full">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 mb-6">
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
              Achievements
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 tabular-nums">
              {unlockedCount} of {ACHIEVEMENTS.length} badges unlocked
            </p>
          </div>
        </div>
      </div>

      {/* Clean unboxed summary stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="rounded-2xl bg-white/6 border border-white/10 p-4">
          <div className="text-xs text-slate-300">Total Wins</div>
          <div className="font-display text-2xl font-bold text-white tabular-nums mt-0.5">
            {progress.stats.totalWins}
          </div>
        </div>
        <div className="rounded-2xl bg-white/6 border border-white/10 p-4">
          <div className="text-xs text-slate-300">Total Stars</div>
          <div className="font-display text-2xl font-bold text-amber-300 tabular-nums mt-0.5">
            {totalStars}
          </div>
        </div>
        <div className="rounded-2xl bg-white/6 border border-white/10 p-4">
          <div className="text-xs text-slate-300">Best Streak</div>
          <div className="font-display text-2xl font-bold text-orange-300 tabular-nums mt-0.5">
            {progress.stats.maxStreak}
          </div>
        </div>
        <div className="rounded-2xl bg-white/6 border border-white/10 p-4">
          <div className="text-xs text-slate-300">Classic Reach</div>
          <div className="font-display text-2xl font-bold text-sky-300 tabular-nums mt-0.5">
            Lv. {progress.unlockedLevels.classic}
          </div>
        </div>
      </div>

      {/* Achievement badges grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pb-8">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = progress.unlockedAchievements.includes(ach.id);
          const Icon = ICON_MAP[ach.icon] ?? Trophy;

          return (
            <div
              key={ach.id}
              className={`rounded-2xl border p-4 flex items-start gap-3.5 transition-all ${
                unlocked
                  ? 'bg-amber-400/10 border-amber-300/45 text-white'
                  : 'bg-white/4 border-white/10 text-slate-300'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                  unlocked
                    ? 'bg-amber-400 text-slate-950 shadow-[0_0_16px_rgba(251,191,36,0.45)]'
                    : 'bg-white/8 text-slate-400'
                }`}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-base truncate text-white">
                    {ach.title}
                  </h3>
                  {unlocked && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                  {ach.description}
                </p>
                <div className="flex items-center gap-1.5 text-xs font-medium mt-2 text-amber-300 tabular-nums">
                  <Coins className="w-3.5 h-3.5" />
                  <span>{unlocked ? 'Reward claimed' : `+${ach.rewardCoins} coins`}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
