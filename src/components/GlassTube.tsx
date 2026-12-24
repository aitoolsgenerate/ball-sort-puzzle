import React from 'react';
import { ArrowDown, Check, Sparkles } from 'lucide-react';
import { resolveBallColor } from '../game/customization';
import { isTubeComplete } from '../game/levels';
import {
  BallColorId,
  BallPaletteId,
  BallShapeId,
  BallSkinId,
  TUBE_CAPACITY,
  TubeState,
  TubeStyleId,
} from '../game/types';
import { Ball } from './Ball';

interface GlassTubeProps {
  index: number;
  balls: TubeState;
  ballSize: number;
  tubeStyle: TubeStyleId;
  ballSkin: BallSkinId;
  ballShape?: BallShapeId;
  ballPalette?: BallPaletteId;
  customBallColors?: Partial<Record<BallColorId, string>>;
  colorAssist: boolean;
  isSelected: boolean;
  isHintFrom: boolean;
  isHintTo: boolean;
  isShaking: boolean;
  isValidTarget: boolean;
  hiddenTopBall?: boolean;
  landedSlot?: number | null;
  onClick: (index: number) => void;
  tubeRef?: (el: HTMLButtonElement | null) => void;
}

const STYLE_CONFIG: Record<
  TubeStyleId,
  {
    bodyBg: string;
    borderColor: string;
    rimBg: string;
    rimBorder: string;
    baseGlow: string;
    highlightOpacity: number;
  }
> = {
  crystal: {
    bodyBg: 'linear-gradient(90deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.04) 24%, rgba(255,255,255,0.02) 72%, rgba(255,255,255,0.14) 100%)',
    borderColor: 'rgba(255, 255, 255, 0.42)',
    rimBg: 'linear-gradient(90deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.14) 50%, rgba(255,255,255,0.36) 100%)',
    rimBorder: 'rgba(255, 255, 255, 0.58)',
    baseGlow: 'rgba(255, 255, 255, 0.25)',
    highlightOpacity: 0.55,
  },
  frosted: {
    bodyBg: 'linear-gradient(90deg, rgba(241,245,249,0.28) 0%, rgba(226,232,240,0.12) 50%, rgba(241,245,249,0.26) 100%)',
    borderColor: 'rgba(226, 232, 240, 0.55)',
    rimBg: 'linear-gradient(90deg, rgba(248,250,252,0.48) 0%, rgba(203,213,225,0.24) 50%, rgba(248,250,252,0.48) 100%)',
    rimBorder: 'rgba(248, 250, 252, 0.65)',
    baseGlow: 'rgba(226, 232, 240, 0.3)',
    highlightOpacity: 0.35,
  },
  ice: {
    bodyBg: 'linear-gradient(90deg, rgba(165,243,252,0.24) 0%, rgba(56,189,248,0.06) 50%, rgba(165,243,252,0.22) 100%)',
    borderColor: 'rgba(125, 211, 252, 0.65)',
    rimBg: 'linear-gradient(90deg, rgba(207,250,254,0.6) 0%, rgba(125,211,252,0.22) 50%, rgba(207,250,254,0.6) 100%)',
    rimBorder: 'rgba(186, 230, 253, 0.85)',
    baseGlow: 'rgba(56, 189, 248, 0.45)',
    highlightOpacity: 0.7,
  },
  neon: {
    bodyBg: 'linear-gradient(90deg, rgba(34,211,238,0.18) 0%, rgba(15,23,42,0.22) 50%, rgba(232,121,249,0.18) 100%)',
    borderColor: 'rgba(34, 211, 238, 0.78)',
    rimBg: 'linear-gradient(90deg, rgba(34,211,238,0.55) 0%, rgba(168,85,247,0.32) 50%, rgba(244,63,94,0.5) 100%)',
    rimBorder: 'rgba(103, 232, 249, 0.9)',
    baseGlow: 'rgba(34, 211, 238, 0.55)',
    highlightOpacity: 0.6,
  },
  candy: {
    bodyBg: 'linear-gradient(90deg, rgba(244,114,182,0.24) 0%, rgba(254,240,138,0.08) 50%, rgba(244,114,182,0.24) 100%)',
    borderColor: 'rgba(249, 168, 212, 0.72)',
    rimBg: 'linear-gradient(90deg, rgba(251,207,232,0.62) 0%, rgba(253,230,138,0.34) 50%, rgba(251,207,232,0.62) 100%)',
    rimBorder: 'rgba(252, 231, 243, 0.85)',
    baseGlow: 'rgba(244, 114, 182, 0.45)',
    highlightOpacity: 0.55,
  },
  gold: {
    bodyBg: 'linear-gradient(90deg, rgba(251,191,36,0.2) 0%, rgba(255,255,255,0.04) 50%, rgba(217,119,6,0.22) 100%)',
    borderColor: 'rgba(251, 191, 36, 0.76)',
    rimBg: 'linear-gradient(90deg, rgba(254,243,199,0.72) 0%, rgba(245,158,11,0.36) 50%, rgba(254,243,199,0.72) 100%)',
    rimBorder: 'rgba(253, 230, 138, 0.92)',
    baseGlow: 'rgba(251, 191, 36, 0.55)',
    highlightOpacity: 0.65,
  },
};

export const GlassTube: React.FC<GlassTubeProps> = ({
  index,
  balls,
  ballSize,
  tubeStyle,
  ballSkin,
  ballShape = 'sphere',
  ballPalette = 'classic',
  customBallColors = {},
  colorAssist,
  isSelected,
  isHintFrom,
  isHintTo,
  isShaking,
  isValidTarget,
  hiddenTopBall = false,
  landedSlot = null,
  onClick,
  tubeRef,
}) => {
  const style = STYLE_CONFIG[tubeStyle];
  const complete = isTubeComplete(balls);
  const gap = Math.max(3, Math.round(ballSize * 0.08));
  const innerPadX = Math.max(5, Math.round(ballSize * 0.14));
  const innerPadBottom = Math.max(7, Math.round(ballSize * 0.18));
  const innerPadTop = Math.max(10, Math.round(ballSize * 0.24));

  const tubeWidth = ballSize + innerPadX * 2 + 4;
  const tubeHeight =
    ballSize * TUBE_CAPACITY +
    gap * (TUBE_CAPACITY - 1) +
    innerPadBottom +
    innerPadTop;
  const rimHeight = Math.max(9, Math.round(ballSize * 0.21));
  const rimOverhang = Math.max(5, Math.round(ballSize * 0.12));

  const completedColor =
    complete && balls[0]
      ? resolveBallColor(balls[0], ballPalette, customBallColors).glow
      : null;

  const topBallIndex = balls.length - 1;
  const borderGlow = isSelected
    ? '0 0 0 2px rgba(251,191,36,0.9), 0 0 24px rgba(251,191,36,0.5), inset 0 0 18px rgba(255,255,255,0.16)'
    : isHintFrom
    ? '0 0 0 2px rgba(56,189,248,0.95), 0 0 26px rgba(56,189,248,0.6), inset 0 0 14px rgba(56,189,248,0.18)'
    : isHintTo
    ? '0 0 0 2px rgba(74,222,128,0.95), 0 0 26px rgba(74,222,128,0.55), inset 0 0 14px rgba(74,222,128,0.16)'
    : complete && completedColor
    ? `0 0 0 2px rgba(255,255,255,0.75), 0 0 26px ${completedColor}, inset 0 -10px 20px ${completedColor}`
    : isValidTarget
    ? `0 0 16px rgba(255,255,255,0.22), inset 0 0 14px rgba(255,255,255,0.14)`
    : `0 12px 24px rgba(0,0,0,0.34), inset 0 -8px 14px ${style.baseGlow}`;

  const topLift = Math.round(ballSize * 0.92 + rimHeight);

  return (
    <button
      ref={tubeRef}
      type="button"
      onClick={() => onClick(index)}
      aria-label={`Tube ${index + 1}, ${balls.length} of ${TUBE_CAPACITY} balls${
        complete ? ', completed' : ''
      }${isSelected ? ', selected' : ''}`}
      className={`group relative flex flex-col items-center justify-end focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-b-full rounded-t-xl transition-transform duration-150 ${
        isShaking ? 'animate-tube-shake' : ''
      } ${isSelected ? '-translate-y-1.5' : 'hover:-translate-y-1 active:scale-[0.98]'}`}
      style={{
        width: `${tubeWidth + rimOverhang * 2}px`,
        paddingTop: `${Math.round(ballSize * 1.15)}px`,
        paddingBottom: '6px',
      }}
    >
      {/* Hint indicator arrow */}
      {(isHintFrom || isHintTo) && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-30 animate-hint-pulse ${
            isHintFrom ? 'text-sky-300' : 'text-emerald-300'
          }`}
          style={{ top: '-2px' }}
        >
          <span className="text-[10px] font-bold tracking-wide uppercase drop-shadow">
            {isHintFrom ? 'Pick' : 'Drop'}
          </span>
          <ArrowDown className="w-4 h-4 -mt-0.5 drop-shadow-[0_0_8px_currentColor]" strokeWidth={2.75} />
        </div>
      )}

      {/* Completion sparkle badge */}
      {complete && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-30 flex items-center justify-center rounded-full bg-emerald-400 text-slate-950 shadow-[0_0_14px_rgba(52,211,153,0.75)] animate-pop-in pointer-events-none"
          style={{
            top: `${Math.round(ballSize * 0.56)}px`,
            width: `${Math.max(20, Math.round(ballSize * 0.52))}px`,
            height: `${Math.max(20, Math.round(ballSize * 0.52))}px`,
          }}
        >
          <Check className="w-3.5 h-3.5" strokeWidth={3} />
        </div>
      )}

      {/* Cork / glowing crown rim on completed tube */}
      {complete && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-20 rounded-t-md pointer-events-none flex items-center justify-center"
          style={{
            top: `${Math.round(ballSize * 1.15 - 8)}px`,
            width: `${tubeWidth - 10}px`,
            height: '12px',
            background: 'linear-gradient(90deg, rgba(254,243,199,0.75), rgba(255,255,255,0.95), rgba(254,243,199,0.75))',
            boxShadow: `0 0 12px ${completedColor ?? 'rgba(255,255,255,0.6)'}`,
            opacity: 0.72,
          }}
        />
      )}

      {/* Floating selected ball positioned above rim */}
      {isSelected && balls.length > 0 && !hiddenTopBall && (
        <div
          className="absolute left-1/2 -translate-x-1/2 z-30 pointer-events-none animate-float-ball"
          style={{
            top: `${Math.round(ballSize * 1.15 - topLift + ballSize * 0.72)}px`,
          }}
        >
          <Ball
            color={balls[topBallIndex]}
            size={ballSize}
            skin={ballSkin}
            shape={ballShape}
            palette={ballPalette}
            customColors={customBallColors}
            colorAssist={colorAssist}
            isSelected
          />
        </div>
      )}

      {/* Tube rim lip */}
      <div
        className="relative z-20 rounded-full pointer-events-none"
        style={{
          width: `${tubeWidth + rimOverhang * 1.6}px`,
          height: `${rimHeight}px`,
          marginBottom: `-${Math.round(rimHeight * 0.35)}px`,
          background: style.rimBg,
          border: `1.5px solid ${
            isSelected
              ? 'rgba(251,191,36,0.9)'
              : isHintFrom
              ? 'rgba(56,189,248,0.95)'
              : isHintTo
              ? 'rgba(74,222,128,0.95)'
              : style.rimBorder
          }`,
          boxShadow: 'inset 0 2px 3px rgba(255,255,255,0.45), 0 3px 8px rgba(0,0,0,0.28)',
          backdropFilter: 'blur(3px)',
        }}
      />

      {/* Glass cylinder body */}
      <div
        className="relative flex flex-col-reverse items-center overflow-hidden"
        style={{
          width: `${tubeWidth}px`,
          height: `${tubeHeight}px`,
          paddingLeft: `${innerPadX}px`,
          paddingRight: `${innerPadX}px`,
          paddingBottom: `${innerPadBottom}px`,
          paddingTop: `${innerPadTop}px`,
          gap: `${gap}px`,
          borderBottomLeftRadius: `${Math.round(tubeWidth * 0.5)}px`,
          borderBottomRightRadius: `${Math.round(tubeWidth * 0.5)}px`,
          borderTopLeftRadius: '4px',
          borderTopRightRadius: '4px',
          background: style.bodyBg,
          borderLeft: `2px solid ${style.borderColor}`,
          borderRight: `2px solid ${style.borderColor}`,
          borderBottom: `3px solid ${style.borderColor}`,
          borderTop: 'none',
          boxShadow: borderGlow,
          backdropFilter: tubeStyle === 'frosted' ? 'blur(8px)' : 'blur(2px)',
        }}
      >
        {/* Vertical glass reflection stripe (left primary) */}
        <div
          className="absolute top-2 bottom-6 left-[12%] w-[10%] rounded-full pointer-events-none z-20"
          style={{
            background: `linear-gradient(180deg, rgba(255,255,255,${style.highlightOpacity}) 0%, rgba(255,255,255,0.18) 60%, rgba(255,255,255,0) 100%)`,
          }}
        />

        {/* Secondary thin edge sheen (right) */}
        <div
          className="absolute top-3 bottom-8 right-[9%] w-[5%] rounded-full pointer-events-none z-20"
          style={{
            background: `linear-gradient(180deg, rgba(255,255,255,${
              style.highlightOpacity * 0.65
            }) 0%, rgba(255,255,255,0.08) 70%, rgba(255,255,255,0) 100%)`,
          }}
        />

        {/* Thick curved glass bottom lens */}
        <div
          className="absolute bottom-0 left-0 right-0 pointer-events-none z-10"
          style={{
            height: `${Math.max(12, Math.round(ballSize * 0.34))}px`,
            borderBottomLeftRadius: `${Math.round(tubeWidth * 0.5)}px`,
            borderBottomRightRadius: `${Math.round(tubeWidth * 0.5)}px`,
            background: `radial-gradient(ellipse at 50% 85%, ${
              complete && completedColor ? completedColor : 'rgba(255,255,255,0.28)'
            } 0%, transparent 72%)`,
          }}
        />

        {/* Subtle sparkle inside completed tube */}
        {complete && (
          <Sparkles
            className="absolute top-2 right-1.5 w-3.5 h-3.5 text-white/90 animate-twinkle pointer-events-none z-30"
          />
        )}

        {/* Render balls stacked bottom-up (flex-col-reverse) */}
        {balls.map((ballColor, slotIdx) => {
          const isTop = slotIdx === topBallIndex;
          // Hide top ball while lifted above rim or currently flying
          if (isTop && (isSelected || hiddenTopBall)) {
            return (
              <div
                key={`spacer-${slotIdx}`}
                style={{ width: `${ballSize}px`, height: `${ballSize}px` }}
              />
            );
          }
          return (
            <div key={`ball-${slotIdx}-${ballColor}`} className="relative z-10">
              <Ball
                color={ballColor}
                size={ballSize}
                skin={ballSkin}
                shape={ballShape}
                palette={ballPalette}
                customColors={customBallColors}
                colorAssist={colorAssist}
                isJustLanded={landedSlot === slotIdx}
              />
            </div>
          );
        })}
      </div>

      {/* Ground contact shadow under tube */}
      <div
        className="mt-2 rounded-full pointer-events-none"
        style={{
          width: `${Math.round(tubeWidth * 0.82)}px`,
          height: '8px',
          background:
            complete && completedColor
              ? `radial-gradient(ellipse at center, ${completedColor} 0%, transparent 75%)`
              : 'radial-gradient(ellipse at center, rgba(0,0,0,0.52) 0%, transparent 75%)',
        }}
      />
    </button>
  );
};
