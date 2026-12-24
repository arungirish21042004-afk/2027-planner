import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Smartphone } from 'lucide-react';
import { useAppDataStore } from '../../store/useAppDataStore';

const PRESETS = [15, 25, 45, 60];

export const FocusDialView: React.FC = () => {
  const {
    focusDurationMin,
    focusRunning,
    focusRemainingSec,
    focusLinkedTaskId,
    tasks,
    timeEntries,
    urgeLogs,
    setFocusMinutes,
    startFocus,
    pauseFocus,
    resetFocus,
    setFocusLinkedTaskId,
    logPhoneUrge,
  } = useAppDataStore();

  const dialRef = useRef<SVGSVGElement | null>(null);
  const [dragging, setDragging] = useState(false);

  // "Phone picked up" 60-second pause modal
  const [urgeModalOpen, setUrgeModalOpen] = useState(false);
  const [pauseLeft, setPauseLeft] = useState(60);

  useEffect(() => {
    if (!urgeModalOpen || pauseLeft <= 0) return;
    const t = setInterval(() => setPauseLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [urgeModalOpen, pauseLeft]);

  const updateFromPointer = (clientX: number, clientY: number) => {
    if (!dialRef.current || focusRunning) return;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let deg = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    const mins = Math.max(1, Math.min(60, Math.round((deg / 360) * 60) || 60));
    setFocusMinutes(mins);
  };

  const displaySec = focusRunning ? focusRemainingSec : focusDurationMin * 60;
  const mins = String(Math.floor(displaySec / 60)).padStart(2, '0');
  const secs = String(displaySec % 60).padStart(2, '0');

  const activeMinutes = displaySec / 60;
  const angleDeg = (activeMinutes / 60) * 360;
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const arcX = 130 + 96 * Math.cos(rad);
  const arcY = 130 + 96 * Math.sin(rad);
  const largeArc = angleDeg > 180 ? 1 : 0;

  const recentFocusSessions = timeEntries.filter((e) => e.source === 'focus-dial').slice(-4).reverse();

  return (
    <div className="paper-card p-6 sm:p-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* LEFT: Rotating Kitchen-Timer Dial */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center">
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-[#F4EFE6] border-8 border-[#E4DDD0] shadow-xl flex items-center justify-center select-none">
            <svg
              ref={dialRef}
              viewBox="0 0 260 260"
              className="w-full h-full touch-none cursor-pointer"
              onPointerDown={(e) => {
                setDragging(true);
                e.currentTarget.setPointerCapture(e.pointerId);
                updateFromPointer(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (dragging) updateFromPointer(e.clientX, e.clientY);
              }}
              onPointerUp={() => setDragging(false)}
            >
              {/* 60-minute tick marks */}
              {Array.from({ length: 60 }, (_, i) => {
                const a = ((i * 6 - 90) * Math.PI) / 180;
                const major = i % 5 === 0;
                const r1 = major ? 104 : 110;
                const r2 = 118;
                return (
                  <line
                    key={i}
                    x1={130 + r1 * Math.cos(a)}
                    y1={130 + r1 * Math.sin(a)}
                    x2={130 + r2 * Math.cos(a)}
                    y2={130 + r2 * Math.sin(a)}
                    stroke={major ? '#5B5347' : '#B9B0A2'}
                    strokeWidth={major ? 2.2 : 1.1}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Red/Terracotta active wedge */}
              {activeMinutes >= 59.9 ? (
                <circle cx="130" cy="130" r="96" fill="#D95338" opacity="0.9" />
              ) : activeMinutes > 0.2 ? (
                <path
                  d={`M 130 130 L 130 34 A 96 96 0 ${largeArc} 1 ${arcX} ${arcY} Z`}
                  fill="#D95338"
                  opacity="0.9"
                />
              ) : null}

              {/* Center tactile rotating knob */}
              <circle cx="130" cy="130" r="42" fill="#FFFDF9" stroke="#DDD4C5" strokeWidth="3" />
              <g transform={`rotate(${angleDeg} 130 130)`}>
                <rect x="125" y="96" width="10" height="34" rx="5" fill="#D95338" />
              </g>
            </svg>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-3">
            Drag or tap the dial to set 1–60 minutes
          </p>
        </div>

        {/* RIGHT: Digital Readout, Presets, Linked Task, Phone Urge Guard */}
        <div className="lg:col-span-6 space-y-5">
          <div>
            <div className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold">
              Focus Timer
            </div>
            <div className="font-mono-num text-5xl sm:text-6xl font-bold tracking-tight mt-1">
              {mins}:{secs}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                onClick={() => setFocusMinutes(p)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono-num font-semibold border cursor-pointer transition ${
                  focusDurationMin === p
                    ? 'bg-[var(--text-primary)] text-[var(--bg-surface)] border-transparent'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-soft)] text-[var(--text-secondary)]'
                }`}
              >
                {p}m
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
              Working on
            </label>
            <select
              value={focusLinkedTaskId}
              onChange={(e) => setFocusLinkedTaskId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] text-sm"
            >
              {tasks.filter((t) => !t.completed).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
              <option value="free-study">Free Coding Practice</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => (focusRunning ? pauseFocus() : startFocus())}
              className="px-6 py-3 rounded-2xl bg-[#D95338] text-white font-semibold text-sm shadow-md hover:opacity-95 cursor-pointer flex items-center gap-2"
            >
              {focusRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {focusRunning ? 'Pause Focus' : 'Start Focus'}
            </button>
            <button
              onClick={resetFocus}
              className="px-4 py-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-soft)] text-sm font-medium cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
            <button
              onClick={() => {
                setPauseLeft(60);
                setUrgeModalOpen(true);
              }}
              className="px-4 py-3 rounded-2xl bg-amber-100 text-amber-900 border border-amber-300 text-sm font-semibold cursor-pointer flex items-center gap-1.5"
            >
              <Smartphone className="w-4 h-4" /> Phone Picked Up
            </button>
          </div>

          <div className="pt-3 border-t border-[var(--border-soft)] flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Recent Focus Sessions: {recentFocusSessions.length}</span>
            <span>Urges resisted: {urgeLogs.filter((u) => u.resisted).length}</span>
          </div>
        </div>
      </div>

      {/* 60-Second Mindfulness Pause Modal */}
      {urgeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[var(--bg-surface)] rounded-3xl p-6 border border-[var(--border-soft)] shadow-2xl text-center space-y-4">
            <h3 className="font-serif-heading text-2xl font-semibold">Pause for 60 seconds</h3>
            <p className="text-sm text-[var(--text-secondary)]">
              Take 3 slow breaths. Do you really need the phone right now, or can you finish your coding block first?
            </p>
            <div className="font-mono-num text-5xl font-bold text-[#D95338] py-2">
              {pauseLeft}s
            </div>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button
                onClick={async () => {
                  await logPhoneUrge(pauseLeft === 0, true);
                  setUrgeModalOpen(false);
                }}
                className="px-5 py-2.5 rounded-xl bg-[var(--accent)] text-white text-sm font-semibold cursor-pointer"
              >
                Put Phone Down & Continue Study
              </button>
              <button
                disabled={pauseLeft > 0}
                onClick={async () => {
                  await logPhoneUrge(true, false);
                  setUrgeModalOpen(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] text-sm font-medium disabled:opacity-40 cursor-pointer"
              >
                {pauseLeft > 0 ? `Wait ${pauseLeft}s` : 'Continue Anyway'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
