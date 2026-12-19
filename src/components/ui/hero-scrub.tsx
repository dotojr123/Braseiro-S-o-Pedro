'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const PIN_VH_MULTIPLE = 3.2;
const IMMERSE_OVERFILL = 1.04;
const ENTRY_DELAY = 0.15;
const CARD_START_SCALE = 1;

export type HeroScrubProps = {
  id?: string;
  frameCount: number;
  frameUrl: (index: number) => string;
  titleTop: string;
  titleBottom: string;
  bgClassName?: string;
  accentHex?: string;
  defaultAspect?: number;
  fallbackPosterUrl?: string;
  srTitle?: string;
  logoSrc?: string;
  logoAlt?: string;
  topSlot?: React.ReactNode;
  bottomSlot?: React.ReactNode;
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

export function HeroScrub({
  id,
  frameCount,
  frameUrl,
  titleTop,
  titleBottom,
  bgClassName = 'bg-[#0a0b0e]',
  accentHex = '#14110b',
  defaultAspect = 16 / 9,
  fallbackPosterUrl,
  srTitle,
  logoSrc,
  logoAlt,
  topSlot,
  bottomSlot,
}: HeroScrubProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const lastDrawnRef = useRef<number>(-1);
  const bgRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const titleTopRef = useRef<HTMLParagraphElement>(null);
  const titleBottomRef = useRef<HTMLParagraphElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const topSlotRef = useRef<HTMLDivElement>(null);
  const bottomSlotRef = useRef<HTMLDivElement>(null);

  const [ready, setReady] = useState(false);
  const [framesOk, setFramesOk] = useState(true);
  const [aspect, setAspect] = useState<number>(defaultAspect);
  const reduced = usePrefersReducedMotion();

  const drawImageToCanvas = (canvas: HTMLCanvasElement, img: HTMLImageElement) => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.max(2, Math.round((rect.width || img.naturalWidth) * dpr));
    const targetH = Math.max(2, Math.round((rect.height || img.naturalHeight) * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx || !img.naturalWidth || !img.naturalHeight) return;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = targetW / targetH;

    // On landscape viewports displaying a portrait (9:16) video, render the full-height
    // sharp frame centered over matching studio black with feathered side edges.
    if (canvasRatio > imgRatio * 1.15) {
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, targetW, targetH);

      const drawH = targetH;
      const drawW = Math.round(drawH * imgRatio);
      const drawX = Math.round((targetW - drawW) / 2);

      // Main crisp foreground frame at full supersampled resolution
      ctx.drawImage(img, drawX, 0, drawW, drawH);

      // Smooth horizontal feather so the portrait frame melts seamlessly into the dark hero
      const fadeW = Math.max(32, Math.round(drawW * 0.14));
      const leftFade = ctx.createLinearGradient(drawX, 0, drawX + fadeW, 0);
      leftFade.addColorStop(0, 'rgba(5, 5, 7, 1)');
      leftFade.addColorStop(0.45, 'rgba(5, 5, 7, 0.55)');
      leftFade.addColorStop(1, 'rgba(5, 5, 7, 0)');
      ctx.fillStyle = leftFade;
      ctx.fillRect(drawX - 1, 0, fadeW + 2, targetH);

      const rightFade = ctx.createLinearGradient(drawX + drawW - fadeW, 0, drawX + drawW, 0);
      rightFade.addColorStop(0, 'rgba(5, 5, 7, 0)');
      rightFade.addColorStop(0.55, 'rgba(5, 5, 7, 0.55)');
      rightFade.addColorStop(1, 'rgba(5, 5, 7, 1)');
      ctx.fillStyle = rightFade;
      ctx.fillRect(drawX + drawW - fadeW - 1, 0, fadeW + 2, targetH);
      return;
    }

    // Portrait / matching aspect ratio: full-bleed crisp cover draw
    let drawW: number;
    let drawH: number;
    let drawX: number;
    let drawY: number;

    if (canvasRatio > imgRatio) {
      drawW = targetW;
      drawH = drawW / imgRatio;
      drawX = 0;
      drawY = (targetH - drawH) / 2;
    } else {
      drawH = targetH;
      drawW = drawH * imgRatio;
      drawX = (targetW - drawW) / 2;
      drawY = 0;
    }

    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  };

  useEffect(() => {
    let cancelled = false;
    let errored = 0;
    const count = reduced ? Math.min(1, frameCount) : frameCount;
    const images: HTMLImageElement[] = new Array(count);
    imagesRef.current = images;

    const onFirstReady = (img: HTMLImageElement) => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (canvas && img.naturalWidth && img.naturalHeight) {
        drawImageToCanvas(canvas, img);
        lastDrawnRef.current = 0;
        setAspect(img.naturalWidth / img.naturalHeight);
      }
      setReady(true);
    };

    const onErr = () => {
      errored++;
      if (!cancelled && (reduced || errored >= 5)) setFramesOk(false);
    };

    const loadOne = (i: number, onDone?: () => void) => {
      const img = new window.Image();
      img.decoding = 'async';
      if (i === 0) {
        (img as HTMLImageElement & { fetchPriority?: string }).fetchPriority = 'high';
      }
      const finish = () => {
        if (onDone) onDone();
      };
      img.onerror = () => {
        onErr();
        finish();
      };
      img.onload = () => {
        if (i === 0) onFirstReady(img);
        finish();
      };
      img.src = frameUrl(i);
      images[i] = img;
    };

    const queue: number[] = [];
    for (let i = 1; i < count; i++) queue.push(i);

    let timer: ReturnType<typeof setTimeout> | null = null;
    const startQueue = () => {
      if (cancelled || queue.length === 0) return;
      const MAX_CONCURRENT = 4;
      let active = 0;
      const pump = () => {
        while (!cancelled && active < MAX_CONCURRENT && queue.length > 0) {
          const idx = queue.shift()!;
          active++;
          loadOne(idx, () => {
            active--;
            if (!cancelled) pump();
          });
        }
      };
      pump();
    };

    loadOne(0, () => {
      if (!cancelled && !reduced) {
        timer = setTimeout(startQueue, 120);
      }
    });

    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled && !images[0]?.complete) setFramesOk(false);
    }, 4500);

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      window.clearTimeout(fallbackTimer);
    };
  }, [reduced, frameCount, frameUrl]);

  // Entry animation
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: ENTRY_DELAY });
      tl.from(bgRef.current, { opacity: 0, duration: 0.75, ease: 'power2.out' });
      tl.from(cardRef.current, { opacity: 0, duration: 0.65, ease: 'power3.out' }, 0.15);
      if (logoWrapRef.current) {
        tl.from(
          logoWrapRef.current,
          { opacity: 0, y: 24, scale: 0.94, duration: 0.65, ease: 'power3.out' },
          0.22
        );
      } else {
        if (titleTopRef.current) {
          tl.from(titleTopRef.current, { opacity: 0, y: 20, duration: 0.55, ease: 'power3.out' }, 0.22);
        }
        if (titleBottomRef.current) {
          tl.from(titleBottomRef.current, { opacity: 0, y: -20, duration: 0.55, ease: 'power3.out' }, 0.28);
        }
      }
      if (topSlotRef.current) {
        tl.from(topSlotRef.current, { opacity: 0, y: 12, duration: 0.45, ease: 'power3.out' }, 0.18);
      }
      if (bottomSlotRef.current) {
        tl.from(bottomSlotRef.current, { opacity: 0, y: 14, duration: 0.45, ease: 'power3.out' }, 0.34);
      }
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced, logoSrc]);

  // Scroll-driven choreography — sticky layout without ScrollTrigger pin
  useEffect(() => {
    if (reduced || !ready || !framesOk) return;
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const startScale = () => CARD_START_SCALE;
      const immerseScale = () => IMMERSE_OVERFILL;

      const isLoaded = (i: number) => {
        const img = imagesRef.current[i];
        return !!img && img.complete && img.naturalWidth > 0;
      };

      const drawFrame = (index: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        let useIdx = index;
        if (!isLoaded(useIdx)) {
          let found = -1;
          for (let d = 1; d < frameCount; d++) {
            if (useIdx - d >= 0 && isLoaded(useIdx - d)) {
              found = useIdx - d;
              break;
            }
            if (useIdx + d < frameCount && isLoaded(useIdx + d)) {
              found = useIdx + d;
              break;
            }
          }
          if (found === -1) return;
          useIdx = found;
        }
        if (lastDrawnRef.current === useIdx) return;
        const img = imagesRef.current[useIdx];
        if (!img) return;
        drawImageToCanvas(canvas, img);
        lastDrawnRef.current = useIdx;
      };

      const redrawCurrent = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const idx = lastDrawnRef.current >= 0 ? lastDrawnRef.current : 0;
        const img = imagesRef.current[idx];
        if (img && img.complete && img.naturalWidth > 0) {
          drawImageToCanvas(canvas, img);
        }
      };

      const resizeObserver =
        typeof ResizeObserver !== 'undefined' && canvasRef.current
          ? new ResizeObserver(redrawCurrent)
          : null;
      if (resizeObserver && canvasRef.current) {
        resizeObserver.observe(canvasRef.current);
      }

      gsap.set(cardRef.current, { scale: startScale(), transformOrigin: '50% 50%' });

      const master = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            const mapped = gsap.utils.clamp(0, 1, (p - 0.15) / 0.63);
            const frameIdx = Math.min(frameCount - 1, Math.floor(mapped * frameCount));
            drawFrame(frameIdx);
          },
        },
      });

      master.to(cardRef.current, { scale: 1.02, ease: 'power2.out', duration: 0.15 }, 0);
      if (logoWrapRef.current) {
        master.to(
          logoWrapRef.current,
          {
            y: -26,
            scale: 0.9,
            opacity: 0,
            ease: 'power2.inOut',
            duration: 0.18,
          },
          0
        );
      } else {
        if (titleTopRef.current) {
          master.to(
            titleTopRef.current,
            {
              x: () => (window.innerWidth < 768 ? '-70vw' : '-60vw'),
              ease: 'power2.inOut',
              duration: 0.15,
            },
            0
          );
        }
        if (titleBottomRef.current) {
          master.to(
            titleBottomRef.current,
            {
              x: () => (window.innerWidth < 768 ? '70vw' : '60vw'),
              ease: 'power2.inOut',
              duration: 0.15,
            },
            0
          );
        }
      }

      if (topSlotRef.current) {
        master.to(topSlotRef.current, { opacity: 0, y: -12, ease: 'power1.in', duration: 0.14 }, 0.04);
      }
      if (bottomSlotRef.current) {
        master.to(
          bottomSlotRef.current,
          { opacity: 0, y: 12, ease: 'power1.in', duration: 0.14 },
          0.04
        );
      }

      master.to(cardRef.current, { scale: immerseScale(), ease: 'power2.in', duration: 0.63 }, 0.15);
      if (!logoWrapRef.current) {
        if (titleTopRef.current) {
          master.to(titleTopRef.current, { opacity: 0, ease: 'power1.in', duration: 0.22 }, 0.15);
        }
        if (titleBottomRef.current) {
          master.to(titleBottomRef.current, { opacity: 0, ease: 'power1.in', duration: 0.22 }, 0.15);
        }
      }

      master.to(
        cardRef.current,
        { scale: startScale(), ease: 'power3.inOut', duration: 0.22 },
        0.78
      );
      if (logoWrapRef.current) {
        master.to(
          logoWrapRef.current,
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'power3.out',
            duration: 0.22,
          },
          0.78
        );
      } else {
        if (titleTopRef.current) {
          master.to(
            titleTopRef.current,
            {
              x: 0,
              opacity: 1,
              ease: 'power2.inOut',
              duration: 0.22,
            },
            0.78
          );
        }
        if (titleBottomRef.current) {
          master.to(
            titleBottomRef.current,
            {
              x: 0,
              opacity: 1,
              ease: 'power2.inOut',
              duration: 0.22,
            },
            0.78
          );
        }
      }
      if (topSlotRef.current) {
        master.to(
          topSlotRef.current,
          { opacity: 1, y: 0, ease: 'power2.out', duration: 0.18 },
          0.82
        );
      }
      if (bottomSlotRef.current) {
        master.to(
          bottomSlotRef.current,
          { opacity: 1, y: 0, ease: 'power2.out', duration: 0.18 },
          0.82
        );
      }

      ScrollTrigger.refresh();
      return () => {
        resizeObserver?.disconnect();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, [ready, framesOk, reduced, aspect, frameCount, logoSrc]);

  const tallHeight = reduced ? undefined : `${(PIN_VH_MULTIPLE + 1) * 100}vh`;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`relative w-full overflow-clip text-[#f5efe6] ${bgClassName} ${
        reduced ? 'min-h-[92svh]' : ''
      }`}
      style={tallHeight ? { height: tallHeight } : undefined}
      aria-label={srTitle || `${titleTop} ${titleBottom}`}
    >
      {srTitle && <h1 className="sr-only">{srTitle}</h1>}

      <div
        ref={stickyRef}
        className="sticky top-0 flex min-h-[100svh] h-[100svh] w-full flex-col items-center justify-center overflow-hidden"
      >
        <div
          ref={bgRef}
          aria-hidden="true"
          className="absolute inset-0 z-0"
          style={{ backgroundColor: accentHex }}
        />
        <div aria-hidden="true" className="absolute inset-0 z-0 bg-black/35" />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 48% at 50% 38%, rgba(212, 163, 89, 0.2) 0%, rgba(0, 0, 0, 0) 60%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 52%, rgba(10, 11, 14, 0.72) 100%)',
          }}
        />

        {topSlot && (
          <div
            ref={topSlotRef}
            className="absolute inset-x-4 top-[84px] sm:top-[92px] z-20 flex flex-col items-center text-center pointer-events-none"
          >
            <div className="pointer-events-auto">{topSlot}</div>
          </div>
        )}

        <div className="relative z-10 flex h-full w-full flex-col items-center justify-end pb-24 sm:pb-28 md:pb-12 gap-2 sm:gap-3">
          <div
            ref={cardRef}
            className="absolute inset-0 z-0 h-full w-full overflow-hidden will-change-transform bg-[#050507]"
          >
            {framesOk ? (
              <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="block h-full w-full"
              />
            ) : (
              fallbackPosterUrl && (
                <img
                  src={fallbackPosterUrl}
                  alt={srTitle || `${titleTop} ${titleBottom}`}
                  className="h-full w-full object-cover"
                />
              )
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050507]/45 via-transparent to-[#050507]/72"
            />
          </div>

          {logoSrc ? (
            <div
              ref={logoWrapRef}
              aria-hidden="true"
              className="relative z-10 flex items-center justify-center px-6 select-none will-change-transform"
            >
              <img
                src={logoSrc}
                alt={logoAlt || ''}
                width={247}
                height={95}
                className="w-[240px] sm:w-[300px] md:w-[340px] h-auto object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.85)]"
              />
            </div>
          ) : (
            <>
              <p
                ref={titleTopRef}
                aria-hidden="true"
                className="relative z-10 font-serif font-semibold uppercase text-[#eed4a3] text-center select-none will-change-transform drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)]"
                style={{
                  fontSize: 'clamp(2.75rem, 8.5vw, 6.75rem)',
                  lineHeight: 0.88,
                  letterSpacing: '-0.03em',
                }}
              >
                {titleTop}
              </p>

              <p
                ref={titleBottomRef}
                aria-hidden="true"
                className="relative z-10 font-serif font-semibold italic uppercase text-[#d4a359] text-center select-none will-change-transform drop-shadow-[0_4px_24px_rgba(0,0,0,0.75)]"
                style={{
                  fontSize: 'clamp(2.75rem, 8.5vw, 6.75rem)',
                  lineHeight: 0.88,
                  letterSpacing: '-0.03em',
                }}
              >
                {titleBottom}
              </p>
            </>
          )}
        </div>

        {bottomSlot && (
          <div
            ref={bottomSlotRef}
            className="absolute inset-x-4 bottom-[74px] sm:bottom-[80px] md:bottom-8 z-20 flex flex-col items-center text-center pointer-events-none"
          >
            <div className="pointer-events-auto">{bottomSlot}</div>
          </div>
        )}
      </div>
    </section>
  );
}
