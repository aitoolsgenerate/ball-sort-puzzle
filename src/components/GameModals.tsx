import React from 'react';
import {
  ArrowRight,
  Check,
  Coins,
  Gift,
  Home,
  Play,
  Plus,
  RotateCcw,
  Star,
  Undo2,
  Volume2,
} from 'lucide-react';
import { DAILY_REWARDS } from '../game/data';
import { PlayerProgress } from '../game/types';
import { ModalShell } from './ModalShell';

/* ---------------- PAUSE MODAL ---------------- */
interface PauseModalProps {
  level: number;
  modeName: string;
  onResume: () => void;
  onRestart: () => void;
  onHome: () => void;
  onOpenSettings: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  level,
  modeName,
  onResume,
  onRestart,
  onHome,
  onOpenSettings,
}) => {
  return (
    <ModalShell
      title="Game Paused"
      subtitle={`${modeName} · Level ${level}`}
      onClose={onResume}
      maxWidthClass="max-w-sm"
    >
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onResume}
          className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 transition-colors shadow-lg"
        >
          <Play className="w-5 h-5 fill-slate-950" />
          Resume Game
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/18 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Restart Level
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/18 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <Volume2 className="w-4 h-4" />
          Settings & Audio
        </button>
        <button
          type="button"
          onClick={onHome}
          className="w-full py-3 rounded-2xl bg-white/5 hover:bg-white/12 text-slate-200 font-semibold text-sm flex items-center justify-center gap-2 transition-colors border border-white/10"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </button>
      </div>
    </ModalShell>
  );
};


/* ---------------- DAILY REWARD MODAL ---------------- */
interface DailyRewardModalProps {
  progress: PlayerProgress;
  canClaim: boolean;
  nextDay: number;
  onClaim: () => void;
  onClose: () => void;
}

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  canClaim,
  nextDay,
  onClaim,
  onClose,
}) => {
  return (
    <ModalShell
      title="Daily Rewards"
      subtitle="Return each day to collect bigger coin bonuses"
      onClose={onClose}
      maxWidthClass="max-w-lg"
    >
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 mb-5">
        {DAILY_REWARDS.map((r) => {
          const claimed = canClaim ? r.day < nextDay : r.day <= nextDay;
          const isToday = canClaim && r.day === nextDay;
          return (
            <div
              key={r.day}
              className={`rounded-2xl p-3 border text-center flex flex-col items-center justify-center ${
                r.day === 7 ? 'col-span-3 sm:col-span-2' : ''
              } ${
                isToday
                  ? 'bg-amber-400/20 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.28)]'
                  : claimed
                  ? 'bg-emerald-500/12 border-emerald-400/35'
                  : 'bg-white/6 border-white/10'
              }`}
            >
              <div className="text-[11px] font-semibold text-slate-300">
                Day {r.day}
              </div>
              <div className="my-2">
                {claimed ? (
                  <div className="w-8 h-8 rounded-full bg-emerald-400 text-slate-950 flex items-center justify-center mx-auto">
                    <Check className="w-4 h-4" strokeWidth={3} />
                  </div>
                ) : (
                  <Gift
                    className={`w-7 h-7 mx-auto ${
                      isToday ? 'text-amber-300' : 'text-slate-400'
                    }`}
                  />
                )}
              </div>
              <div className="font-display font-bold text-sm text-amber-200 tabular-nums">
                +{r.coins}
              </div>
            </div>
          );
        })}
      </div>

      {canClaim ? (
        <button
          type="button"
          onClick={onClaim}
          className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 shadow-lg transition-colors"
        >
          <Coins className="w-5 h-5" />
          Claim Day {nextDay} Reward (+{DAILY_REWARDS[nextDay - 1].coins})
        </button>
      ) : (
        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-white/12 hover:bg-white/20 text-white font-semibold text-sm transition-colors"
        >
          Already Claimed Today · Come Back Tomorrow
        </button>
      )}
    </ModalShell>
  );
};

/* ---------------- WINNING MODAL ---------------- */
interface WinModalProps {
  level: number;
  modeName: string;
  stars: number;
  moves: number;
  score: number;
  coinsEarned: number;
  elapsedSeconds: number;
  isLastLevel: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
  onHome: () => void;
}

export const WinModal: React.FC<WinModalProps> = ({
  level,
  modeName,
  stars,
  moves,
  score,
  coinsEarned,
  elapsedSeconds,
  isLastLevel,
  onNextLevel,
  onReplay,
  onHome,
}) => {
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const timeFormatted = `${mins}:${String(secs).padStart(2, '0')}`;

  return (
    <ModalShell
      title="Level Completed!"
      subtitle={`${modeName} · Level ${level}`}
      maxWidthClass="max-w-sm"
    >
      <div className="flex flex-col items-center text-center">
        {/* Animated stars */}
        <div className="flex items-end justify-center gap-3 my-2">
          {[1, 2, 3].map((s) => {
            const earned = s <= stars;
            const isMiddle = s === 2;
            return (
              <div
                key={s}
                className={earned ? 'animate-star-pop' : ''}
                style={{ animationDelay: `${s * 140}ms` }}
              >
                <Star
                  className={`${isMiddle ? 'w-14 h-14 -translate-y-2' : 'w-11 h-11'} ${
                    earned
                      ? 'text-amber-400 fill-amber-400 drop-shadow-[0_0_16px_rgba(251,191,36,0.75)]'
                      : 'text-white/15 fill-white/5'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Reward coins */}
        <div className="mt-3 mb-5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/18 border border-amber-300/45 text-amber-200 font-display font-bold tabular-nums">
          <Coins className="w-4 h-4 text-amber-400" />
          +{coinsEarned} Coins Earned
        </div>

        {/* Stats summary */}
        <div className="grid grid-cols-3 gap-2 w-full mb-6">
          <div className="rounded-2xl bg-white/6 border border-white/10 p-3">
            <div className="text-[11px] text-slate-400">Score</div>
            <div className="font-display font-bold text-lg text-white tabular-nums">
              {score.toLocaleString()}
            </div>
          </div>
          <div className="rounded-2xl bg-white/6 border border-white/10 p-3">
            <div className="text-[11px] text-slate-400">Moves</div>
            <div className="font-display font-bold text-lg text-white tabular-nums">
              {moves}
            </div>
          </div>
          <div className="rounded-2xl bg-white/6 border border-white/10 p-3">
            <div className="text-[11px] text-slate-400">Time</div>
            <div className="font-display font-bold text-lg text-white tabular-nums">
              {timeFormatted}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2.5 w-full">
          {!isLastLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 shadow-lg transition-colors"
            >
              Next Level
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="py-3 rounded-2xl bg-white/10 hover:bg-white/18 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Replay
            </button>
            <button
              type="button"
              onClick={onHome}
              className="py-3 rounded-2xl bg-white/10 hover:bg-white/18 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Home className="w-4 h-4" />
              Home
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

/* ---------------- FAIL / STUCK MODAL ---------------- */
interface EndModalProps {
  reason: 'time' | 'moves' | 'stuck';
  canAddTube: boolean;
  canUndo: boolean;
  onAddTube: () => void;
  onUndo: () => void;
  onRestart: () => void;
  onHome: () => void;
}

export const EndModal: React.FC<EndModalProps> = ({
  reason,
  canAddTube,
  canUndo,
  onAddTube,
  onUndo,
  onRestart,
  onHome,
}) => {
  const title =
    reason === 'time'
      ? "Time's Up"
      : reason === 'moves'
      ? 'Out of Moves'
      : 'No Moves Left';
  const subtitle =
    reason === 'time'
      ? 'The countdown reached zero before sorting finished.'
      : reason === 'moves'
      ? 'You reached the move limit for this puzzle.'
      : 'Add an extra tube or undo a step to keep going.';

  return (
    <ModalShell title={title} subtitle={subtitle} maxWidthClass="max-w-sm">
      <div className="flex flex-col gap-2.5">
        {reason === 'stuck' && canAddTube && (
          <button
            type="button"
            onClick={onAddTube}
            className="w-full py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Add Extra Tube
          </button>
        )}
        {reason === 'stuck' && canUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="w-full py-3 rounded-2xl bg-sky-400/20 hover:bg-sky-400/30 border border-sky-300/40 text-sky-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Undo2 className="w-4 h-4" />
            Undo Last Move
          </button>
        )}
        <button
          type="button"
          onClick={onRestart}
          className="w-full py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-base flex items-center justify-center gap-2 transition-colors"
        >
          <RotateCcw className="w-5 h-5" />
          Try Again
        </button>
        <button
          type="button"
          onClick={onHome}
          className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/18 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </button>
      </div>
    </ModalShell>
  );
};
