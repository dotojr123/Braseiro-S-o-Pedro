import React from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { MOTION_EASE } from '../motion/MotionSitePrimitives';

export interface CategoryPageProps {
  onSelectCategory: (category: import('../../types').MenuTabId) => void;
  onBackToMenu: () => void;
  onNavigateHome: () => void;
  onOpenReserve: (notes?: string) => void;
}

interface CategorySearchBarProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  resultCount?: number;
}

export const CategorySearchBar: React.FC<CategorySearchBarProps> = ({
  id,
  value,
  onChange,
  placeholder,
  resultCount,
}) => (
  <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
    <label htmlFor={id} className="sr-only">
      {placeholder}
    </label>
    <div className="flex items-center gap-2.5 min-h-[46px] w-full sm:w-[300px] px-4 rounded-full border border-[#d4a359]/32 bg-[#14161c]/90 focus-within:border-[#eed4a3] transition-colors">
      <Search size={16} className="text-[#dfb774] shrink-0" aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 min-w-0 bg-transparent text-sm text-[#fbf1dc] placeholder:text-[#9ca0ab] focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpar busca"
          className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[#eed4a3] hover:bg-[#d4a359]/20 cursor-pointer"
        >
          <X size={15} />
        </button>
      )}
    </div>
    {typeof resultCount === 'number' && value.trim().length > 0 && (
      <span className="text-xs text-[#a6aab5] tabular-nums whitespace-nowrap">
        {resultCount} {resultCount === 1 ? 'opção encontrada' : 'opções encontradas'}
      </span>
    )}
  </div>
);

interface CategoryEmptyStateProps {
  query: string;
  categoryLabel: string;
  onClear: () => void;
}

export const CategoryEmptyState: React.FC<CategoryEmptyStateProps> = ({
  query,
  categoryLabel,
  onClear,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, ease: MOTION_EASE }}
    className="py-12 px-6 rounded-2xl border border-[#d4a359]/25 bg-[#12141b]/88 text-center"
  >
    <p className="font-serif text-3xl text-[#eed4a3] mb-2">Nenhum item encontrado</p>
    <p className="text-sm text-[#a6aab5] mb-5 max-w-md mx-auto">
      Não encontramos opções para &ldquo;{query.trim()}&rdquo; em {categoryLabel}.
    </p>
    <button
      type="button"
      onClick={onClear}
      className="inline-flex items-center justify-center min-h-[42px] px-6 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold cursor-pointer"
    >
      Limpar filtro
    </button>
  </motion.div>
);

interface MotionDishRowProps {
  index: number;
  price: string;
  name: string;
  description?: string;
  badgeText?: string;
  onReserve: () => void;
  actionSlot?: React.ReactNode;
}

export const MotionDishRow: React.FC<MotionDishRowProps> = ({
  index,
  price,
  name,
  description,
  badgeText,
  onReserve,
  actionSlot,
}) => (
  <motion.li
    layout
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{
      duration: 0.36,
      delay: Math.min(index * 0.03, 0.24),
      ease: MOTION_EASE,
    }}
    className="group relative grid grid-cols-[minmax(86px,120px)_minmax(0,1fr)_auto] sm:items-center gap-3 sm:gap-6 py-4.5 px-3 hover:bg-[#d4a359]/[0.055] transition-colors duration-200"
  >
    <span className="font-serif text-xl sm:text-2xl font-semibold text-[#eed4a3] tabular-nums whitespace-nowrap">
      {price}
    </span>

    <div className="min-w-0">
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <p className="text-base font-semibold text-[#fbf1dc] group-hover:text-[#eed4a3] transition-colors">
          {name}
        </p>
        {badgeText && (
          <span className="text-[11px] font-medium text-[#dfb774]/90 tracking-[0.04em]">
            · {badgeText}
          </span>
        )}
      </div>
      {description && (
        <p className="text-sm text-[#a6aab5] mt-1 leading-snug max-w-[62ch]">
          {description}
        </p>
      )}
    </div>

    <div className="flex items-center gap-3 justify-end">
      {actionSlot}
      <button
        type="button"
        onClick={onReserve}
        className="inline-flex items-center gap-1 min-h-[36px] text-xs font-semibold text-[#eed4a3] hover:text-[#fbf1dc] underline underline-offset-4 decoration-[#d4a359]/80 whitespace-nowrap shrink-0 cursor-pointer"
      >
        <span>Reservar</span>
        <ArrowUpRight
          size={13}
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        />
      </button>
    </div>
  </motion.li>
);
