import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Palette, Sparkles, Sun, Sunrise, Sunset, Moon } from 'lucide-react';
import type { ThemeId, TimeOfDay, TimeOfDayOverride } from '../../domain/models';

interface HeroSceneProps {
  userName: string;
  dateLabel: string;
  theme: ThemeId;
  timeOfDay: TimeOfDay;
  todOverride: TimeOfDayOverride;
  bloomCount: number;
  totalHabits: number;
  xp: number;
  streak: number;
  reducedMotion: boolean;
  onChangeTod: (tod: TimeOfDayOverride) => void;
  onCycleTheme: () => void;
}

const THEME_COLLECTIBLE: Record<ThemeId, string> = {
  meadow: 'in bloom',
  koi: 'lotuses',
  coral: 'pearls',
  night: 'stars',
  winter: 'lights',
};

const THEME_LABEL: Record<ThemeId, string> = {
  meadow: 'Meadow',
  koi: 'Koi Pond',
  coral: 'Coral Reef',
  night: 'Night Sky',
  winter: 'Winter Village',
};

export const HeroScene: React.FC<HeroSceneProps> = ({
  userName,
  dateLabel,
  theme,
  timeOfDay,
  todOverride,
  bloomCount,
  totalHabits,
  xp,
  streak,
  reducedMotion,
  onChangeTod,
  onCycleTheme,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0.5, y: 0.55, active: false });

  const greeting =
    timeOfDay === 'morning'
      ? `Good morning, ${userName}`
      : timeOfDay === 'day'
        ? `Good afternoon, ${userName}`
        : timeOfDay === 'evening'
          ? `Good evening, ${userName}`
          : `Quiet night, ${userName}`;

  // Interactive Canvas layer for Koi fish, fireflies, bubbles & snowflakes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = 600;
    let h = 240;

    const kois = [
      { x: 0.28, y: 0.55, vx: 0.5, vy: 0.12, size: 15, c1: '#E76F51', c2: '#FFFFFF' },
      { x: 0.68, y: 0.48, vx: -0.42, vy: 0.18, size: 13, c1: '#F4A261', c2: '#FFF6E6' },
      { x: 0.52, y: 0.72, vx: 0.32, vy: -0.15, size: 11, c1: '#FFFFFF', c2: '#E07A5F' },
    ];

    const particles = Array.from({ length: 26 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.3 + Math.random() * 2.2,
      s: 0.0005 + Math.random() * 0.001,
      d: (Math.random() - 0.5) * 0.0005,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(300, Math.floor(rect.width));
      h = Math.max(180, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let t = 0;
    const loop = () => {
      if (document.hidden) return;
      t += reducedMotion ? 0 : 0.016;
      ctx.clearRect(0, 0, w, h);

      // Koi Pond swimming fish (follow mouse/finger!)
      if (theme === 'koi') {
        const tx = pointerRef.current.x * w;
        const ty = pointerRef.current.y * h;
        kois.forEach((k, idx) => {
          let kx = k.x * w;
          let ky = k.y * h;
          if (!reducedMotion) {
            if (pointerRef.current.active) {
              const dx = tx + (idx - 1) * 28 - kx;
              const dy = ty + (idx % 2 === 0 ? -10 : 12) - ky;
              const dist = Math.hypot(dx, dy) || 1;
              if (dist > 8) {
                k.vx += (dx / dist) * 0.09;
                k.vy += (dy / dist) * 0.09;
              }
            } else {
              k.vx += Math.cos(t * 0.7 + idx * 2.1) * 0.022;
              k.vy += Math.sin(t * 0.5 + idx) * 0.016;
            }
            const sp = Math.hypot(k.vx, k.vy);
            const max = pointerRef.current.active ? 2.2 : 0.9;
            if (sp > max) {
              k.vx = (k.vx / sp) * max;
              k.vy = (k.vy / sp) * max;
            }
            kx = Math.max(20, Math.min(w - 20, kx + k.vx));
            ky = Math.max(20, Math.min(h - 20, ky + k.vy));
            if (kx <= 20 || kx >= w - 20) k.vx *= -1;
            if (ky <= 20 || ky >= h - 20) k.vy *= -1;
            k.x = kx / w;
            k.y = ky / h;
          }
          const ang = Math.atan2(k.vy, k.vx);
          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(ang);
          ctx.fillStyle = k.c1;
          ctx.beginPath();
          ctx.ellipse(0, 0, k.size, k.size * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = k.c2;
          ctx.beginPath();
          ctx.ellipse(k.size * 0.2, 0, k.size * 0.35, k.size * 0.25, 0, 0, Math.PI * 2);
          ctx.fill();
          const wag = reducedMotion ? 0 : Math.sin(t * 9 + idx) * 3.5;
          ctx.fillStyle = k.c1;
          ctx.beginPath();
          ctx.moveTo(-k.size + 2, 0);
          ctx.lineTo(-k.size - 9, -5 + wag);
          ctx.lineTo(-k.size - 9, 5 + wag);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      }

      // Floating snow / bubbles / fireflies
      if (theme === 'winter' || theme === 'coral' || theme === 'night' || timeOfDay === 'night' || timeOfDay === 'evening') {
        particles.forEach((p) => {
          if (!reducedMotion) {
            p.y += theme === 'winter' ? p.s : -p.s * 0.7;
            p.x += p.d;
            if (p.y > 1) p.y = 0;
            if (p.y < 0) p.y = 1;
            if (p.x > 1) p.x = 0;
            if (p.x < 0) p.x = 1;
          }
          ctx.fillStyle =
            theme === 'winter'
              ? 'rgba(255,255,255,0.85)'
              : theme === 'coral'
                ? 'rgba(220,250,255,0.55)'
                : 'rgba(255,232,155,0.75)';
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      if (!reducedMotion) raf = requestAnimationFrame(loop);
    };

    loop();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [theme, timeOfDay, reducedMotion]);

  const isDarkSky = timeOfDay === 'night' || theme === 'night';
  const isEvening = timeOfDay === 'evening';

  const skyGradient =
    theme === 'coral'
      ? isDarkSky
        ? 'from-[#133247] via-[#1B4965] to-[#27637E]'
        : 'from-[#6EC1CE] via-[#8AD6DF] to-[#BEE9E8]'
      : theme === 'koi'
        ? isDarkSky
          ? 'from-[#17332C] to-[#244D42]'
          : 'from-[#5B9A7F] via-[#71AE91] to-[#8DC2A7]'
        : theme === 'winter'
          ? isDarkSky
            ? 'from-[#18243D] via-[#273859] to-[#3B4E73]'
            : 'from-[#B9D0E8] via-[#D6E4F2] to-[#EEF4FA]'
          : theme === 'night' || isDarkSky
            ? 'from-[#141B33] via-[#222E50] to-[#354673]'
            : isEvening
              ? 'from-[#D7A9B8] via-[#F0C1A8] to-[#FCE0BE]'
              : timeOfDay === 'morning'
                ? 'from-[#F1DEC9] via-[#FAECD8] to-[#FFF6E5]'
                : 'from-[#CBE2D0] via-[#E5EFE0] to-[#F7F1DC]';

  return (
    <section
      className="paper-card overflow-hidden relative select-none"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - r.left) / r.width,
          y: (e.clientY - r.top) / r.height,
          active: true,
        };
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
    >
      {/* Illustrated Scene Container */}
      <div className={`relative h-56 sm:h-64 lg:h-72 w-full bg-gradient-to-b ${skyGradient} transition-colors duration-700`}>
        {/* RICH SVG STORYBOOK ARTWORK PER THEME */}
        {theme === 'meadow' && (
          <svg viewBox="0 0 900 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
            {/* Sun or Moon */}
            <circle
              cx={timeOfDay === 'morning' ? 210 : 660}
              cy={84}
              r={46}
              fill={isDarkSky ? '#FFF2C6' : '#F8CF87'}
              opacity={0.35}
            />
            <circle
              cx={timeOfDay === 'morning' ? 210 : 660}
              cy={84}
              r={26}
              fill={isDarkSky ? '#FFF7DC' : '#F7C26B'}
            />
            {/* Soft clouds */}
            {!isDarkSky && (
              <g fill="#FFFFFF" opacity="0.72">
                <ellipse cx="160" cy="70" rx="48" ry="16" />
                <ellipse cx="185" cy="60" rx="30" ry="14" />
                <ellipse cx="520" cy="54" rx="56" ry="18" />
                <ellipse cx="555" cy="46" rx="32" ry="13" />
              </g>
            )}
            {/* Distant hills */}
            <path d="M0 195 Q220 135 450 185 T900 170 L900 320 L0 320 Z" fill={isDarkSky ? '#293E3B' : '#96BFA0'} />
            {/* Calm Lake */}
            <path d="M180 215 Q430 195 660 220 L620 265 Q410 250 160 265 Z" fill={isDarkSky ? '#2B4A5B' : '#A9D3D6'} />
            {/* Sailboat on lake */}
            <g transform="translate(360,210)">
              <path d="M-16 8 L16 8 L10 15 L-10 15 Z" fill="#C97B53" />
              <path d="M0 -18 L14 6 L0 6 Z" fill="#FFFDF7" />
              <path d="M-2 -14 L-12 6 L-2 6 Z" fill="#F2E4CE" />
            </g>
            {/* Foreground Meadow */}
            <path d="M0 225 Q260 190 520 235 T900 215 L900 320 L0 320 Z" fill={isDarkSky ? '#1F332E' : '#6F9F7C'} />
            {/* Cozy Cottage */}
            <g transform="translate(715,158)">
              <rect x="0" y="22" width="64" height="42" rx="4" fill="#FAF3E3" />
              <path d="M-8 24 L32 -4 L72 24 Z" fill="#D1664B" />
              <rect x="12" y="34" width="14" height="14" rx="2" fill={isDarkSky ? '#FFD97D' : '#89B6C4'} />
              <rect x="38" y="34" width="14" height="30" rx="2" fill="#9E6240" />
              <rect x="46" y="-2" width="10" height="18" fill="#B5553E" />
            </g>
            {/* Pine Trees */}
            <g fill={isDarkSky ? '#172924' : '#4C7A5B'}>
              <polygon points="82,168 62,224 102,224" />
              <polygon points="114,182 98,228 130,228" />
              <polygon points="815,165 796,222 834,222" />
            </g>
          </svg>
        )}

        {theme === 'koi' && (
          <svg viewBox="0 0 900 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
            {/* Lily pads */}
            {[
              { x: 140, y: 120, r: 34 },
              { x: 310, y: 215, r: 38 },
              { x: 520, y: 110, r: 30 },
              { x: 740, y: 200, r: 40 },
              { x: 640, y: 250, r: 28 },
            ].map((pad, i) => (
              <g key={i} transform={`translate(${pad.x},${pad.y})`}>
                <path
                  d={`M 0 0 L ${pad.r} -10 A ${pad.r} ${pad.r} 0 1 1 ${pad.r * 0.7} ${pad.r * 0.7} Z`}
                  fill="#4E8C6F"
                  opacity="0.9"
                />
              </g>
            ))}
          </svg>
        )}

        {theme === 'coral' && (
          <svg viewBox="0 0 900 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
            {/* Underwater light rays */}
            <polygon points="180,0 260,0 360,320 120,320" fill="#FFFFFF" opacity="0.08" />
            <polygon points="520,0 600,0 740,320 460,320" fill="#FFFFFF" opacity="0.07" />
            {/* Ocean Floor & Coral */}
            <path d="M0 245 Q240 220 480 250 T900 235 L900 320 L0 320 Z" fill="#E6CCB2" opacity="0.45" />
            <path d="M90 270 C90 200 125 190 125 140 C125 180 155 180 155 270 Z" fill="#E88073" />
            <path d="M740 275 C740 195 775 170 775 125 C775 185 815 190 815 275 Z" fill="#F29E8E" />
            {/* Jellyfish */}
            <g transform="translate(470,95)" opacity="0.85">
              <path d="M-22 0 A22 20 0 0 1 22 0 Z" fill="#FFD6E0" />
              <path d="M-12 2 Q-14 20 -10 34 M0 2 Q2 22 -2 38 M12 2 Q14 20 10 34" stroke="#FFD6E0" strokeWidth="2.5" fill="none" />
            </g>
          </svg>
        )}

        {theme === 'night' && (
          <svg viewBox="0 0 900 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
            <circle cx="670" cy="82" r="28" fill="#FFF2C2" />
            <circle cx="682" cy="76" r="24" fill="#222E50" />
            <path d="M0 220 Q280 175 560 220 T900 200 L900 320 L0 320 Z" fill="#1C2642" />
            {/* Cozy Glowing Tent */}
            <g transform="translate(650,185)">
              <polygon points="0,45 45,-10 90,45" fill="#E8A25B" />
              <polygon points="32,45 45,15 58,45" fill="#FFF0B3" />
            </g>
            {/* Campfire */}
            <g transform="translate(590,224)">
              <ellipse cx="0" cy="8" rx="14" ry="5" fill="#593B2B" />
              <path d="M-6 6 Q0 -14 6 6 Z" fill="#FF8C42" />
            </g>
          </svg>
        )}

        {theme === 'winter' && (
          <svg viewBox="0 0 900 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 w-full h-full">
            <path d="M0 210 Q250 170 500 210 T900 195 L900 320 L0 320 Z" fill={isDarkSky ? '#384B6E' : '#FFFFFF'} opacity="0.92" />
            {/* Snow-capped Cottages */}
            {[160, 420, 700].map((cx, i) => (
              <g key={i} transform={`translate(${cx},165)`}>
                <rect x="0" y="20" width="58" height="40" rx="4" fill="#7D5A50" />
                <path d="M-8 22 L29 -4 L66 22 Z" fill="#FFFFFF" />
                <rect x="12" y="32" width="13" height="13" rx="2" fill="#FFE082" />
                <rect x="34" y="32" width="13" height="13" rx="2" fill="#FFE082" />
              </g>
            ))}
            {/* Pine Tree with lights */}
            <g transform="translate(570,130)">
              <polygon points="0,0 -34,90 34,90" fill="#2F5D50" />
              <circle cx="0" cy="24" r="3" fill="#FFD166" />
              <circle cx="-12" cy="52" r="3" fill="#EF476F" />
              <circle cx="14" cy="64" r="3" fill="#06D6A0" />
            </g>
          </svg>
        )}

        {/* Blooming Collectibles (1 per completed habit!) */}
        <div className="absolute inset-x-6 bottom-16 flex items-end justify-between pointer-events-none">
          {Array.from({ length: Math.min(10, bloomCount) }, (_, idx) => (
            <motion.span
              key={idx}
              initial={reducedMotion ? false : { scale: 0, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 16 }}
              className="text-lg sm:text-xl drop-shadow"
            >
              {theme === 'koi'
                ? '🪷'
                : theme === 'coral'
                  ? '🫧'
                  : theme === 'night'
                    ? '✨'
                    : theme === 'winter'
                      ? '🌟'
                      : idx % 2 === 0
                        ? '🌷'
                        : '🌼'}
            </motion.span>
          ))}
        </div>

        {/* Canvas particles & interactive Koi overlay */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

        {/* Greeting + XP / Streak Badges */}
        <div className="absolute top-4 inset-x-4 sm:inset-x-6 flex items-start justify-between gap-3">
          <div className={isDarkSky ? 'text-white' : 'text-[#24211C]'}>
            <h1 className="font-serif-heading text-2xl sm:text-3xl font-semibold leading-tight drop-shadow-xs">
              {greeting}
            </h1>
            <p className="text-xs sm:text-sm opacity-80 font-medium mt-0.5">{dateLabel}</p>
          </div>
          <div className="flex flex-col items-end gap-1.5 text-xs font-mono-num shrink-0">
            <span className="px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-md text-[#24211C] font-semibold shadow-xs whitespace-nowrap">
              🔥 {streak}d
            </span>
            <span className="px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-md text-[#24211C] font-semibold shadow-xs whitespace-nowrap">
              ✨ {xp} XP
            </span>
          </div>
        </div>
      </div>

      {/* Glassmorphic Control Strip right below Hero (exactly like the video!) */}
      <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-t border-[var(--border-soft)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <Sparkles className="w-4 h-4 text-[var(--accent)]" />
          <span className="font-mono-num font-semibold text-[var(--text-primary)]">
            {bloomCount}/{totalHabits}
          </span>
          <span>{THEME_COLLECTIBLE[theme]}</span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'morning', icon: Sunrise, label: 'Morning' },
              { id: 'day', icon: Sun, label: 'Day' },
              { id: 'evening', icon: Sunset, label: 'Evening' },
              { id: 'night', icon: Moon, label: 'Night' },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = (todOverride === 'auto' ? timeOfDay : todOverride) === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeTod(item.id)}
                title={`${item.label} Sky`}
                className={`px-2.5 py-1.5 rounded-full text-xs flex items-center gap-1 cursor-pointer transition ${
                  active
                    ? 'bg-[var(--accent)] text-white shadow-xs font-semibold'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}

          <button
            onClick={onCycleTheme}
            title="Switch Nature Theme"
            className="px-3 py-1.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:opacity-90"
          >
            <Palette className="w-3.5 h-3.5" />
            <span>{THEME_LABEL[theme]}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
