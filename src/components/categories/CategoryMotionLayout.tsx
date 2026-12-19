import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { RESTAURANT_INFO } from '../../data/menuData';
import { MenuTabId } from '../../types';
import { CARDAPIO_CATEGORIES } from '../../utils/menuFilter';
import {
  MOTION_EASE,
  MotionCategoryTabs,
  MotionScrollProgress,
} from '../motion/MotionSitePrimitives';

interface CategoryMotionLayoutProps {
  category: Exclude<MenuTabId, 'bebidas'>;
  onSelectCategory: (category: MenuTabId) => void;
  onBackToMenu: () => void;
  onNavigateHome: () => void;
  children: React.ReactNode;
}

/**
 * Shared editorial shell for the six non-drink official menu categories.
 * Provides scroll progress, backdrop atmosphere, 7-category animated switcher,
 * and prev/next category traversal including direct transition to Bebidas & Drinks.
 */
export const CategoryMotionLayout: React.FC<CategoryMotionLayoutProps> = ({
  category,
  onSelectCategory,
  onBackToMenu,
  onNavigateHome,
  children,
}) => {
  const [bgFailed, setBgFailed] = useState(false);

  const { current, prev, next } = useMemo(() => {
    const idx = Math.max(
      0,
      CARDAPIO_CATEGORIES.findIndex((c) => c.id === category)
    );
    const total = CARDAPIO_CATEGORIES.length;
    return {
      current: CARDAPIO_CATEGORIES[idx],
      prev: CARDAPIO_CATEGORIES[(idx - 1 + total) % total],
      next: CARDAPIO_CATEGORIES[(idx + 1) % total],
    };
  }, [category]);

  return (
    <div className="min-h-screen bg-[#08090c] text-[#f5efe6] relative overflow-x-clip">
      <MotionScrollProgress />

      {/* Atmospheric backdrop image with graceful dark gradient scrim */}
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        {!bgFailed && (
          <img
            src="/assets/aistudio/teste__1080_x_1920_px__fd2f61cb.png"
            alt=""
            className="w-full h-full object-cover object-center opacity-45"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 15%, rgba(8,9,12,0.52) 0%, rgba(8,9,12,0.9) 72%, rgba(5,6,9,0.97) 100%)',
          }}
        />
      </div>

      <main className="relative z-10 max-w-[1180px] mx-auto px-5 sm:px-8 pt-28 pb-28 md:pb-20">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#d4a359]/20">
          <button
            type="button"
            onClick={onBackToMenu}
            className="group inline-flex items-center gap-2 text-sm font-medium text-[#eed4a3] hover:text-[#fbf1dc] transition-colors cursor-pointer"
          >
            <ArrowLeft
              size={16}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-1"
            />
            <span>Todo o Cardápio</span>
          </button>

          <p className="text-xs text-[#a6aab5] tabular-nums">
            <span>{current.index} / 07</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{current.itemCountLabel}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span className="text-[#eed4a3]">{current.priceHighlight}</span>
          </p>
        </div>

        {/* Animated 7-Category Switcher */}
        <div className="border-b border-[#d4a359]/15 pb-3">
          <MotionCategoryTabs
            activeCategory={category}
            onSelectCategory={onSelectCategory}
          />
        </div>

        {/* Active Category Body */}
        <motion.div
          key={category}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: MOTION_EASE }}
        >
          {children}
        </motion.div>

        {/* Prev / Next Category Editorial Traversal */}
        <nav
          aria-label="Navegar entre categorias"
          className="mt-20 pt-8 border-t border-[#d4a359]/22 grid sm:grid-cols-2 gap-4"
        >
          <button
            type="button"
            onClick={() => onSelectCategory(prev.id)}
            className="group text-left rounded-2xl border border-[#d4a359]/22 bg-[#12141b]/82 px-5 py-4 hover:border-[#d4a359]/55 transition-colors duration-200 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a6aab5]">
              <ArrowLeft
                size={13}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-1"
              />
              <span>Categoria anterior</span>
            </span>
            <span className="block mt-1 font-serif text-2xl font-semibold text-[#fbf1dc] group-hover:text-[#eed4a3] transition-colors">
              {prev.index}. {prev.label}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectCategory(next.id)}
            className="group text-left sm:text-right rounded-2xl border border-[#d4a359]/22 bg-[#12141b]/82 px-5 py-4 hover:border-[#d4a359]/55 transition-colors duration-200 cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#a6aab5] sm:justify-end">
              <span>Próxima categoria</span>
              <ArrowRight
                size={13}
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1"
              />
            </span>
            <span className="block mt-1 font-serif text-2xl font-semibold text-[#fbf1dc] group-hover:text-[#eed4a3] transition-colors">
              {next.index}. {next.label}
            </span>
          </button>
        </nav>

        {/* Quiet Return Footer */}
        <div className="mt-10 pt-6 border-t border-[#d4a359]/15 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onNavigateHome}
            className="text-sm text-[#a6aab5] hover:text-[#fbf1dc] transition-colors cursor-pointer"
          >
            ← Voltar à página inicial
          </button>
          <p className="text-xs text-[#9ca0ab]">
            {RESTAURANT_INFO.address} · {RESTAURANT_INFO.hours}
          </p>
        </div>
      </main>
    </div>
  );
};
