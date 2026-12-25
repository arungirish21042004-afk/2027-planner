import React, { useEffect, useRef, useState } from 'react';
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
  const glasses = Math.round(waterMl / 250);
  const goalGlasses = Math.max(1, Math.round(goalMl / 250));
  const pct = Math.min(100, Math.round((waterMl / goalMl) * 100));

  const [pouring, setPouring] = useState(false);

  const waterBackRef = useRef<SVGPathElement | null>(null);
  const waterFrontRef = useRef<SVGPathElement | null>(null);
  const waterCrestRef = useRef<SVGPathElement | null>(null);
  const pourArcFillRef = useRef<SVGPathElement | null>(null);
  const pourArcSheenRef = useRef<SVGPathElement | null>(null);
  const pourSplashRef = useRef<SVGGElement | null>(null);
  const iceLayerRef = useRef<SVGGElement | null>(null);
  const bubblesRef = useRef<SVGGElement | null>(null);
  const ice1Ref = useRef<SVGGElement | null>(null);
  const ice2Ref = useRef<SVGGElement | null>(null);
  const ice3Ref = useRef<SVGGElement | null>(null);

  const MAX_WATER_H = 148;
  const BASE_Y = 222;
  const ratio = Math.min(1, waterMl / Math.max(1, goalMl));
  const targetYRef = useRef(BASE_Y - MAX_WATER_H * ratio);
  const isPouringRef = useRef(false);
  const sloshRef = useRef(0);

  useEffect(() => {
    targetYRef.current = BASE_Y - MAX_WATER_H * Math.min(1, waterMl / Math.max(1, goalMl));
    sloshRef.current = Math.max(sloshRef.current, 0.55);
  }, [waterMl, goalMl]);

  useEffect(() => {
    let raf = 0;
    let currentY = targetYRef.current;
    let velY = 0;
    let waveTime = 0;

    const iceDefs = [
      { ref: ice1Ref, x: 90, phase: 0.0, baseRot: -8 },
      { ref: ice2Ref, x: 120, phase: 1.4, baseRot: 6 },
      { ref: ice3Ref, x: 150, phase: 2.7, baseRot: -5 },
    ];

    const getSurfaceY = (x: number, t: number) => {
      const n = (x - 50) / 140;
      const slosh = sloshRef.current;
      const primary = Math.sin(n * Math.PI * 2.1 + t * 3.1) * (slosh * 7.2);
      const secondary = Math.sin(n * Math.PI * 3.8 - t * 4.4) * (slosh * 2.6);
      const dip = isPouringRef.current ? Math.exp(-Math.pow((x - 120) / 14, 2)) * 5.2 : 0;
      return currentY + primary + secondary + dip;
    };

    const buildWavePath = (t: number, phaseOffset: number, ampScale: number) => {
      const xStart = 48;
      const xEnd = 192;
      const steps = 22;
      const slosh = sloshRef.current;
      let d = `M ${xStart} ${BASE_Y + 6}`;
      for (let i = 0; i <= steps; i++) {
        const x = xStart + ((xEnd - xStart) * i) / steps;
        const n = (x - 50) / 140;
        const w =
          Math.sin(n * Math.PI * 2.1 + t * 3.1 + phaseOffset) * (slosh * 7.2) * ampScale +
          Math.sin(n * Math.PI * 3.8 - t * 4.4 + phaseOffset * 0.7) * (slosh * 2.6) * ampScale;
        const dip = isPouringRef.current ? Math.exp(-Math.pow((x - 120) / 14, 2)) * 5.2 : 0;
        d += ` L ${x.toFixed(1)} ${(currentY + w + dip).toFixed(1)}`;
      }
      d += ` L ${xEnd} ${BASE_Y + 6} Z`;
      return d;
    };

    const tick = () => {
      if (!document.hidden) {
        waveTime += 0.032;
        const force = (targetYRef.current - currentY) * 0.095;
        velY = (velY + force) * 0.78;
        currentY += velY;

        if (isPouringRef.current) {
          sloshRef.current += (0.75 - sloshRef.current) * 0.08;
        } else {
          sloshRef.current *= 0.962;
          if (sloshRef.current < 0.004) sloshRef.current = 0;
        }

        // Update curved parabolic pouring arc from tilted pitcher spout (163, 39) to live water surface
        if (isPouringRef.current && pourArcFillRef.current && pourArcSheenRef.current && pourSplashRef.current) {
          const sx = 163;
          const sy = 39;
          const ex = 120;
          const ey = Math.max(66, Math.min(BASE_Y - 2, currentY + 2));
          const wobble = Math.sin(waveTime * 8) * 1.4;
          const cx = 132 + wobble;
          const cy = sy + (ey - sy) * 0.12;
          const topHalf = 2.6;
          const botHalf = 4.2;
          const arcD =
            `M ${sx - topHalf} ${sy}` +
            ` Q ${cx - 3} ${cy}, ${ex - botHalf} ${ey}` +
            ` L ${ex + botHalf} ${ey}` +
            ` Q ${cx + 3} ${cy}, ${sx + topHalf} ${sy} Z`;
          pourArcFillRef.current.setAttribute('d', arcD);
          pourArcSheenRef.current.setAttribute('d', `M ${sx - 0.6} ${sy + 1} Q ${cx - 1} ${cy}, ${ex - 1.2} ${ey - 2}`);
          pourSplashRef.current.setAttribute('transform', `translate(0, ${(ey - 110).toFixed(1)})`);
        }

        const hasWater = currentY < BASE_Y - 1.5;
        const waterVisible = currentY < BASE_Y - 10;

        if (waterFrontRef.current && waterBackRef.current && waterCrestRef.current) {
          if (hasWater) {
            waterFrontRef.current.setAttribute('d', buildWavePath(waveTime, 0, 1));
            waterBackRef.current.setAttribute('d', buildWavePath(waveTime * 0.85, 1.9, 0.85));
            waterFrontRef.current.style.opacity = '1';
            waterBackRef.current.style.opacity = '0.58';

            let crestD = '';
            for (let i = 0; i <= 20; i++) {
              const x = 50 + (140 * i) / 20;
              const y = getSurfaceY(x, waveTime);
              crestD += `${i === 0 ? 'M ' : ' L '}${x.toFixed(1)} ${y.toFixed(1)}`;
            }
            waterCrestRef.current.setAttribute('d', crestD);
            waterCrestRef.current.style.opacity = '1';
          } else {
            waterFrontRef.current.setAttribute('d', '');
            waterBackRef.current.setAttribute('d', '');
            waterCrestRef.current.setAttribute('d', '');
            waterFrontRef.current.style.opacity = '0';
            waterBackRef.current.style.opacity = '0';
            waterCrestRef.current.style.opacity = '0';
          }
        }

        if (iceLayerRef.current) iceLayerRef.current.style.opacity = waterVisible ? '1' : '0';
        if (bubblesRef.current) bubblesRef.current.style.opacity = waterVisible ? '1' : '0';

        if (waterVisible) {
          iceDefs.forEach((cube) => {
            if (!cube.ref.current) return;
            const yL = getSurfaceY(cube.x - 10, waveTime);
            const yR = getSurfaceY(cube.x + 10, waveTime);
            const gentleBob =
              sloshRef.current > 0.01 ? Math.sin(waveTime * 2 + cube.phase) * 1.4 * sloshRef.current : 0;
            const yMid = (yL + yR) * 0.5 + gentleBob;
            const angle = (Math.atan2(yR - yL, 20) * 180) / Math.PI + cube.baseRot;
            cube.ref.current.setAttribute(
              'transform',
              `translate(${cube.x}, ${yMid.toFixed(1)}) rotate(${angle.toFixed(1)})`
            );
          });
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const handlePour = () => {
    setPouring(true);
    isPouringRef.current = true;
    sloshRef.current = 1.0;

    setTimeout(() => {
      onPour(250);
    }, 220);

    setTimeout(() => {
      isPouringRef.current = false;
    }, 780);

    setTimeout(() => {
      setPouring(false);
    }, 1100);
  };

  return (
    <div className="paper-card p-6 flex flex-col justify-between">
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="font-serif-heading text-xl font-semibold">Drink water</h3>
          <p className="text-xs text-[var(--text-muted)] font-mono-num mt-0.5">
            {glasses} of {goalGlasses} glasses ({waterMl} ml)
          </p>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#E7F5FF] text-[#1C7ED6] text-xs font-bold font-mono-num">
          {glasses >= goalGlasses ? 'Goal reached!' : `${pct}%`}
        </span>
      </div>

      {/* Physics-Driven Interactive SVG Glass + Pitcher + Curved Pouring Arc */}
      <div className={`relative w-full flex items-center justify-center my-2 select-none ${pouring ? 'pouring' : ''}`}>
        <svg viewBox="0 0 240 250" className="w-full max-w-[230px] h-auto overflow-visible" aria-label="Interactive water glass">
          <defs>
            <clipPath id="glass-inner-clip">
              <polygon points="56,64 184,64 166,222 74,222" />
            </clipPath>
            <linearGradient id="water-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#74C0FC" />
              <stop offset="45%" stopColor="#4DABF7" />
              <stop offset="100%" stopColor="#228BE6" />
            </linearGradient>
            <linearGradient id="glass-glare" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.0)" />
            </linearGradient>
            <linearGradient id="ice-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.92)" />
              <stop offset="100%" stopColor="rgba(208,235,255,0.65)" />
            </linearGradient>
          </defs>

          <ellipse cx="120" cy="232" rx="60" ry="10" fill="rgba(31,36,43,0.07)" />

          {/* Animated Pouring Pitcher */}
          <g className="pitcher-anim" opacity="0" style={{ transformOrigin: '195px 36px' }}>
            <path
              d="M180,18 L212,18 L206,50 Q205,56 196,56 L186,56 Q178,56 177,50 L174,28 L166,22 Z"
              fill="#E7F5FF"
              stroke="#74C0FC"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M210,24 Q224,24 222,38 Q220,46 207,46"
              fill="none"
              stroke="#74C0FC"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path d="M177,32 L209,32 L205,50 Q204,53 196,53 L186,53 Q180,53 179,50 Z" fill="#4DABF7" opacity="0.85" />
          </g>

          {/* Realistic Curved Pouring Water Arc + Splash Droplets */}
          <g className="stream-anim" opacity="0">
            <path ref={pourArcFillRef} fill="url(#water-grad)" opacity="0.92" />
            <path ref={pourArcSheenRef} fill="none" stroke="rgba(255,255,255,0.72)" strokeWidth="1.8" strokeLinecap="round" />
            <g ref={pourSplashRef} fill="#74C0FC">
              <circle className="splash-drop" cx="114" cy="110" r="2.2" style={{ animationDelay: '0.08s' }} />
              <circle className="splash-drop" cx="128" cy="108" r="2.6" style={{ animationDelay: '0.14s' }} />
              <circle className="splash-drop" cx="120" cy="104" r="1.9" style={{ animationDelay: '0.22s' }} />
            </g>
          </g>

          <g clipPath="url(#glass-inner-clip)">
            <path ref={waterBackRef} fill="#74C0FC" opacity="0.58" />
            <path ref={waterFrontRef} fill="url(#water-grad)" />
            <path ref={waterCrestRef} fill="none" stroke="rgba(255,255,255,0.65)" strokeWidth="2" strokeLinecap="round" />

            <g ref={iceLayerRef}>
              <g ref={ice1Ref}>
                <rect x="-12" y="-11" width="24" height="22" rx="5" fill="url(#ice-grad)" stroke="rgba(255,255,255,0.92)" strokeWidth="1.5" />
              </g>
              <g ref={ice2Ref}>
                <rect x="-12.5" y="-11.5" width="25" height="23" rx="5" fill="url(#ice-grad)" stroke="rgba(255,255,255,0.92)" strokeWidth="1.5" />
              </g>
              <g ref={ice3Ref}>
                <rect x="-11.5" y="-10.5" width="23" height="21" rx="5" fill="url(#ice-grad)" stroke="rgba(255,255,255,0.92)" strokeWidth="1.5" />
              </g>
            </g>

            <g ref={bubblesRef} fill="rgba(255,255,255,0.65)">
              <circle className="bubble" cx="92" cy="205" r="2.6" style={{ animationDelay: '0.2s' }} />
              <circle className="bubble" cx="118" cy="212" r="3.4" style={{ animationDelay: '1.1s' }} />
              <circle className="bubble" cx="142" cy="208" r="2.2" style={{ animationDelay: '0.7s' }} />
              <circle className="bubble" cx="105" cy="198" r="1.9" style={{ animationDelay: '1.8s' }} />
            </g>

            <polygon points="62,64 78,64 90,222 79,222" fill="url(#glass-glare)" />
          </g>

          <polygon points="56,64 184,64 166,222 74,222" fill="none" stroke="#CBD5E1" strokeWidth="3.2" strokeLinejoin="round" />
          <ellipse cx="120" cy="64" rx="64" ry="9" fill="rgba(255,255,255,0.35)" stroke="#CBD5E1" strokeWidth="2.5" />

          <g stroke="#94A3B8" strokeWidth="1.8" strokeLinecap="round" opacity="0.65">
            <line x1="158" y1="92" x2="170" y2="92" />
            <line x1="155" y1="124" x2="167" y2="124" />
            <line x1="152" y1="156" x2="164" y2="156" />
            <line x1="149" y1="188" x2="161" y2="188" />
          </g>
        </svg>
      </div>

      {/* Expanded Pill Progress Dots */}
      <div className="flex items-center justify-center gap-1.5 my-3 flex-wrap">
        {Array.from({ length: goalGlasses }, (_, i) => (
          <span
            key={i}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              i < glasses ? 'w-5 bg-[#228BE6]' : 'w-2.5 bg-[#E2E8F0]'
            }`}
          />
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onUndo}
          aria-label="Remove a glass"
          className="w-12 h-12 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] flex items-center justify-center hover:bg-[#F1F5F9] active:scale-95 transition cursor-pointer"
        >
          <Minus className="w-5 h-5" />
        </button>
        <button
          onClick={handlePour}
          className="flex-1 h-12 rounded-2xl bg-[#228BE6] hover:bg-[#1C7ED6] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_8px_20px_-6px_rgba(34,139,230,0.55)] active:scale-[0.98] transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Pour a glass
        </button>
      </div>
    </div>
  );
};
