import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';

interface WaterGlassCardProps {
  waterMl: number;
  goalMl: number;
  onPour: (ml: number) => void;
  onUndo: () => void;
}

export const WaterGlassCard: React.FC<WaterGlassCardProps> = ({
  waterMl,
  goalMl,
  onPour,
  onUndo,
}) => {
  const [pouring, setPouring] = useState(false);
  const glasses = Math.round(waterMl / 250);
  const goalGlasses = Math.max(1, Math.round(goalMl / 250));
  const fillPct = Math.min(100, Math.max(4, Math.round((waterMl / goalMl) * 100)));

  const handlePour = () => {
    setPouring(true);
    onPour(250);
    setTimeout(() => setPouring(false), 650);
  };

  return (
    <div className="paper-card p-5 flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-serif-heading text-lg font-semibold">Drink water</h3>
          <p className="text-xs text-[var(--text-muted)] font-mono-num">
            {glasses} of {goalGlasses} glasses ({waterMl} ml)
          </p>
        </div>
        <span className="text-xs font-mono-num font-semibold px-2 py-1 rounded-full bg-sky-100 text-sky-800">
          {Math.min(100, Math.round((waterMl / goalMl) * 100))}%
        </span>
      </div>

      {/* Animated Glass with Ice Cubes & Pouring Stream */}
      <div className="relative h-44 my-3 flex items-center justify-center">
        <AnimatePresence>
          {pouring && (
            <motion.div
              initial={{ height: 0, opacity: 0.9 }}
              animate={{ height: 95, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute top-0 w-2 rounded-full bg-sky-400/80 z-10"
            />
          )}
        </AnimatePresence>

        <div className="relative w-28 h-36 border-2 border-[#B8C4CE] border-t-0 rounded-b-3xl bg-gradient-to-b from-white/40 to-white/10 overflow-hidden shadow-inner">
          {/* Measurement ticks */}
          <div className="absolute right-1.5 top-4 bottom-4 flex flex-col justify-between opacity-35 pointer-events-none z-20">
            {[1, 2, 3, 4].map((i) => (
              <span key={i} className="w-2.5 h-[1.5px] bg-slate-500 block" />
            ))}
          </div>

          {/* Rising Water Fill */}
          <motion.div
            animate={{ height: `${fillPct}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#4EA8DE] to-[#72C2EE] opacity-85"
          >
            {/* Floating Ice Cubes */}
            <div className="flex justify-around px-2 pt-1.5">
              <span className="w-5 h-5 rounded-md bg-white/55 border border-white/70 rotate-12 inline-block" />
              <span className="w-4 h-4 rounded-md bg-white/50 border border-white/60 -rotate-12 inline-block mt-1" />
              <span className="w-5 h-5 rounded-md bg-white/45 border border-white/60 rotate-6 inline-block" />
            </div>
          </motion.div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onUndo}
          aria-label="Undo glass"
          className="w-11 h-11 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] flex items-center justify-center cursor-pointer hover:opacity-80"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          onClick={handlePour}
          className="flex-1 h-11 rounded-2xl bg-[#3D6485] text-white text-sm font-semibold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.98] transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Pour a glass
        </button>
      </div>
    </div>
  );
};
