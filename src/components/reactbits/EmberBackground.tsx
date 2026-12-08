'use client';

import { useEffect, useRef } from 'react';

const EMBER_COUNT = 24;

type Ember = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  fadeDir: number;
  hue: number;
  life: number;
  maxLife: number;
};

const EmberBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.parentElement?.getBoundingClientRect() || { width: 0, height: 0 };
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    window.addEventListener('resize', resize);
    resize();

    const embers: Ember[] = Array.from({ length: EMBER_COUNT }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(Math.random() * 0.6 + 0.2),
      size: Math.random() * 6 + 2,
      opacity: 0,
      fadeDir: 1,
      hue: 20 + Math.random() * 40,
      life: 0,
      maxLife: Math.random() * 120 + 60,
    }));

    const frame = () => {
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);

      ctx.clearRect(0, 0, w, h);

      embers.forEach((e) => {
        e.x += e.vx;
        e.y += e.vy;
        e.life += 1;

        // fade in/out
        e.opacity += 0.015 * e.fadeDir;
        if (e.opacity >= 1) {
          e.opacity = 1;
          e.fadeDir = -1;
        } else if (e.opacity <= 0) {
          e.opacity = 0;
          e.fadeDir = 1;
          e.x = Math.random() * w;
          e.y = h + 10;
          e.life = 0;
          e.maxLife = Math.random() * 120 + 60;
        }

        if (e.life > e.maxLife || e.y < -20) {
          e.x = Math.random() * w;
          e.y = h + 10;
          e.life = 0;
          e.maxLife = Math.random() * 120 + 60;
          e.opacity = 0;
          e.fadeDir = 1;
        }

        const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.size * 4);
        glow.addColorStop(0, `hsla(${e.hue}, 90%, 60%, ${e.opacity * 0.6})`);
        glow.addColorStop(1, `hsla(${e.hue}, 90%, 60%, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size * 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `hsla(${e.hue}, 100%, 70%, ${e.opacity * 0.4})`;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
        ctx.fill();
      });

      rafRef.current = requestAnimationFrame(frame);
    };

    frame();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 -z-10 pointer-events-none"
      style={{ width: '100%', height: '100%' }}
    />
  );
};

export default EmberBackground;
