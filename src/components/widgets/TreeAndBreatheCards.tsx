import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface TreeCardProps {
  xp: number;
  level: number;
  streak: number;
}

export const GrowingTreeCard: React.FC<TreeCardProps> = ({ xp, level, streak }) => {
  const stageName =
    level >= 5 ? 'Blossom Tree' : level >= 3 ? 'Young Sapling' : level >= 2 ? 'Leafy Sprout' : 'Seedling';
  const nextLevelXp = level * 100;
  const currentInLevel = xp % 100;

  return (
    <div className="paper-card p-5 space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-serif-heading text-lg font-semibold">{stageName}</h3>
          <p className="text-xs text-[var(--text-muted)]">
            Level {level} • {100 - currentInLevel} XP to next stage
          </p>
        </div>
        <span className="text-xs font-mono-num px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-semibold">
          🔥 {streak}d
        </span>
      </div>

      {/* SVG Growing Tree */}
      <div className="h-32 flex items-end justify-center bg-[var(--bg-elevated)] rounded-2xl p-3">
        <svg viewBox="0 0 160 110" className="h-full w-auto">
          <ellipse cx="80" cy="100" rx="46" ry="7" fill="#9DC09E" opacity="0.5" />
          {/* Trunk */}
          <path
            d={level >= 3 ? 'M76 100 Q77 70 80 48 Q83 70 84 100 Z' : 'M78 100 L79 68 L81 68 L82 100 Z'}
            fill="#8D6E63"
          />
          {/* Foliage */}
          <circle cx="80" cy="54" r={level >= 4 ? 26 : level >= 2 ? 18 : 11} fill="#77A87D" />
          {level >= 2 && <circle cx="62" cy="60" r="14" fill="#8CC092" />}
          {level >= 2 && <circle cx="98" cy="60" r="14" fill="#67966D" />}
          {level >= 4 && (
            <>
              <circle cx="68" cy="46" r="4" fill="#F7B2BD" />
              <circle cx="92" cy="48" r="4" fill="#F7B2BD" />
              <circle cx="80" cy="36" r="4.5" fill="#F9C6CF" />
            </>
          )}
        </svg>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-mono-num text-[var(--text-muted)]">
          <span>{xp} XP</span>
          <span>{nextLevelXp} XP</span>
        </div>
        <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
          <div className="h-full bg-[var(--accent)] rounded-full transition-all" style={{ width: `${currentInLevel}%` }} />
        </div>
      </div>
    </div>
  );
};

export const BreathingCard: React.FC = () => {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<'Breathe in' | 'Hold' | 'Breathe out'>('Breathe in');

  useEffect(() => {
    if (!active) return;
    let step = 0;
    const phases: ('Breathe in' | 'Hold' | 'Breathe out')[] = ['Breathe in', 'Hold', 'Breathe out'];
    const id = setInterval(() => {
      step = (step + 1) % 3;
      setPhase(phases[step]);
    }, 3500);
    return () => clearInterval(id);
  }, [active]);

  return (
    <div className="paper-card p-5 flex flex-col items-center text-center space-y-3">
      <div className="w-full flex items-center justify-between">
        <h3 className="font-serif-heading text-lg font-semibold">Breathe</h3>
        <button
          onClick={() => setActive((a) => !a)}
          className="px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold cursor-pointer"
        >
          {active ? 'Stop' : 'Start 1m'}
        </button>
      </div>

      <div className="relative w-32 h-32 flex items-center justify-center">
        {[0, 45, 90, 135].map((deg) => (
          <motion.div
            key={deg}
            animate={
              active
                ? { scale: phase === 'Breathe in' ? 1.18 : phase === 'Hold' ? 1.18 : 0.85 }
                : { scale: 1 }
            }
            transition={{ duration: 3.2, ease: 'easeInOut' }}
            className="absolute w-20 h-20 rounded-full bg-[var(--accent)]/25"
            style={{ transform: `rotate(${deg}deg)` }}
          />
        ))}
        <span className="relative z-10 text-xs font-semibold text-[var(--text-primary)]">
          {active ? phase : 'Tap Start'}
        </span>
      </div>
    </div>
  );
};
