'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/utils';

export interface UniqueTestimonialItem {
  id: number | string;
  quote: string;
  author: string;
  role: string;
  initials: string;
  avatar?: string;
}

export const BRASEIRO_TESTIMONIALS: UniqueTestimonialItem[] = [
  {
    id: 1,
    quote:
      'A picanha na pedra vulcânica no ponto exato e o Arroz São Pedro com nata são simplesmente imperdíveis.',
    author: 'Mariana',
    role: 'Picanha da Brasa · Petrópolis',
    initials: 'MR',
  },
  {
    id: 2,
    quote:
      'Almoço executivo impecável no Centro de Petrópolis e chopp sempre trincando na temperatura certa.',
    author: 'Rafael',
    role: 'Almoço Executivo · Centro',
    initials: 'RD',
  },
  {
    id: 3,
    quote:
      'Cardápio kids caprichado, espaço para as crianças no pula-pula e drinks autorais excelentes.',
    author: 'Camila',
    role: 'Espaço Kids & Drinks · Petrópolis',
    initials: 'CA',
  },
  {
    id: 4,
    quote:
      'O cupim casqueirado na manteiga de garrafa virou parada obrigatória no fim de semana.',
    author: 'Lucas',
    role: 'Cupim do Braseiro · Petrópolis',
    initials: 'LF',
  },
  {
    id: 5,
    quote:
      'Carta de vinhos muito bem selecionada e atendimento atencioso do começo ao pudim da sobremesa.',
    author: 'Thiago',
    role: 'Carta de Vinhos · Petrópolis',
    initials: 'TP',
  },
];

export interface TestimonialsProps {
  items?: UniqueTestimonialItem[];
  className?: string;
}

function TestimonialAvatar({
  author,
  initials,
  src,
  isActive,
}: {
  author: string;
  initials: string;
  src?: string;
  isActive: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="relative flex-shrink-0">
      {src && !imgError ? (
        <img
          src={src}
          alt={author}
          loading="lazy"
          onError={() => setImgError(true)}
          className={cn(
            'w-8 h-8 rounded-full object-cover',
            'transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]',
            isActive ? 'ring-2 ring-[#14110b]/30' : 'ring-0 hover:scale-105'
          )}
        />
      ) : (
        <div
          aria-hidden="true"
          className={cn(
            'w-8 h-8 rounded-full flex items-center justify-center font-serif text-[12px] font-semibold tracking-wide',
            'transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]',
            isActive
              ? 'bg-[#14110b] text-[#eed4a3] ring-2 ring-[#14110b]/25'
              : 'bg-[#14161c] text-[#eed4a3] border border-[#d4a359]/45 hover:scale-105 hover:border-[#eed4a3]/75'
          )}
        >
          {initials}
        </div>
      )}
    </div>
  );
}

export function Testimonials({
  items = BRASEIRO_TESTIMONIALS,
  className,
}: TestimonialsProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayedQuote, setDisplayedQuote] = useState(items[0]?.quote ?? '');
  const [displayedRole, setDisplayedRole] = useState(items[0]?.role ?? '');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const swapTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  const handleSelect = (index: number) => {
    if (index === activeIndex || isAnimating || !items[index]) return;
    setIsAnimating(true);

    if (swapTimerRef.current !== null) window.clearTimeout(swapTimerRef.current);
    if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);

    swapTimerRef.current = window.setTimeout(() => {
      setDisplayedQuote(items[index].quote);
      setDisplayedRole(items[index].role);
      setActiveIndex(index);
      settleTimerRef.current = window.setTimeout(() => setIsAnimating(false), 400);
    }, 200);
  };

  if (!items.length) return null;

  return (
    <div className={cn('flex flex-col items-center gap-10 py-10 sm:py-16', className)}>
      {/* Quote Container */}
      <div className="relative px-6 sm:px-12 max-w-2xl">
        <span
          aria-hidden="true"
          className="absolute -left-1 -top-7 sm:-left-2 sm:-top-8 text-7xl sm:text-8xl font-serif text-[#d4a359]/[0.18] select-none pointer-events-none leading-none"
        >
          &ldquo;
        </span>

        <blockquote
          aria-live="polite"
          className={cn(
            'text-2xl md:text-3xl font-serif font-normal text-[#fbf1dc] text-center max-w-xl leading-relaxed transition-all duration-400 ease-out',
            isAnimating ? 'opacity-0 blur-sm scale-[0.98]' : 'opacity-100 blur-0 scale-100'
          )}
        >
          {displayedQuote}
        </blockquote>

        <span
          aria-hidden="true"
          className="absolute -right-1 -bottom-10 sm:-right-2 sm:-bottom-12 text-7xl sm:text-8xl font-serif text-[#d4a359]/[0.18] select-none pointer-events-none leading-none"
        >
          &rdquo;
        </span>
      </div>

      <div className="flex flex-col items-center gap-6 mt-2">
        {/* Role text */}
        <p
          className={cn(
            'text-xs text-[#dfb774] tracking-[0.2em] uppercase text-center transition-all duration-500 ease-out',
            isAnimating ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'
          )}
        >
          {displayedRole}
        </p>

        {/* Interactive expanding author pill row */}
        <div
          role="group"
          aria-label="Selecionar depoimento"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {items.map((testimonial, index) => {
            const isActive = activeIndex === index;
            const isHovered = hoveredIndex === index && !isActive;
            const showName = isActive || isHovered;

            return (
              <button
                key={testimonial.id}
                type="button"
                aria-pressed={isActive}
                aria-label={`Ver depoimento de ${testimonial.author}`}
                onClick={() => handleSelect(index)}
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                onFocus={() => setHoveredIndex(index)}
                onBlur={() => setHoveredIndex(null)}
                className={cn(
                  'relative flex items-center gap-0 rounded-full cursor-pointer outline-none',
                  'transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]',
                  'focus-visible:ring-2 focus-visible:ring-[#eed4a3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b0e]',
                  isActive
                    ? 'bg-[#eed4a3] shadow-[0_10px_28px_rgba(212,163,89,0.28)]'
                    : 'bg-transparent hover:bg-[#1b1d26]/90',
                  showName ? 'pr-4 pl-2 py-2' : 'p-0.5'
                )}
              >
                <TestimonialAvatar
                  author={testimonial.author}
                  initials={testimonial.initials}
                  src={testimonial.avatar}
                  isActive={isActive}
                />

                <div
                  className={cn(
                    'grid transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]',
                    showName
                      ? 'grid-cols-[1fr] opacity-100 ml-2'
                      : 'grid-cols-[0fr] opacity-0 ml-0'
                  )}
                >
                  <div className="overflow-hidden">
                    <span
                      className={cn(
                        'text-sm font-medium whitespace-nowrap block',
                        'transition-colors duration-300',
                        isActive ? 'text-[#14110b]' : 'text-[#f5efe6]'
                      )}
                    >
                      {testimonial.author}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
