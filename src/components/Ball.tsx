import React from 'react';
import { resolveBallColor } from '../game/customization';
import {
  BallColorId,
  BallPaletteId,
  BallShapeId,
  BallSkinId,
} from '../game/types';

interface BallProps {
  color: BallColorId;
  size: number;
  skin?: BallSkinId;
  shape?: BallShapeId;
  palette?: BallPaletteId;
  customColors?: Partial<Record<BallColorId, string>>;
  colorAssist?: boolean;
  isSelected?: boolean;
  isJustLanded?: boolean;
  className?: string;
}

const SHAPE_PATHS: Record<Exclude<BallShapeId, 'sphere' | 'cube'>, string> = {
  diamond: 'M50 4 L94 50 L50 96 L6 50 Z',
  heart:
    'M50 90 C46 86 10 62 10 34 C10 18 22 8 35 8 C42 8 47 12 50 18 C53 12 58 8 65 8 C78 8 90 18 90 34 C90 62 54 86 50 90 Z',
  star:
    'M50 4 L63 34 L96 37 L71 58 L78 91 L50 74 L22 91 L29 58 L4 37 L37 34 Z',
  hexagon: 'M50 4 L91 27 L91 73 L50 96 L9 73 L9 27 Z',
};

export const Ball: React.FC<BallProps> = ({
  color,
  size,
  skin = 'gloss',
  shape = 'sphere',
  palette = 'classic',
  customColors = {},
  colorAssist = false,
  isSelected = false,
  isJustLanded = false,
  className = '',
}) => {
  const def = resolveBallColor(color, palette, customColors);
  const isRainbow = color === 'rainbow';
  const isGold = color === 'golden';
  const isBlack = color === 'black';

  // Custom SVG rendering for geometric / organic shapes (diamond, heart, star, hexagon)
  if (shape !== 'sphere' && shape !== 'cube') {
    const gradId = `ball-grad-${shape}-${color}-${def.base.replace('#', '')}`;
    const d = SHAPE_PATHS[shape];
    return (
      <div
        className={`relative shrink-0 flex items-center justify-center transition-transform duration-150 ${
          isRainbow ? 'animate-rainbow' : ''
        } ${isJustLanded ? 'animate-ball-squash' : ''} ${className}`}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          filter: isSelected
            ? `drop-shadow(0 8px 14px rgba(0,0,0,0.45)) drop-shadow(0 0 12px ${def.glow})`
            : 'drop-shadow(0 3px 6px rgba(0,0,0,0.42))',
        }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" aria-hidden="true">
          <defs>
            {isRainbow ? (
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="28%" stopColor="#f43f5e" />
                <stop offset="56%" stopColor="#a855f7" />
                <stop offset="82%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#22c55e" />
              </linearGradient>
            ) : isGold ? (
              <radialGradient id={gradId} cx="32%" cy="26%" r="76%">
                <stop offset="0%" stopColor="#fffbeb" />
                <stop offset="24%" stopColor="#fde68a" />
                <stop offset="58%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#78350f" />
              </radialGradient>
            ) : (
              <radialGradient id={gradId} cx="32%" cy="26%" r="78%">
                <stop offset="0%" stopColor={def.highlight} />
                <stop offset="48%" stopColor={def.base} />
                <stop offset="96%" stopColor={def.shadow} />
              </radialGradient>
            )}
          </defs>
          <path
            d={d}
            fill={`url(#${gradId})`}
            stroke={
              isBlack
                ? 'rgba(255,255,255,0.42)'
                : isGold
                ? 'rgba(254,243,199,0.68)'
                : 'rgba(255,255,255,0.34)'
            }
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Glossy top-left sheen */}
          <ellipse
            cx="36"
            cy={shape === 'heart' ? '28' : '30'}
            rx="15"
            ry="8"
            fill="rgba(255,255,255,0.62)"
            transform="rotate(-26 36 30)"
          />
          <circle cx="26" cy={shape === 'heart' ? '40' : '43'} r="3.5" fill="rgba(255,255,255,0.75)" />
        </svg>

        {skin === 'christmas' && (
          <div
            className="absolute left-1/2 -translate-x-1/2 rounded-t-sm pointer-events-none"
            style={{
              top: `-${Math.max(2, size * 0.08)}px`,
              width: `${size * 0.24}px`,
              height: `${size * 0.13}px`,
              background: 'linear-gradient(90deg, #92400e 0%, #fde68a 45%, #b45309 100%)',
              border: '1px solid rgba(254,243,199,0.55)',
            }}
          />
        )}

        {colorAssist && (
          <span
            className="absolute z-10 font-bold leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] pointer-events-none"
            style={{
              fontSize: `${Math.max(10, Math.round(size * 0.36))}px`,
              color: def.textOnBall,
              marginTop: shape === 'heart' ? '2px' : shape === 'star' ? '4px' : '0px',
            }}
          >
            {def.symbol}
          </span>
        )}
      </div>
    );
  }

  // Rich 3D sphere or soft rounded cube rendering
  const isCube = shape === 'cube';
  const radiusClass = isCube ? 'rounded-[28%]' : 'rounded-full';

  const sphereBackground = isRainbow
    ? 'radial-gradient(circle at 30% 28%, #ffffff 0%, #fde047 18%, #f43f5e 40%, #a855f7 62%, #38bdf8 82%, #1e1b4b 100%)'
    : isGold
    ? 'radial-gradient(circle at 30% 26%, #fffbeb 0%, #fde68a 20%, #f59e0b 52%, #b45309 80%, #451a03 100%)'
    : `radial-gradient(circle at 30% 26%, ${def.highlight} 0%, ${def.base} 46%, ${def.shadow} 92%)`;

  const ringBorder = isBlack
    ? '1px solid rgba(255,255,255,0.28)'
    : isGold
    ? '1px solid rgba(254,243,199,0.55)'
    : '1px solid rgba(255,255,255,0.2)';

  const outerShadow = isSelected
    ? `0 10px 22px rgba(0,0,0,0.45), 0 0 18px ${def.glow}, inset 0 -6px 12px rgba(0,0,0,0.35)`
    : `0 4px 10px rgba(0,0,0,0.38), inset 0 -5px 10px rgba(0,0,0,0.35), inset 0 2px 4px rgba(255,255,255,0.28)`;

  return (
    <div
      className={`relative ${radiusClass} shrink-0 flex items-center justify-center transition-transform duration-150 ${
        isRainbow ? 'animate-rainbow' : ''
      } ${isJustLanded ? 'animate-ball-squash' : ''} ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        background: sphereBackground,
        boxShadow: outerShadow,
        border: ringBorder,
      }}
    >
      {/* Christmas Ornament cap & metallic stripe */}
      {skin === 'christmas' && (
        <>
          <div
            className="absolute left-1/2 -translate-x-1/2 rounded-t-sm pointer-events-none"
            style={{
              top: `-${Math.max(3, size * 0.11)}px`,
              width: `${size * 0.28}px`,
              height: `${size * 0.14}px`,
              background: 'linear-gradient(90deg, #92400e 0%, #fde68a 45%, #b45309 100%)',
              border: '1px solid rgba(254,243,199,0.55)',
            }}
          />
          <div
            className={`absolute inset-0 ${radiusClass} pointer-events-none opacity-45`}
            style={{
              background:
                'repeating-linear-gradient(-35deg, transparent 0px, transparent 6px, rgba(255,255,255,0.42) 6px, rgba(255,255,255,0.42) 8px)',
            }}
          />
        </>
      )}

      {/* Crystal Gem facet cut */}
      {skin === 'gem' && (
        <svg
          viewBox="0 0 40 40"
          className={`absolute inset-0 w-full h-full ${radiusClass} opacity-45 pointer-events-none`}
          aria-hidden="true"
        >
          <polygon points="20,3 35,14 29,34 11,34 5,14" fill="none" stroke="white" strokeWidth="1.2" />
          <polygon points="20,9 29,16 25,29 15,29 11,16" fill="rgba(255,255,255,0.2)" />
          <line x1="20" y1="3" x2="20" y2="9" stroke="white" strokeWidth="0.9" />
          <line x1="35" y1="14" x2="29" y2="16" stroke="white" strokeWidth="0.9" />
          <line x1="5" y1="14" x2="11" y2="16" stroke="white" strokeWidth="0.9" />
        </svg>
      )}

      {/* Swirl Marble artisan veining */}
      {skin === 'marble' && (
        <svg
          viewBox="0 0 40 40"
          className={`absolute inset-0 w-full h-full ${radiusClass} opacity-40 pointer-events-none`}
          aria-hidden="true"
        >
          <path
            d="M2,24 C10,14 18,32 30,16 C34,11 37,13 39,10"
            fill="none"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="2.2"
          />
          <path
            d="M4,15 C14,22 22,8 35,24"
            fill="none"
            stroke="rgba(0,0,0,0.32)"
            strokeWidth="1.6"
          />
        </svg>
      )}

      {/* Candy Swirl glaze */}
      {skin === 'candy' && (
        <div
          className={`absolute inset-0 ${radiusClass} pointer-events-none opacity-45`}
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg 45deg, rgba(255,255,255,0.65) 45deg 75deg, transparent 75deg 165deg, rgba(255,255,255,0.6) 165deg 195deg, transparent 195deg 285deg, rgba(255,255,255,0.65) 285deg 315deg, transparent 315deg)',
          }}
        />
      )}

      {/* Starlight Orb cosmic flecks */}
      {skin === 'galaxy' && (
        <svg
          viewBox="0 0 40 40"
          className={`absolute inset-0 w-full h-full ${radiusClass} pointer-events-none opacity-80`}
          aria-hidden="true"
        >
          <circle cx="13" cy="24" r="1.2" fill="#fff" />
          <circle cx="27" cy="14" r="1.1" fill="#fef08a" />
          <circle cx="25" cy="27" r="0.9" fill="#bae6fd" />
          <circle cx="17" cy="15" r="0.8" fill="#fff" />
          <path
            d="M29,21 L30,23 L32,24 L30,25 L29,27 L28,25 L26,24 L28,23 Z"
            fill="#fef08a"
            opacity="0.85"
          />
        </svg>
      )}

      {/* Primary glossy specular highlight */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          top: '13%',
          left: '17%',
          width: '32%',
          height: '22%',
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.12) 100%)',
          transform: 'rotate(-28deg)',
        }}
      />

      {/* Secondary tiny dot sparkle */}
      <div
        className="absolute rounded-full pointer-events-none bg-white/85"
        style={{
          top: '31%',
          left: '14%',
          width: '10%',
          height: '10%',
        }}
      />

      {/* Soft bottom bounce reflection inside the ball */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          bottom: '9%',
          left: '24%',
          width: '52%',
          height: '16%',
          background: `radial-gradient(ellipse at center, ${def.rim} 0%, transparent 100%)`,
          opacity: 0.42,
        }}
      />

      {/* High-contrast accessible symbol when Color Assist is enabled */}
      {colorAssist && (
        <span
          className="relative z-10 font-bold leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)] pointer-events-none"
          style={{
            fontSize: `${Math.max(11, Math.round(size * 0.42))}px`,
            color: def.textOnBall,
          }}
        >
          {def.symbol}
        </span>
      )}
    </div>
  );
};
