import React from 'react';
import { StackSpread } from './ui/stack-spread';

interface HeroProps {
  onOpenReserve?: () => void;
  onOpenCardapio?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenReserve, onOpenCardapio }) => {
  return (
    <StackSpread
      id="top"
      scrollLength={280}
      stackScale={0.72}
      cardRadius={14}
      textFadeStart={0.22}
      onOpenReserve={onOpenReserve}
      onExploreMenu={onOpenCardapio}
    />
  );
};
