import React, { useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { MenuTabId } from '../../types';
import { CARDAPIO_CATEGORIES } from '../../utils/menuFilter';

export const MOTION_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const MOTION_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 34,
  mass: 0.8,
};

/**
 * Top hairline gold scroll progress indicator.
 */
export const MotionScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2px] z-50 origin-left pointer-events-none bg-gradient-to-r from-[#c99748] via-[#f6deb0] to-[#d4a154] shadow-[0_0_12px_rgba(238,212,163,0.65)]"
    />
  );
};

interface MotionRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Viewport-triggered fade + subtle translateY entrance.
 */
export const MotionReveal: React.FC<MotionRevealProps> = ({
  children,
  className = '',
  delay = 0,
  y = 22,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.62, delay, ease: MOTION_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface MotionTextSplitProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  delay?: number;
}

/**
 * Word-by-word masked vertical slide-in for editorial display headings.
 */
export const MotionTextSplit: React.FC<MotionTextSplitProps> = ({
  text,
  as = 'h1',
  className = '',
  delay = 0.05,
}) => {
  const words = text.split(/\s+/).filter(Boolean);
  const Tag = as;

  return (
    <Tag className={`${className} text-balance`}>
      {words.map((word, index) => (
        <React.Fragment key={`${word}-${index}`}>
          <span className="inline-block overflow-hidden align-top pb-[0.06em] -mb-[0.06em]">
            <motion.span
              className="inline-block"
              initial={{ y: '105%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              transition={{
                duration: 0.65,
                delay: delay + index * 0.055,
                ease: MOTION_EASE,
              }}
            >
              {word}
            </motion.span>
          </span>
          {index < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </Tag>
  );
};

interface MotionParallaxHeroFrameProps {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  className?: string;
  overlayClassName?: string;
  children?: React.ReactNode;
}

/**
 * Scroll-linked parallax media frame with error fallback and subtle hover zoom.
 */
export const MotionParallaxHeroFrame: React.FC<MotionParallaxHeroFrameProps> = ({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[4/3]',
  className = '',
  overlayClassName = 'bg-gradient-to-t from-[#08090c]/80 via-[#08090c]/15 to-transparent',
  children,
}) => {
  const containerRef = useRef<HTMLElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.1, 1.05, 1.1]);

  return (
    <motion.figure
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.96, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.72, delay: 0.14, ease: MOTION_EASE }}
      className={`group relative ${aspectClass} rounded-2xl overflow-hidden border border-[#d4a359]/28 bg-[#14161c] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)] ${className}`}
    >
      {!imgFailed ? (
        <motion.div style={{ y, scale }} className="absolute inset-[-8%] will-change-transform">
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </motion.div>
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#1d1914] via-[#12141a] to-[#08090c]"
          aria-hidden="true"
        />
      )}

      <div className={`absolute inset-0 pointer-events-none ${overlayClassName}`} aria-hidden="true" />

      {children}

      {caption && (
        <figcaption className="absolute bottom-3.5 left-4 right-4 text-[11px] sm:text-xs font-medium text-[#eed4a3]/90 tracking-[0.04em]">
          {caption}
        </figcaption>
      )}
    </motion.figure>
  );
};

interface MotionSpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

/**
 * Interactive pointer-tracked subtle gold spotlight card with spring lift.
 */
export const MotionSpotlightCard: React.FC<MotionSpotlightCardProps> = ({
  children,
  className = '',
  onClick,
  ariaLabel,
}) => {
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setSpot({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setSpot((prev) => ({ ...prev, active: false }));
  };

  const interactiveProps = onClick
    ? {
        role: 'button' as const,
        tabIndex: 0,
        'aria-label': ariaLabel,
        onClick,
        onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        },
      }
    : {};

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={{ y: -4 }}
      whileTap={onClick ? { scale: 0.985 } : undefined}
      transition={{ duration: 0.22, ease: MOTION_EASE }}
      className={`relative overflow-hidden rounded-2xl border border-[#d4a359]/22 bg-[#12141b]/92 transition-colors duration-200 hover:border-[#d4a359]/50 ${
        onClick ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eed4a3]' : ''
      } ${className}`}
      {...interactiveProps}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(380px circle at ${spot.x}% ${spot.y}%, rgba(212,163,89,0.13), transparent 62%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
};

interface MotionMarqueeStripProps {
  items: string[];
  className?: string;
}

/**
 * Editorial looping highlight strip that pauses on hover and respects reduced motion.
 */
export const MotionMarqueeStrip: React.FC<MotionMarqueeStripProps> = ({
  items,
  className = '',
}) => {
  const repeated = [...items, ...items];

  return (
    <div
      className={`marquee-wrap relative overflow-hidden border-y border-[#d4a359]/18 py-3.5 select-none ${className}`}
      aria-hidden="true"
    >
      <div
        className="marquee-track flex w-max items-center gap-8"
        style={{ animation: 'marquee 34s linear infinite' }}
      >
        {repeated.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex items-center gap-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#eed4a3]/80 whitespace-nowrap"
          >
            <span>{label}</span>
            <span className="h-1 w-1 rounded-full bg-[#d4a359]/65" />
          </span>
        ))}
      </div>
    </div>
  );
};

interface MotionCategoryTabsProps {
  activeCategory: MenuTabId;
  onSelectCategory: (category: MenuTabId) => void;
}

/**
 * Shared-layout animated 7-category navigation switcher across all official sections.
 */
export const MotionCategoryTabs: React.FC<MotionCategoryTabsProps> = ({
  activeCategory,
  onSelectCategory,
}) => {
  return (
    <nav
      aria-label="Categorias Oficiais do Cardápio"
      className="flex items-center gap-1.5 overflow-x-auto pb-2 pt-3.5 -mx-1 px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-nowrap lg:justify-between"
    >
      {CARDAPIO_CATEGORIES.map((cat) => {
        const isActive = cat.id === activeCategory;
        return (
          <button
            key={cat.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelectCategory(cat.id)}
            className={`relative inline-flex items-center justify-center min-h-[38px] px-3 xl:px-3.5 rounded-full text-[11.5px] xl:text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ${
              isActive
                ? 'text-[#14110b]'
                : 'text-[#d6d0c4] hover:text-[#fbf1dc] border border-[#d4a359]/22 bg-[#14161c]/75 hover:border-[#d4a359]/55'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="braseiro-active-category-pill"
                transition={MOTION_SPRING}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] shadow-[0_6px_18px_rgba(212,163,89,0.28)]"
              />
            )}
            <span className="relative z-10">
              {cat.index}. {cat.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export interface GroupFilterOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface MotionGroupFilterProps<T extends string> {
  options: GroupFilterOption<T>[];
  activeId: T;
  onChange: (id: T) => void;
  layoutId: string;
  ariaLabel: string;
}

/**
 * Interactive sub-group filter bar with shared-layout spring underline/pill.
 */
export function MotionGroupFilter<T extends string>({
  options,
  activeId,
  onChange,
  layoutId,
  ariaLabel,
}: MotionGroupFilterProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#d4a359]/20 bg-[#12141b]/85 p-1.5"
    >
      {options.map((opt) => {
        const isActive = opt.id === activeId;
        return (
          <button
            key={opt.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(opt.id)}
            className={`relative min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ${
              isActive ? 'text-[#14110b]' : 'text-[#d6d0c4] hover:text-[#fbf1dc]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={MOTION_SPRING}
                aria-hidden="true"
                className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135]"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              <span>{opt.label}</span>
              {typeof opt.count === 'number' && (
                <span
                  className={`tabular-nums text-[10px] ${
                    isActive ? 'text-[#14110b]/75' : 'text-[#a6aab5]'
                  }`}
                >
                  {opt.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface MotionReserveButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'gold' | 'outline';
  className?: string;
}

/**
 * Tactile spring-feedback CTA button with subtle diagonal arrow drift.
 */
export const MotionReserveButton: React.FC<MotionReserveButtonProps> = ({
  label,
  onClick,
  variant = 'gold',
  className = '',
}) => {
  const baseClass =
    variant === 'gold'
      ? 'bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] shadow-[0_10px_28px_rgba(212,163,89,0.26)]'
      : 'border border-[#d4a359]/42 bg-[#14161c]/85 text-[#eed4a3] hover:border-[#eed4a3] hover:text-[#fbf1dc]';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.16, ease: MOTION_EASE }}
      className={`group inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 ${baseClass} ${className}`}
    >
      <span>{label}</span>
      <ArrowUpRight
        size={16}
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </motion.button>
  );
};
