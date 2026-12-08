import React from 'react';

interface BrandLogoProps {
  className?: string;
  alt?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'h-9 sm:h-10',
  alt = 'Braseiro São Pedro — Est. 2025',
}) => {
  return (
    <span
      className={`relative inline-block aspect-[4.2/1] w-auto overflow-hidden select-none shrink-0 ${className}`}
    >
      <img
        src="/assets/aistudio/Design_sem_nome__10__86ec6d51.png"
        alt={alt}
        className="absolute left-[-19.53%] top-[-40.98%] w-[138.65%] max-w-none h-auto pointer-events-none select-none [filter:brightness(0)_invert(1)_sepia(0.24)_saturate(1.35)_brightness(0.98)]"
      />
    </span>
  );
};
