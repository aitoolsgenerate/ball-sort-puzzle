import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Coins,
  Lightbulb,
  Pause,
  Plus,
  RotateCcw,
  Settings,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GAME_MODES } from '../game/data';
import { canMoveBall, isTubeComplete } from '../game/levels';
import {
  BallColorId,
  BallPaletteId,
  BallShapeId,
  BallSkinId,
  DifficultyTier,
  GameMode,
  HintMove,
  TUBE_CAPACITY,
  TubeState,
  TubeStyleId,
} from '../game/types';
import { Ball } from './Ball';
import { GlassTube } from './GlassTube';

export interface FlyingBallAnim {
  color: BallColorId;
  fromX: number;
  fromY: number;
  peakX: number;
  peakY: number;
  toX: number;
  toY: number;
  toIndex: number;
  fromIndex: number;
  progress: number;
  ballSize: number;
}

interface GameBoardProps {
  level: number;
  mode: GameMode;
  tier: DifficultyTier;
  tubes: TubeState[];
  moves: number;
  score: number;
  moveLimit?: number;
  timeLeft?: number;
  coins: number;
  selectedTube: number | null;
  hint: HintMove | null;
  shakingTube: number | null;
  canUndo: boolean;
  canAddTube: boolean;
  soundEnabled: boolean;
  tubeStyle: TubeStyleId;
  ballSkin: BallSkinId;
  ballShape: BallShapeId;
  ballPalette: BallPaletteId;
  customBallColors: Partial<Record<BallColorId, string>>;
  colorAssist: boolean;
  reducedMotion: boolean;
  landedInfo: { tube: number; slot: number } | null;
  toastMessage: string | null;
  onTubeClick: (index: number, fromRect: DOMRect | null) => void;
  onRegisterTubeRef: (index: number, el: HTMLButtonElement | null) => void;
  onUndo: () => void;
  onRestart: () => void;
  onHint: () => void;
  onAddTube: () => void;
  onPause: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  flyingBall: FlyingBallAnim | null;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  level,
  mode,
  tier,
  tubes,
  moves,
  score,
  moveLimit,
  timeLeft,
  coins,
  selectedTube,
  hint,
  shakingTube,
  canUndo,
  canAddTube,
  soundEnabled,
  tubeStyle,
  ballSkin,
  ballShape,
  ballPalette,
  customBallColors,
  colorAssist,
  landedInfo,
  toastMessage,
  onTubeClick,
  onRegisterTubeRef,
  onUndo,
  onRestart,
  onHint,
  onAddTube,
  onPause,
  onToggleSound,
  onOpenSettings,
  flyingBall,
}) => {
  const localRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const modeDef = GAME_MODES.find((m) => m.id === mode) ?? GAME_MODES[0];

  // Smart responsive sizing & row splitting so 3..17 tubes always fit comfortably with zero overflow
  const { rows, ballSize, rowGap, colGap } = useMemo(() => {
    const total = tubes.length;
    const isMobile = viewport.w < 640;
    const availW = Math.min(viewport.w - (isMobile ? 24 : 56), 1120);
    const availH = Math.max(300, viewport.h - (isMobile ? 210 : 225));

    // Choose crisp balanced rows
    let numRows = 1;
    if (total <= 5) numRows = 1;
    else if (total <= 10) numRows = isMobile ? 2 : total <= 7 ? 1 : 2;
    else if (total <= 14) numRows = isMobile ? 3 : 2;
    else numRows = isMobile ? 3 : 2;

    const maxCols = Math.ceil(total / numRows);
    const colGapVal = isMobile ? 6 : 16;
    const rowGapVal = numRows >= 3 ? 6 : isMobile ? 12 : 18;

    // Width constraint: tube outer width ~= ballSize * 1.56 + 6
    const maxBallW = (availW - colGapVal * (maxCols - 1)) / maxCols;
    const ballFromWidth = Math.floor((maxBallW - 6) / 1.56);

    // Height constraint: each tube button ~= ballSize * 5.65 + 24
    const maxRowH = (availH - rowGapVal * (numRows - 1)) / numRows;
    const ballFromHeight = Math.floor((maxRowH - 28) / 5.75);

    const computedBall = Math.max(
      isMobile ? 24 : 30,
      Math.min(isMobile ? 42 : 48, Math.min(ballFromWidth, ballFromHeight))
    );

    const splitRows: Array<Array<{ index: number; balls: TubeState }>> = [];
    if (numRows === 1) {
      splitRows.push(tubes.map((balls, index) => ({ index, balls })));
    } else {
      const base = Math.floor(total / numRows);
      const extra = total % numRows;
      let cursor = 0;
      for (let r = 0; r < numRows; r++) {
        // Put the larger row on top for a balanced pyramid silhouette
        const count = base + (r < extra ? 1 : 0);
        splitRows.push(
          tubes.slice(cursor, cursor + count).map((balls, offset) => ({
            index: cursor + offset,
            balls,
          }))
        );
        cursor += count;
      }
    }

    return {
      rows: splitRows,
      ballSize: computedBall,
      rowGap: rowGapVal,
      colGap: colGapVal,
    };
  }, [tubes, viewport]);

  const completedCount = tubes.filter((t) => isTubeComplete(t)).length;
  const totalColoredTubes = tubes.filter((t) => t.length > 0).length
    ? new Set(tubes.flat()).size
    : 0;

  const isTimeUrgent = mode === 'time' && typeof timeLeft === 'number' && timeLeft <= 15;
  const movesRemaining =
    mode === 'moves' && typeof moveLimit === 'number' ? Math.max(0, moveLimit - moves) : null;
  const isMovesUrgent = movesRemaining !== null && movesRemaining <= 5;

  const formatTime = (secs: number) => {
    const m = Math.floor(Math.max(0, secs) / 60);
    const s = Math.max(0, secs) % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="relative z-10 w-full h-full min-h-screen flex flex-col justify-between overflow-x-hidden">
      {/* Top Game HUD */}
      <header className="w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3 sm:pt-4 pb-2 flex items-center justify-between gap-2">
        {/* Left: Pause + Level Title */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onPause}
            aria-label="Pause game"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center text-white transition-colors shrink-0"
          >
            <Pause className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-lg sm:text-xl text-white leading-none whitespace-nowrap">
                Level {level}
              </h1>
              <span className="hidden sm:inline text-xs font-medium text-slate-300 whitespace-nowrap">
                · {tier}
              </span>
            </div>
            <div className="text-[11px] sm:text-xs text-slate-300 truncate mt-0.5 tabular-nums">
              {modeDef.name.replace(' Mode', '')} · {completedCount}/{totalColoredTubes} sorted
            </div>
          </div>
        </div>

        {/* Center: Clean unboxed metrics */}
        <div className="hidden md:flex items-center gap-5 px-4 py-2 rounded-2xl bg-white/6 border border-white/10 tabular-nums">
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Score</div>
            <div className="font-display font-bold text-base text-white leading-tight">
              {score.toLocaleString()}
            </div>
          </div>
          <div className="w-px h-7 bg-white/12" aria-hidden="true" />
          <div className="text-center">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              {movesRemaining !== null ? 'Moves Left' : 'Moves'}
            </div>
            <div
              className={`font-display font-bold text-base leading-tight ${
                isMovesUrgent ? 'text-rose-400' : 'text-white'
              }`}
            >
              {movesRemaining !== null ? movesRemaining : moves}
            </div>
          </div>
          {mode === 'time' && typeof timeLeft === 'number' && (
            <>
              <div className="w-px h-7 bg-white/12" aria-hidden="true" />
              <div className="text-center">
                <div className="text-[10px] uppercase tracking-wider text-slate-400">Time</div>
                <div
                  className={`font-display font-bold text-base leading-tight flex items-center gap-1 ${
                    isTimeUrgent ? 'text-rose-400' : 'text-amber-300'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  {formatTime(timeLeft)}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Right: Coins, Sound, Settings */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-400/15 border border-amber-300/30 text-amber-200 font-display font-bold text-xs tabular-nums">
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            {coins}
          </div>
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center text-white transition-colors"
          >
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open settings"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 flex items-center justify-center text-white transition-colors"
          >
            <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </header>

      {/* Mobile compact metrics row */}
      <div className="flex md:hidden items-center justify-center gap-4 px-4 pb-1 text-xs tabular-nums">
        <span className="text-slate-300">
          Score <strong className="text-white font-display ml-0.5">{score}</strong>
        </span>
        <span className="text-white/25" aria-hidden="true">·</span>
        <span className={isMovesUrgent ? 'text-rose-400 font-semibold' : 'text-slate-300'}>
          {movesRemaining !== null ? 'Left ' : 'Moves '}
          <strong className={`${isMovesUrgent ? 'text-rose-300' : 'text-white'} font-display ml-0.5`}>
            {movesRemaining !== null ? movesRemaining : moves}
          </strong>
        </span>
        {mode === 'time' && typeof timeLeft === 'number' && (
          <>
            <span className="text-white/25" aria-hidden="true">·</span>
            <span className={isTimeUrgent ? 'text-rose-400 font-bold' : 'text-amber-300 font-semibold'}>
              {formatTime(timeLeft)}
            </span>
          </>
        )}
      </div>

      {/* Center Tube Arena */}
      <main className="relative flex-1 flex flex-col items-center justify-center px-2 sm:px-6 py-2">
        {/* Subtle feedback toast */}
        {toastMessage && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full bg-slate-900/90 border border-white/20 text-xs font-medium text-white shadow-lg animate-pop-in pointer-events-none whitespace-nowrap">
            {toastMessage}
          </div>
        )}

        <div
          className="flex flex-col items-center justify-center"
          style={{ gap: `${rowGap}px` }}
        >
          {rows.map((row, rIdx) => (
            <div
              key={`row-${rIdx}`}
              className="flex items-end justify-center"
              style={{ gap: `${colGap}px` }}
            >
              {row.map(({ index, balls }) => {
                const isSelected = selectedTube === index;
                const isValidTarget =
                  selectedTube !== null &&
                  selectedTube !== index &&
                  canMoveBall(tubes, selectedTube, index);
                const hiddenTopBall =
                  flyingBall !== null && flyingBall.fromIndex === index;

                return (
                  <GlassTube
                    key={`tube-${index}`}
                    index={index}
                    balls={balls}
                    ballSize={ballSize}
                    tubeStyle={tubeStyle}
                    ballSkin={ballSkin}
                    ballShape={ballShape}
                    ballPalette={ballPalette}
                    customBallColors={customBallColors}
                    colorAssist={colorAssist}
                    isSelected={isSelected}
                    isHintFrom={hint?.from === index}
                    isHintTo={hint?.to === index}
                    isShaking={shakingTube === index}
                    isValidTarget={isValidTarget}
                    hiddenTopBall={hiddenTopBall}
                    landedSlot={landedInfo?.tube === index ? landedInfo.slot : null}
                    onClick={(idx) => onTubeClick(idx, localRefs.current[idx]?.getBoundingClientRect() ?? null)}
                    tubeRef={(el) => {
                      localRefs.current[index] = el;
                      onRegisterTubeRef(index, el);
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Helpful tiny rule cue on Level 1 */}
        {level === 1 && moves === 0 && (
          <p className="mt-4 text-xs sm:text-sm text-slate-300/90 text-center max-w-sm">
            Tap a tube to pick up its top ball, then tap another tube with the same top color or an empty tube.
          </p>
        )}
      </main>

      {/* Bottom Controls Toolbar */}
      <footer className="w-full max-w-xl mx-auto px-3 sm:px-6 pb-4 sm:pb-6 pt-2">
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="h-14 sm:h-15 rounded-2xl bg-white/8 hover:bg-white/15 border border-white/12 flex flex-col items-center justify-center gap-1 text-white transition-all active:scale-95"
          >
            <RotateCcw className="w-5 h-5 text-slate-200" />
            <span className="text-[11px] font-semibold text-slate-200">Restart</span>
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className={`h-14 sm:h-15 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
              canUndo
                ? 'bg-white/8 hover:bg-white/15 border-white/12 text-white active:scale-95'
                : 'bg-white/3 border-white/6 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Undo2 className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Undo</span>
          </button>

          <button
            type="button"
            onClick={onHint}
            className="h-14 sm:h-15 rounded-2xl bg-sky-400/16 hover:bg-sky-400/26 border border-sky-300/35 flex flex-col items-center justify-center gap-1 text-sky-100 transition-all active:scale-95"
          >
            <Lightbulb className="w-5 h-5 text-amber-300" />
            <span className="text-[11px] font-semibold">Hint</span>
          </button>

          <button
            type="button"
            onClick={onAddTube}
            disabled={!canAddTube}
            className={`h-14 sm:h-15 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
              canAddTube
                ? 'bg-emerald-400/16 hover:bg-emerald-400/26 border-emerald-300/35 text-emerald-100 active:scale-95'
                : 'bg-white/3 border-white/6 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Plus className="w-5 h-5" />
            <span className="text-[11px] font-semibold whitespace-nowrap">
              {canAddTube ? 'Add Tube' : 'Added'}
            </span>
          </button>
        </div>

        {/* Keep unused constant lint-clean */}
        <span className="sr-only">Capacity {TUBE_CAPACITY} balls per tube</span>
      </footer>

      {/* Parabolic Flying Ball Overlay */}
      {flyingBall && (() => {
        // Quadratic Bezier interpolation: P(t) = (1-t)^2 P0 + 2(1-t)t P1 + t^2 P2
        const t = flyingBall.progress;
        const u = 1 - t;
        const x =
          u * u * flyingBall.fromX +
          2 * u * t * flyingBall.peakX +
          t * t * flyingBall.toX;
        const y =
          u * u * flyingBall.fromY +
          2 * u * t * flyingBall.peakY +
          t * t * flyingBall.toY;
        const half = flyingBall.ballSize / 2;

        return (
          <div
            className="fixed z-50 pointer-events-none"
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${x - half}px, ${y - half}px, 0) scale(${
                1 + Math.sin(t * Math.PI) * 0.08
              })`,
            }}
          >
            <Ball
              color={flyingBall.color}
              size={flyingBall.ballSize}
              skin={ballSkin}
              shape={ballShape}
              palette={ballPalette}
              customColors={customBallColors}
              colorAssist={colorAssist}
              isSelected
            />
          </div>
        );
      })()}
    </div>
  );
};
