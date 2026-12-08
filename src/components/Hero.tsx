import React, { useRef, useState } from 'react';
import { Flame } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { GENERATED_ASSETS } from '../data/menuData';
import Magnet from './reactbits/Magnet';
import ShinyText from './reactbits/ShinyText';
import SplitText from './reactbits/SplitText';
import { OpenNowBadge } from './OpenNowBadge';
import StarBorder from './reactbits/StarBorder';
import EmberBackground from './reactbits/EmberBackground';
import RevealOnScroll from './reactbits/RevealOnScroll';

interface HeroProps {
  onOpenReserve: () => void;
}

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export const Hero: React.FC<HeroProps> = ({ onOpenReserve }) => {
  const [videoFailed, setVideoFailed] = useState(false);
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], [0, 36]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.06]);

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative min-h-[92svh] pt-28 pb-16 flex flex-col items-center justify-center overflow-hidden bg-[#0c0d11]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 80% 55% at 50% 34%, rgba(212, 163, 89, 0.13) 0%, rgba(15, 16, 20, 0) 70%)',
      }}
    >
      {/* Floating ember glow behind the hero media */}
      <EmberBackground />

      {/* Golden Ambient Contour Waves */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none opacity-25 z-0"
        viewBox="0 0 1440 600"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M-80 280 C240 120, 480 390, 790 220 C1060 70, 1280 260, 1520 150"
          stroke="url(#goldWave)"
          strokeWidth="1.1"
        />
        <path
          d="M-80 305 C260 145, 500 410, 810 245 C1080 95, 1300 285, 1520 175"
          stroke="url(#goldWave)"
          strokeWidth="0.9"
          opacity="0.7"
        />
        <path
          d="M-80 330 C280 170, 520 430, 830 270 C1100 120, 1320 310, 1520 200"
          stroke="url(#goldWave)"
          strokeWidth="0.8"
          opacity="0.45"
        />
        <defs>
          <linearGradient id="goldWave" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#d4a359" stopOpacity="0" />
            <stop offset="0.35" stopColor="#eed4a3" stopOpacity="0.85" />
            <stop offset="0.7" stopColor="#c99748" stopOpacity="0.7" />
            <stop offset="1" stopColor="#d4a359" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      <div className="relative z-10 w-full max-w-[1200px] mx-auto px-5 sm:px-8">
        <OpenNowBadge />

        <div className="flex flex-col lg:flex-row items-center gap-8 sm:gap-12 text-center lg:text-left">
          <div className="flex-1 lg:flex-0.5">
            <p className="text-xs tracking-[0.2em] uppercase mb-3 text-[#dfb774]">
              <ShinyText
                text="Est. 2025 · Centro Histórico, Petrópolis — RJ · Todos os dias 11h às 01h"
                color="#c89f55"
                shineColor="#fff8eb"
                speed={3.2}
                delay={1.6}
              />
            </p>

            <RevealOnScroll direction="up" distance={40} duration={0.9} delay={80}>
              <h2
                className="font-serif font-medium text-[clamp(2.2rem,6vw,4rem)] leading-[1.1] text-[#eed4a3] tracking-[-0.01em] mb-6"
              >
                Experience Culinary<br />
                <span className="text-[#d4a359] italic">Excellence.</span>
              </h2>
            </RevealOnScroll>

            <p className="max-w-[42ch] text-[clamp(0.9rem,1.2vw,1rem)] font-light text-[#b7bac4] leading-relaxed mb-8">
              Uma jornada de sabor, arte e ambiente refinado, criada para o paladar exigente.
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Magnet
                padding={56}
                magnetStrength={4}
                maxOffset={8}
                scale={1.03}
                wrapperClassName="w-full sm:w-auto max-w-[300px]"
                innerClassName="w-full sm:w-auto"
              >
                <button
                  type="button"
                  onClick={onOpenReserve}
                  className="inline-flex items-center justify-center min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-sm font-semibold tracking-[0.02em] whitespace-nowrap shadow-[0_8px_28px_rgba(212,163,89,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#eed4a3] w-full sm:w-auto"
                >
                  Reserve uma Mesa
                </button>
              </Magnet>

              <StarBorder
                as="a"
                href="#cardapio-completo"
                color="#f6deb0"
                trailColor="#d4a359"
                backgroundColor="rgba(22, 23, 29, 0.85)"
                textColor="#fbf1dc"
                borderColor="rgba(212, 163, 89, 0.42)"
                radius={999}
                duration={7}
                stars={2}
                sparkle={false}
                hover="brighten"
                className="min-h-[48px] px-7 py-3 text-sm font-medium tracking-[0.02em] whitespace-nowrap w-full sm:w-auto max-w-[300px]"
              >
                Explorar Cardápio
              </StarBorder>
            </div>
          </div>

          <div className="flex-1 lg:flex-0.5 flex items-center justify-center lg:justify-end">
            <motion.div
              style={{ y: mediaY, scale: mediaScale }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, ease: LUXURY_EASE }}
              className="relative w-full max-w-[740px] aspect-[16/9] flex items-center justify-center will-change-transform"
            >
              <div
                aria-hidden="true"
                className="absolute inset-[10%] rounded-full bg-[#d4a359]/20 blur-3xl z-0"
              />
              {!videoFailed ? (
                <video
                  src="/assets/aistudio/v_deo_cinematogr_fico_2dc960fc_a14c287e.mp4"
                  poster={GENERATED_ASSETS.heroSteak}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="metadata"
                  aria-label="Vídeo cinematográfico de corte nobre grelhado na brasa com alecrim no Braseiro São Pedro"
                  onError={() => setVideoFailed(true)}
                  className="relative z-10 w-full h-full object-cover rounded-[28px] brightness-95 contrast-105"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(ellipse 78% 76% at 50% 50%, #000 48%, rgba(0, 0, 0, 0.72) 72%, transparent 98%)',
                    maskImage:
                      'radial-gradient(ellipse 78% 76% at 50% 50%, #000 48%, rgba(0, 0, 0, 0.72) 72%, transparent 98%)',
                  }}
                />
              ) : (
                <div className="relative z-10 w-full h-full rounded-[28px] border border-[#d4a359]/25 bg-gradient-to-br from-[#1b1c24] to-[#0d0e12] flex flex-col items-center justify-center gap-3">
                  <Flame size={42} className="text-[#dfb774]" />
                  <span className="font-serif text-xl text-[#eed4a3]">
                    Braseiro São Pedro — Fogo &amp; Brasa
                  </span>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
