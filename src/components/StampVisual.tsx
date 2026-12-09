import React from 'react';
import type { HobbyCategory } from '../types';

export type StampSize = 'xs' | 'sm' | 'md' | 'lg';

interface StampVisualProps {
  emoji: string;
  color: string;
  category: HobbyCategory;
  size?: StampSize;
  rotation?: number;
  label?: string;
  className?: string;
}

const SIZE_MAP: Record<StampSize, { px: number; emojiClass: string; labelClass: string }> = {
  xs: { px: 28, emojiClass: 'text-[13px] leading-none', labelClass: 'hidden' },
  sm: { px: 42, emojiClass: 'text-[18px] leading-none', labelClass: 'hidden' },
  md: { px: 64, emojiClass: 'text-[24px] leading-none', labelClass: 'text-[8px]' },
  lg: { px: 82, emojiClass: 'text-[30px] leading-none', labelClass: 'text-[9px]' },
};

function StampFrameSvg({ category, color }: { category: HobbyCategory; color: string }) {
  switch (category) {
    case 'wellness':
      // Circular double-ring postal stamp
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <circle cx="50" cy="50" r="45" fill={color} fillOpacity="0.08" />
          <circle cx="50" cy="50" r="45" fill="none" stroke={color} strokeWidth="3.5" />
          <circle
            cx="50"
            cy="50"
            r="37"
            fill="none"
            stroke={color}
            strokeWidth="1.4"
            strokeDasharray="3.5 3"
            strokeOpacity="0.8"
          />
        </svg>
      );
    case 'walk':
      // Scalloped botanical seal stamp
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <path
            d="M50 5 L58 10 L68 7 L73 16 L83 17 L84 27 L93 32 L90 42 L95 50 L90 58 L93 68 L84 73 L83 83 L73 84 L68 93 L58 90 L50 95 L42 90 L32 93 L27 84 L17 83 L16 73 L7 68 L10 58 L5 50 L10 42 L7 32 L16 27 L17 17 L27 16 L32 7 L42 10 Z"
            fill={color}
            fillOpacity="0.09"
            stroke={color}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle
            cx="50"
            cy="50"
            r="33"
            fill="none"
            stroke={color}
            strokeWidth="1.4"
            strokeDasharray="2 3"
          />
        </svg>
      );
    case 'beauty':
      // Vintage scalloped postage ticket stamp
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <rect
            x="9"
            y="9"
            width="82"
            height="82"
            rx="16"
            fill={color}
            fillOpacity="0.09"
            stroke={color}
            strokeWidth="3.2"
          />
          <rect
            x="16"
            y="16"
            width="68"
            height="68"
            rx="11"
            fill="none"
            stroke={color}
            strokeWidth="1.4"
            strokeDasharray="4 3"
          />
        </svg>
      );
    case 'travel':
      // Octagonal passport stamp frame
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <polygon
            points="30,8 70,8 92,30 92,70 70,92 30,92 8,70 8,30"
            fill={color}
            fillOpacity="0.08"
            stroke={color}
            strokeWidth="3.4"
            strokeLinejoin="round"
          />
          <polygon
            points="33,15 67,15 85,33 85,67 67,85 33,85 15,67 15,33"
            fill="none"
            stroke={color}
            strokeWidth="1.3"
            strokeDasharray="3 2.5"
          />
        </svg>
      );
    case 'etc':
    default:
      // Classic rounded-oval rubber stamp
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
          <rect
            x="7"
            y="14"
            width="86"
            height="72"
            rx="36"
            fill={color}
            fillOpacity="0.09"
            stroke={color}
            strokeWidth="3.3"
          />
          <rect
            x="14"
            y="21"
            width="72"
            height="58"
            rx="29"
            fill="none"
            stroke={color}
            strokeWidth="1.3"
            strokeDasharray="3 3"
          />
        </svg>
      );
  }
}

export const StampVisual: React.FC<StampVisualProps> = ({
  emoji,
  color,
  category,
  size = 'md',
  rotation = 0,
  label,
  className = '',
}) => {
  const { px, emojiClass, labelClass } = SIZE_MAP[size];

  return (
    <div
      style={{
        width: px,
        height: px,
        transform: `rotate(${rotation}deg)`,
      }}
      className={`relative inline-flex items-center justify-center select-none shrink-0 ink-blend ${className}`}
    >
      <StampFrameSvg category={category} color={color} />
      <div className="absolute inset-0 flex flex-col items-center justify-center px-1.5 text-center">
        <span className={emojiClass} role="img" aria-hidden="true">
          {emoji}
        </span>
        {label && size !== 'xs' && size !== 'sm' && (
          <span
            style={{ color }}
            className={`${labelClass} font-bold tracking-tight leading-tight mt-0.5 max-w-[85%] truncate`}
          >
            {label}
          </span>
        )}
      </div>
    </div>
  );
};
