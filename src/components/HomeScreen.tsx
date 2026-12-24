import React from 'react';
import {
  Coins,
  Gift,
  Grid2x2,
  Layers,
  Palette,
  Play,
  RotateCcw,
  Settings,
  Star,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getTheme, GAME_MODES } from '../game/data';
import { canClaimDailyReward, getTotalStars } from '../game/storage';
import { GameMode, PlayerProgress } from '../game/types';
import { GlassTube } from './GlassTube';

interface HomeScreenProps {
  progress: PlayerProgress;
  onContinue: () => void;
  onPlayQuick: (mode: GameMode, level: number) => void;
  onOpenLevels: () => void;
  onOpenModes: () => void;
  onOpenShop: () => void;
  onOpenAchievements: () => void;
  onOpenDaily: () => void;
  onOpenSettings: () => void;
  onToggleSound: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  progress,
  onContinue,
  onPlayQuick,
  onOpenLevels,
  onOpenModes,
  onOpenShop,
  onOpenAchievements,
  onOpenDaily,
  onOpenSettings,
  onToggleSound,
}) => {
  const theme = getTheme(progress.activeTheme);
  const totalStars = getTotalStars(progress);
  const dailyReady = canClaimDailyReward(progress);
  const hasSavedBoard = Boolean(progress.savedBoard && progress.savedBoard.moves > 0);
  const continueLabel = hasSavedBoard
    ? `Continue Lv. ${progress.savedBoard!.level}`
    : `Play Level ${progress.unlockedLevels[progress.lastMode] ?? 1}`;
  const continueMode = hasSavedBoard
    ? GAME_MODES.find((m) => m.id === progress.savedBoard!.mode)?.name ?? 'Classic Mode'
    : GAME_MODES.find((m) => m.id === progress.lastMode)?.name ?? 'Classic Mode';

  return (
    <div className="relative z-10 w-full min-h-full flex flex-col max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      {/* Top utility header */}
      <header className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-sm font-display font-bold tabular-nums">
          <div className="flex items-center gap-1.5 text-amber-200">
            <Coins className="w-4 h-4 text-amber-400" />
            <span>{progress.coins.toLocaleString()}</span>
          </div>
          <span className="text-white/25" aria-hidden="true">·</span>
          <div className="flex items-center gap-1.5 text-sky-200">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>{totalStars}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenDaily}
            aria-label="Daily Rewards"
            className={`relative h-10 px-3 rounded-xl border flex items-center gap-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              dailyReady
                ? 'bg-amber-400/20 border-amber-300/70 text-amber-100 hover:bg-amber-400/30'
                : 'bg-white/8 border-white/12 text-slate-200 hover:bg-white/14'
            }`}
          >
            <Gift className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Daily</span>
            {dailyReady && (
              <span className="w-2 h-2 rounded-full bg-amber-300" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={progress.settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="w-10 h-10 rounded-xl bg-white/8 hover:bg-white/16 border border-white/12 flex items-center justify-center text-white transition-colors"
          >
            {progress.settings.soundEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4 text-slate-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="w-10 h-10 rounded-xl bg-white/8 hover:bg-white/16 border border-white/12 flex items-center justify-center text-white transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Hero Area */}
      <main className="flex-1 flex flex-col items-center justify-center py-6 sm:py-10 text-center">
        {/* Live glass tube showcase diorama */}
        <div
          className="flex items-end justify-center gap-3 sm:gap-5 mb-6 pointer-events-none animate-float-slow"
          aria-hidden="true"
        >
          <div className="-rotate-3 translate-y-2 opacity-95">
            <GlassTube
              index={0}
              balls={['red', 'yellow', 'red', 'yellow']}
              ballSize={26}
              tubeStyle={progress.activeTubeStyle}
              ballSkin={progress.activeBallSkin}
              ballShape={progress.settings.ballShape}
              ballPalette={progress.settings.ballPalette}
              customBallColors={progress.settings.customBallColors}
              colorAssist={progress.settings.colorAssist}
              isSelected={false}
              isHintFrom={false}
              isHintTo={false}
              isShaking={false}
              isValidTarget={false}
              onClick={() => {}}
            />
          </div>
          <div className="z-10">
            <GlassTube
              index={1}
              balls={['blue', 'cyan', 'golden', 'rainbow']}
              ballSize={32}
              tubeStyle={progress.activeTubeStyle}
              ballSkin={progress.activeBallSkin}
              ballShape={progress.settings.ballShape}
              ballPalette={progress.settings.ballPalette}
              customBallColors={progress.settings.customBallColors}
              colorAssist={progress.settings.colorAssist}
              isSelected={true}
              isHintFrom={false}
              isHintTo={false}
              isShaking={false}
              isValidTarget={false}
              onClick={() => {}}
            />
          </div>
          <div className="rotate-3 translate-y-2 opacity-95">
            <GlassTube
              index={2}
              balls={['green', 'green', 'green', 'green']}
              ballSize={26}
              tubeStyle={progress.activeTubeStyle}
              ballSkin={progress.activeBallSkin}
              ballShape={progress.settings.ballShape}
              ballPalette={progress.settings.ballPalette}
              customBallColors={progress.settings.customBallColors}
              colorAssist={progress.settings.colorAssist}
              isSelected={false}
              isHintFrom={false}
              isHintTo={false}
              isShaking={false}
              isValidTarget={false}
              onClick={() => {}}
            />
          </div>
        </div>

        {/* Title */}
        <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] text-balance">
          Ball Sort Puzzle
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-md text-balance">
          500 solvable levels · 5 game modes · {theme.name}
        </p>

        {/* Primary Actions */}
        <div className="mt-8 w-full max-w-sm flex flex-col gap-3">
          <button
            type="button"
            onClick={onContinue}
            className="w-full py-4 px-6 rounded-2xl font-display font-bold text-lg text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-300 hover:brightness-105 shadow-[0_12px_32px_rgba(251,191,36,0.35)] flex items-center justify-center gap-2.5 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            {hasSavedBoard ? (
              <RotateCcw className="w-5 h-5" />
            ) : (
              <Play className="w-5 h-5 fill-slate-950" />
            )}
            <span>{continueLabel}</span>
          </button>
          <div className="text-xs text-slate-300/90 -mt-1">
            {continueMode}
          </div>

          <button
            type="button"
            onClick={() =>
              onPlayQuick('classic', progress.unlockedLevels.classic ?? 1)
            }
            className={`w-full py-3 px-6 rounded-2xl font-display font-semibold text-sm text-white bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center gap-2 transition-colors ${
              hasSavedBoard ? '' : 'hidden'
            }`}
          >
            <Play className="w-4 h-4" />
            New Classic Lv. {progress.unlockedLevels.classic ?? 1}
          </button>
        </div>

        {/* Navigation Grid */}
        <div className="mt-8 w-full max-w-xl grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={onOpenModes}
            className="group p-4 rounded-2xl bg-white/7 hover:bg-white/14 border border-white/12 flex flex-col items-center gap-2 transition-all hover:-translate-y-0.5"
          >
            <div className="w-10 h-10 rounded-xl bg-sky-400/20 text-sky-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            <span className="font-display font-semibold text-sm text-white">
              Modes
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenLevels}
            className="group p-4 rounded-2xl bg-white/7 hover:bg-white/14 border border-white/12 flex flex-col items-center gap-2 transition-all hover:-translate-y-0.5"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Grid2x2 className="w-5 h-5" />
            </div>
            <span className="font-display font-semibold text-sm text-white">
              Levels
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenShop}
            className="group p-4 rounded-2xl bg-white/7 hover:bg-white/14 border border-white/12 flex flex-col items-center gap-2 transition-all hover:-translate-y-0.5"
          >
            <div className="w-10 h-10 rounded-xl bg-pink-400/20 text-pink-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Palette className="w-5 h-5" />
            </div>
            <span className="font-display font-semibold text-sm text-white">
              Themes
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenAchievements}
            className="group p-4 rounded-2xl bg-white/7 hover:bg-white/14 border border-white/12 flex flex-col items-center gap-2 transition-all hover:-translate-y-0.5"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Trophy className="w-5 h-5" />
            </div>
            <span className="font-display font-semibold text-sm text-white">
              Badges
            </span>
          </button>
        </div>
      </main>
    </div>
  );
};
