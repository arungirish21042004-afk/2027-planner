import React, { useEffect, useState } from 'react';
import { Smartphone } from 'lucide-react';
import { useAppDataStore } from '../../store/useAppDataStore';

const PRESETS = [15, 25, 45, 60];

export const FocusDialView: React.FC = () => {
  const {
    focusDurationMin,
    focusRunning,
    focusRemainingSec,
    focusLinkedTaskId,
    tasks,
    urgeLogs,
    setFocusMinutes,
    startFocus,
    pauseFocus,
    resetFocus,
    setFocusLinkedTaskId,
    logPhoneUrge,
  } = useAppDataStore();

  const [urgeModalOpen, setUrgeModalOpen] = useState(false);
  const [pauseLeft, setPauseLeft] = useState(60);

  useEffect(() => {
    if (!urgeModalOpen || pauseLeft <= 0) return;
    const t = setInterval(() => setPauseLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [urgeModalOpen, pauseLeft]);

  const mins = String(Math.floor(focusRemainingSec / 60)).padStart(2, '0');
  const secs = String(focusRemainingSec % 60).padStart(2, '0');
  const frac = 1 - focusRemainingSec / Math.max(1, focusDurationMin * 60);
  const dashOffset = (515.22 * frac).toFixed(2);

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-10 shadow-[var(--shadow-paper)] border border-[#ECE8E0] grid grid-cols-1 md:grid-cols-12 gap-8 items-center min-h-[540px]">
      {/* Left: Tactile Red Radial Dial */}
      <div className="md:col-span-6 flex flex-col items-center justify-center">
        <div className="focus-dial-face relative w-64 h-64 sm:w-72 sm:h-72 rounded-full flex items-center justify-center border border-[#E5DFD5]">
          <svg className="w-[88%] h-[88%]" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="82" fill="none" stroke="#E8E3DA" strokeWidth="14" />
            <circle
              cx="100"
              cy="100"
              r="82"
              fill="none"
              stroke="#E8503A"
              strokeWidth="14"
              strokeLinecap="butt"
              strokeDasharray="515.22"
              strokeDashoffset={dashOffset}
              transform="rotate(-90 100 100)"
              style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.22, 1, 0.36, 1)' }}
            />
            <g stroke="#B8B2A8" strokeWidth="2" strokeLinecap="round">
              <line x1="100" y1="8" x2="100" y2="16" />
              <line x1="192" y1="100" x2="184" y2="100" />
              <line x1="100" y1="192" x2="100" y2="184" />
              <line x1="8" y1="100" x2="16" y2="100" />
            </g>
          </svg>

          <div className="focus-dial-knob absolute w-24 h-24 rounded-full flex flex-col items-center justify-center border border-white">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#8C867B]">Focus</span>
            <span className="w-2.5 h-2.5 rounded-full bg-[#E8503A] mt-1 shadow-sm" />
          </div>
        </div>
        <p className="text-xs font-medium text-[#8C867B] mt-4">
          Choose a duration or press start to focus
        </p>
      </div>

      {/* Right: Timer Readout, Presets & Controls */}
      <div className="md:col-span-6 flex flex-col items-center md:items-start text-center md:text-left">
        <span className="text-xs font-bold uppercase tracking-widest text-[#E8503A] bg-[#E8503A]/10 px-3 py-1 rounded-full mb-3">
          Focus timer
        </span>
        <div className="text-6xl sm:text-7xl font-extrabold tracking-tight tabular-nums text-[#1F1E1C] leading-none">
          {mins}:{secs}
        </div>

        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-6">
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => setFocusMinutes(p)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                focusDurationMin === p
                  ? 'bg-[#1F1E1C] text-white'
                  : 'bg-[#F4F1EC] hover:bg-[#E8E2D8] text-[#1F1E1C]'
              }`}
            >
              {p} min
            </button>
          ))}
        </div>

        <div className="w-full max-w-xs mt-5">
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#8C867B] mb-1.5">
            Working on
          </label>
          <select
            value={focusLinkedTaskId}
            onChange={(e) => setFocusLinkedTaskId(e.target.value)}
            className="w-full px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-[#E6E0D6] text-xs font-semibold outline-none"
          >
            {tasks.filter((t) => !t.completed).map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
            <option value="free-study">Free Coding Practice</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-6">
          <button
            onClick={() => (focusRunning ? pauseFocus() : startFocus())}
            className="px-8 py-3 rounded-full bg-[#1F1E1C] hover:bg-[#3A3732] text-white text-sm font-bold shadow-lg transition active:scale-95 cursor-pointer"
          >
            {focusRunning ? 'Pause focus' : 'Start focus'}
          </button>
          <button
            onClick={resetFocus}
            className="px-6 py-3 rounded-full bg-[#F4F1EC] hover:bg-[#E6E0D6] text-sm font-bold text-[#3D3933] transition cursor-pointer"
          >
            Reset
          </button>
          <button
            onClick={() => {
              setPauseLeft(60);
              setUrgeModalOpen(true);
            }}
            className="px-4 py-3 rounded-full bg-[#FFF099] text-[#3B330D] text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-sm"
          >
            <Smartphone className="w-3.5 h-3.5" /> Phone Picked Up ({urgeLogs.filter((u) => u.resisted).length})
          </button>
        </div>
      </div>

      {/* 60s Mindfulness Pause Modal */}
      {urgeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="modal-card w-full max-w-md bg-white rounded-3xl p-6 border border-[#ECE8E0] text-center space-y-4">
            <h3 className="font-display text-2xl font-bold text-[#1F1E1C]">Pause for 60 seconds</h3>
            <p className="text-sm text-[#7C776E]">
              Take 3 slow breaths. Finish your study block before checking your phone.
            </p>
            <div className="text-5xl font-extrabold tabular-nums text-[#E8503A] py-2">{pauseLeft}s</div>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button
                onClick={async () => {
                  await logPhoneUrge(pauseLeft === 0, true);
                  setUrgeModalOpen(false);
                }}
                className="px-5 py-2.5 rounded-full bg-[#E8503A] text-white text-xs font-bold cursor-pointer"
              >
                Put Phone Down & Continue
              </button>
              <button
                disabled={pauseLeft > 0}
                onClick={async () => {
                  await logPhoneUrge(true, false);
                  setUrgeModalOpen(false);
                }}
                className="px-4 py-2.5 rounded-full bg-[#F4F1EC] text-xs font-bold disabled:opacity-40 cursor-pointer"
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
