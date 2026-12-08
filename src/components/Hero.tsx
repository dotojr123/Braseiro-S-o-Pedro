import React, { useCallback } from 'react';
import { GENERATED_ASSETS } from '../data/menuData';
import { HeroScrub } from './ui/hero-scrub';

interface HeroProps {
  onOpenReserve?: () => void;
}

const HERO_FRAME_COUNT = 115;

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
      bgClassName="bg-[#0a0b0e]"
      accentHex="#14110b"
      fallbackPosterUrl={GENERATED_ASSETS.heroSteak}
      srTitle="Braseiro São Pedro — Fogo, Brasa e Alta Gastronomia em Petrópolis"
    />
  );
};
