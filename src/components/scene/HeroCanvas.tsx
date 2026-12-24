import React, { useEffect, useRef } from 'react';
import type { ThemeId, TimeOfDay } from '../../domain/models';

interface HeroCanvasProps {
  theme: ThemeId;
  timeOfDay: TimeOfDay;
  bloomCount: number;
  reducedMotion: boolean;
  className?: string;
}

interface Koi {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  size: number;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  alpha: number;
}

export const HeroCanvas: React.FC<HeroCanvasProps> = ({
  theme,
  timeOfDay,
  bloomCount,
  reducedMotion,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.65,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let hidden = document.hidden;

    const kois: Koi[] = [
      { x: 0.3, y: 0.68, vx: 0.4, vy: 0.1, angle: 0, size: 15, color: '#E07A5F' },
      { x: 0.65, y: 0.74, vx: -0.35, vy: 0.12, angle: Math.PI, size: 12, color: '#F2CC8F' },
      { x: 0.5, y: 0.8, vx: 0.25, vy: -0.08, angle: 0.2, size: 10, color: '#FFFFFF' },
    ];

    const particles: Particle[] = Array.from({ length: 28 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.2 + Math.random() * 2.2,
      speed: 0.0004 + Math.random() * 0.0009,
      drift: (Math.random() - 0.5) * 0.0004,
      alpha: 0.35 + Math.random() * 0.55,
    }));

    let drawFn: (() => void) | null = null;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, Math.floor(rect.width));
      height = Math.max(150, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFn?.();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden && !reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const readVar = (name: string, fallback: string) =>
      getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

    let tick = 0;

    const draw = () => {
      if (hidden) return;
      tick += reducedMotion ? 0 : 0.016;

      const skyTop = readVar('--hero-sky-top', '#dcead9');
      const skyBottom = readVar('--hero-sky-bottom', '#f7eedc');
      const hill1 = readVar('--hero-hill-1', '#9bc0a2');
      const hill2 = readVar('--hero-hill-2', '#6f9a7e');
      const water = readVar('--hero-water', '#8cb7b0');
      const sunCol = readVar('--hero-sun', '#f6c989');

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, skyTop);
      skyGrad.addColorStop(1, skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Sun / Moon
      const sunX = timeOfDay === 'morning' ? width * 0.22 : timeOfDay === 'evening' ? width * 0.78 : width * 0.72;
      const sunY = timeOfDay === 'night' ? height * 0.26 : height * 0.3;
      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = sunCol;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Stars for night
      if (timeOfDay === 'night' || theme === 'night') {
        ctx.fillStyle = '#FFF7DF';
        for (let i = 0; i < 18; i++) {
          const sx = ((i * 97) % 100) * 0.01 * width;
          const sy = ((i * 53) % 45) * 0.01 * height;
          const twinkle = 0.4 + 0.5 * Math.sin(tick * 2 + i);
          ctx.globalAlpha = reducedMotion ? 0.65 : twinkle;
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 2) + 1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // Soft rolling hills
      ctx.fillStyle = hill1;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.62);
      ctx.quadraticCurveTo(width * 0.28, height * 0.42, width * 0.62, height * 0.58);
      ctx.quadraticCurveTo(width * 0.85, height * 0.66, width, height * 0.5);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = hill2;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.72);
      ctx.quadraticCurveTo(width * 0.35, height * 0.56, width * 0.72, height * 0.68);
      ctx.quadraticCurveTo(width * 0.9, height * 0.74, width, height * 0.64);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Pond / Water band for Koi & Coral & general serenity
      const waterY = height * 0.68;
      ctx.fillStyle = water;
      ctx.globalAlpha = theme === 'koi' || theme === 'coral' ? 0.92 : 0.45;
      ctx.fillRect(0, waterY, width, height - waterY);
      ctx.globalAlpha = 1;

      // Subtle water ripples
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        const ry = waterY + 12 + i * 14;
        const rx = ((width * 0.25 * (i + 1) + tick * 18) % (width + 60)) - 30;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + 36, ry);
        ctx.stroke();
      }

      // Interactive Koi (follow mouse/finger on Koi Pond & subtle on Meadow)
      if (theme === 'koi' || theme === 'meadow' || theme === 'coral') {
        const targetX = pointerRef.current.x * width;
        const targetY = Math.max(waterY + 12, pointerRef.current.y * height);

        kois.forEach((k, idx) => {
          let kx = k.x * width;
          let ky = Math.max(waterY + 10, k.y * height);

          if (!reducedMotion) {
            if (pointerRef.current.active) {
              const dx = targetX + (idx - 1) * 26 - kx;
              const dy = targetY + (idx % 2 === 0 ? -8 : 10) - ky;
              const dist = Math.hypot(dx, dy) || 1;
              if (dist > 6) {
                k.vx += (dx / dist) * 0.08;
                k.vy += (dy / dist) * 0.08;
              }
            } else {
              k.vx += Math.cos(tick * 0.7 + idx * 2) * 0.02;
              k.vy += Math.sin(tick * 0.5 + idx) * 0.012;
            }
            const speed = Math.hypot(k.vx, k.vy);
            const maxSpeed = pointerRef.current.active ? 2.1 : 0.85;
            if (speed > maxSpeed) {
              k.vx = (k.vx / speed) * maxSpeed;
              k.vy = (k.vy / speed) * maxSpeed;
            }
            kx += k.vx;
            ky += k.vy;
            if (kx < 20) { kx = 20; k.vx *= -1; }
            if (kx > width - 20) { kx = width - 20; k.vx *= -1; }
            if (ky < waterY + 8) { ky = waterY + 8; k.vy *= -1; }
            if (ky > height - 10) { ky = height - 10; k.vy *= -1; }
            k.x = kx / width;
            k.y = ky / height;
            k.angle = Math.atan2(k.vy, k.vx);
          }

          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(k.angle);
          ctx.fillStyle = k.color;
          ctx.globalAlpha = theme === 'koi' ? 0.95 : 0.55;
          // Body
          ctx.beginPath();
          ctx.ellipse(0, 0, k.size, k.size * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          // Tail
          const wag = reducedMotion ? 0 : Math.sin(tick * 8 + idx) * 3;
          ctx.beginPath();
          ctx.moveTo(-k.size + 2, 0);
          ctx.lineTo(-k.size - 8, -5 + wag);
          ctx.lineTo(-k.size - 8, 5 + wag);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
      }

      // Blooming flowers (earned by completing habits!)
      const flowerColors = ['#F4A261', '#E76F51', '#E9C46A', '#F2B5D4', '#A8DADC'];
      for (let i = 0; i < bloomCount; i++) {
        const fx = width * (0.08 + ((i * 0.13) % 0.84));
        const fy = waterY - 4 + (i % 3) * 5;
        const sway = reducedMotion ? 0 : Math.sin(tick * 1.8 + i) * 1.5;
        ctx.strokeStyle = '#4B7456';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(fx, fy + 10);
        ctx.lineTo(fx + sway, fy);
        ctx.stroke();

        ctx.fillStyle = flowerColors[i % flowerColors.length];
        ctx.beginPath();
        ctx.arc(fx + sway, fy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF9E6';
        ctx.beginPath();
        ctx.arc(fx + sway, fy, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Snowflakes for winter or fireflies for night/evening
      if (theme === 'winter' || timeOfDay === 'night' || timeOfDay === 'evening') {
        particles.forEach((p) => {
          if (!reducedMotion) {
            p.y += theme === 'winter' ? p.speed : -p.speed * 0.5;
            p.x += p.drift;
            if (p.y > 1) p.y = 0;
            if (p.y < 0) p.y = 1;
            if (p.x > 1) p.x = 0;
            if (p.x < 0) p.x = 1;
          }
          ctx.fillStyle = theme === 'winter' ? '#FFFFFF' : '#F8DE8C';
          ctx.globalAlpha = p.alpha;
          ctx.beginPath();
          ctx.arc(p.x * width, p.y * height, p.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    drawFn = draw;
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [theme, timeOfDay, bloomCount, reducedMotion]);

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
      active: true,
    };
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={handlePointer}
      onPointerDown={handlePointer}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
      aria-label="Interactive nature planner scene"
      className={`block w-full h-full touch-none select-none ${className}`}
    />
  );
};
