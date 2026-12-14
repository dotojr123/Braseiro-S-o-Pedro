import React, { useCallback } from 'react';
import { GENERATED_ASSETS } from '../data/menuData';
import { HeroScrub } from './ui/hero-scrub';

interface HeroProps {
  onOpenReserve?: () => void;
}

const HERO_FRAME_COUNT = 121;

export const Hero: React.FC<HeroProps> = () => {
  const frameUrl = useCallback(
    (i: number) => `/assets/hero-frames/${String(i + 1).padStart(4, '0')}.webp`,
    []
  );

  return (
    <HeroScrub
      id="top"
      frameCount={HERO_FRAME_COUNT}
      frameUrl={frameUrl}
      titleTop="Braseiro"
      titleBottom="São Pedro"
      logoSrc="/assets/aistudio/teste__1080_x_1920_px___500_x_500_px___247_x_95_px___1__89f3571a.png"
      logoAlt="Braseiro São Pedro — Est. 2025"
      bgClassName="bg-[#0a0b0e]"
      accentHex="#14110b"
      fallbackPosterUrl={GENERATED_ASSETS.heroSteak}
      srTitle="Braseiro São Pedro — Fogo, Brasa e Alta Gastronomia em Petrópolis"
    />
  );
};
