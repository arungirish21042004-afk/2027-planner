import React, { useState } from 'react';

interface MoodSleepCardsProps {
  mood?: 1 | 2 | 3 | 4 | 5;
  sleepHours: number;
  onSelectMood: (m: 1 | 2 | 3 | 4 | 5) => void;
  onChangeSleep: (h: number) => void;
}

const MOODS: { val: 1 | 2 | 3 | 4 | 5; emoji: string; label: string }[] = [
  { val: 1, emoji: '😣', label: 'Rough' },
  { val: 2, emoji: '😕', label: 'Low' },
  { val: 3, emoji: '😐', label: 'Okay' },
  { val: 4, emoji: '🙂', label: 'Good' },
  { val: 5, emoji: '😄', label: 'Great' },
];

export const MoodSleepCards: React.FC<MoodSleepCardsProps> = ({
  mood = 4,
  sleepHours,
  onSelectMood,
  onChangeSleep,
}) => {
  const [energy, setEnergy] = useState(70);
  const activeMood = MOODS.find((m) => m.val === mood) || MOODS[3];

  return (
    <div className="space-y-4">
      {/* How do you feel? */}
      <div className="paper-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-heading text-lg font-semibold">How do you feel?</h3>
          <span className="text-xs font-medium text-[var(--accent)]">
            {activeMood.label}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {MOODS.map((m) => {
            const selected = mood === m.val;
            return (
              <button
                key={m.val}
                onClick={() => onSelectMood(m.val)}
                className={`py-2.5 rounded-2xl flex flex-col items-center gap-1 transition cursor-pointer ${
                  selected
                    ? 'bg-[var(--accent-soft)] ring-2 ring-[var(--accent)] scale-105'
                    : 'bg-[var(--bg-elevated)] opacity-75 hover:opacity-100'
                }`}
              >
                <span className="text-2xl">{m.emoji}</span>
                <span className="text-[10px] font-semibold">{m.label}</span>
              </button>
            );
          })}
        </div>

        <div>
          <div className="flex justify-between text-xs text-[var(--text-muted)] mb-1">
            <span>How’s your energy?</span>
            <span className="font-mono-num font-semibold">{energy}%</span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            value={energy}
            onChange={(e) => setEnergy(Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </div>
      </div>

      {/* Moon-Arc Sleep Slider */}
      <div className="paper-card p-5">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="font-serif-heading text-lg font-semibold">Sleep</h3>
            <p className="text-xs text-[var(--text-muted)]">
              {sleepHours >= 7 ? 'Well rested' : 'Try to sleep by 23:00'}
            </p>
          </div>
          <span className="font-mono-num text-2xl font-bold text-[var(--accent)]">
            {sleepHours}h
          </span>
        </div>

        <div className="py-2">
          <input
            type="range"
            min={4}
            max={10}
            step={0.5}
            value={sleepHours}
            onChange={(e) => onChangeSleep(Number(e.target.value))}
            aria-label="Sleep hours"
            className="w-full accent-[var(--accent)]"
          />
          <div className="flex justify-between text-[10px] font-mono-num text-[var(--text-muted)] mt-1">
            <span>4h</span>
            <span>6h</span>
            <span>7.5h</span>
            <span>9h</span>
            <span>10h</span>
          </div>
        </div>
      </div>
    </div>
  );
};
