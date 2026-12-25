import React from 'react';
import { motion } from 'framer-motion';

export type PetMoodState = 'idle' | 'working' | 'thirsty' | 'retry_loop' | 'done';

interface PetSpriteProps {
  state: PetMoodState;
  size?: number;
}

export const PetSprite: React.FC<PetSpriteProps> = ({ state, size = 64 }) => {
  const bodyColor =
    state === 'thirsty'
      ? '#94B8C9'
      : state === 'retry_loop'
        ? '#E9C46A'
        : state === 'done'
          ? '#77B885'
          : state === 'working'
            ? '#6FA881'
            : '#82B58D';

  const bounceAnim =
    state === 'done'
      ? { y: [0, -7, 0], rotate: [0, -4, 4, 0] }
      : state === 'working'
        ? { y: [0, -3, 0] }
        : state === 'thirsty'
          ? { y: [0, 2, 0], rotate: [-2, 2, -2] }
          : { y: [0, -2, 0] };

  return (
    <motion.div
      animate={bounceAnim}
      transition={{
        duration: state === 'done' ? 0.9 : 2.6,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center select-none shrink-0"
    >
      <svg viewBox="0 0 80 80" className="w-full h-full overflow-visible">
        {/* Soft shadow */}
        <ellipse cx="40" cy="70" rx="22" ry="5" fill="rgba(31,30,28,0.12)" />

        {/* Sprout leaf on top */}
        <path d="M40 20 Q40 8 50 7 Q50 18 40 20 Z" fill="#528A62" />
        <path d="M40 20 Q32 10 26 14 Q30 22 40 20 Z" fill="#6BA67A" />

        {/* Chubby body */}
        <path
          d="M20 46 C20 27 29 19 40 19 C51 19 60 27 60 46 C60 61 52 66 40 66 C28 66 20 61 20 46 Z"
          fill={bodyColor}
        />

        {/* Rosy cheeks */}
        <ellipse cx="27" cy="46" rx="4" ry="2.4" fill="#F4A29E" opacity="0.7" />
        <ellipse cx="53" cy="46" rx="4" ry="2.4" fill="#F4A29E" opacity="0.7" />

        {/* Eyes */}
        {state === 'done' ? (
          <>
            <path d="M28 40 Q31 36 34 40" stroke="#1F1E1C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
            <path d="M46 40 Q49 36 52 40" stroke="#1F1E1C" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          </>
        ) : state === 'thirsty' ? (
          <>
            <line x1="28" y1="40" x2="34" y2="40" stroke="#1F1E1C" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="46" y1="40" x2="52" y2="40" stroke="#1F1E1C" strokeWidth="2.2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="31" cy="40" r="2.8" fill="#1F1E1C" />
            <circle cx="49" cy="40" r="2.8" fill="#1F1E1C" />
            <circle cx="30" cy="39" r="1" fill="#FFFFFF" />
            <circle cx="48" cy="39" r="1" fill="#FFFFFF" />
          </>
        )}

        {/* Mouth */}
        {state === 'done' ? (
          <path d="M35 46 Q40 52 45 46" stroke="#1F1E1C" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        ) : state === 'thirsty' ? (
          <circle cx="40" cy="48" r="2.4" fill="#1F1E1C" />
        ) : (
          <path d="M36 47 Q40 50 44 47" stroke="#1F1E1C" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        )}

        {/* State Badge */}
        {state === 'thirsty' && <text x="58" y="24" fontSize="14">💧</text>}
        {state === 'working' && <text x="58" y="24" fontSize="13">✨</text>}
        {state === 'retry_loop' && <text x="58" y="24" fontSize="13">🔁</text>}
        {state === 'done' && <text x="58" y="22" fontSize="14">🌸</text>}
      </svg>
    </motion.div>
  );
};
