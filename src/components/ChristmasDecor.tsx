import React from 'react';

interface ChristmasDecorProps {
  visible: boolean;
}

const LIGHT_COLORS = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#f472b6'];

export const ChristmasDecor: React.FC<ChristmasDecorProps> = ({ visible }) => {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden" aria-hidden="true">
      {/* Subtle twinkling holiday garland wire across the top */}
      <svg
        viewBox="0 0 1200 60"
        preserveAspectRatio="none"
        className="absolute top-0 left-0 w-full h-12 opacity-80"
      >
        <path
          d="M0,8 Q150,42 300,14 T600,14 T900,14 T1200,8"
          fill="none"
          stroke="rgba(34,197,94,0.45)"
          strokeWidth="3"
        />
        {Array.from({ length: 16 }).map((_, i) => {
          const x = 40 + i * 75;
          const wave = i % 2 === 0 ? 28 : 16;
          const color = LIGHT_COLORS[i % LIGHT_COLORS.length];
          return (
            <g key={i}>
              <circle
                cx={x}
                cy={wave}
                r="7"
                fill={color}
                opacity="0.28"
              />
              <circle
                cx={x}
                cy={wave}
                r="3.6"
                fill={color}
                className="animate-twinkle"
                style={{ animationDelay: `${(i * 0.27) % 2}s` }}
              />
            </g>
          );
        })}
      </svg>

      {/* Pine tree silhouette bottom-left */}
      <svg
        viewBox="0 0 160 220"
        className="absolute bottom-0 -left-4 w-28 sm:w-36 md:w-44 opacity-30"
      >
        <polygon points="80,10 38,85 122,85" fill="#14532d" />
        <polygon points="80,48 26,138 134,138" fill="#166534" />
        <polygon points="80,92 14,196 146,196" fill="#0f3d23" />
        <rect x="68" y="196" width="24" height="24" fill="#451a03" />
        <circle cx="80" cy="12" r="6" fill="#facc15" className="animate-twinkle" />
        <circle cx="66" cy="95" r="4" fill="#ef4444" />
        <circle cx="96" cy="118" r="4" fill="#facc15" />
        <circle cx="52" cy="156" r="4.5" fill="#38bdf8" />
        <circle cx="105" cy="168" r="4.5" fill="#ef4444" />
      </svg>

      {/* Pine tree silhouette bottom-right */}
      <svg
        viewBox="0 0 160 220"
        className="absolute bottom-0 -right-4 w-28 sm:w-36 md:w-44 opacity-30"
      >
        <polygon points="80,10 38,85 122,85" fill="#14532d" />
        <polygon points="80,48 26,138 134,138" fill="#166534" />
        <polygon points="80,92 14,196 146,196" fill="#0f3d23" />
        <rect x="68" y="196" width="24" height="24" fill="#451a03" />
        <circle cx="80" cy="12" r="6" fill="#facc15" className="animate-twinkle" />
        <circle cx="92" cy="92" r="4" fill="#f472b6" />
        <circle cx="64" cy="122" r="4" fill="#facc15" />
        <circle cx="110" cy="158" r="4.5" fill="#22c55e" />
        <circle cx="54" cy="166" r="4.5" fill="#ef4444" />
      </svg>
    </div>
  );
};
