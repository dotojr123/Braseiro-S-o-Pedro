import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Flame } from 'lucide-react';
import {
  CORTES_DA_BRASA,
  DONENESS_GUIDE,
  GENERATED_ASSETS,
  RESTAURANT_INFO,
} from '../../data/menuData';
import { filterCutsList } from '../../utils/menuFilter';
import {
  MOTION_EASE,
  MOTION_SPRING,
  MotionGroupFilter,
  MotionMarqueeStrip,
  MotionParallaxHeroFrame,
  MotionReserveButton,
  MotionReveal,
  MotionSpotlightCard,
  MotionTextSplit,
} from '../motion/MotionSitePrimitives';
import { CategoryMotionLayout } from './CategoryMotionLayout';
import {
  CategoryEmptyState,
  CategoryPageProps,
  CategorySearchBar,
} from './CategorySharedParts';

type PortionMode = 'ambos' | '300g' | '600g';

const CUT_FEATURE_HIGHLIGHTS = [
  {
    name: 'Picanha',
    note: 'Corte nobre clássico da casa em 300g ou 600g.',
    priceLabel: '300g R$ 119 · 600g R$ 199',
    image: '/assets/aistudio/3_1df3acbd.png',
    alt: 'Picanha preparada na brasa do Braseiro São Pedro',
  },
  {
    name: 'Chorizo',
    note: 'Suculência intensa e capa dourada na grelha.',
    priceLabel: '300g R$ 99 · 600g R$ 189',
    image: '/assets/aistudio/1_14623eb6.png',
    alt: 'Bife de Chorizo preparado na brasa',
  },
];

export const CortesPage: React.FC<CategoryPageProps> = ({
  onSelectCategory,
  onBackToMenu,
  onNavigateHome,
  onOpenReserve,
}) => {
  const [search, setSearch] = useState('');
  const [portionMode, setPortionMode] = useState<PortionMode>('ambos');
  const [selectedDonenessIdx, setSelectedDonenessIdx] = useState(2); // "Ao ponto" default
  const [comboAdded, setComboAdded] = useState(false);

  const filteredCuts = useMemo(() => filterCutsList(search), [search]);
  const activeDoneness = DONENESS_GUIDE[selectedDonenessIdx];

  const getCutDisplayPrice = (half: string, full: string) => {
    if (portionMode === '300g') {
      return half === '—' ? `Apenas 600g · ${full}` : half;
    }
    if (portionMode === '600g') return full;
    return half === '—' ? `600g ${full}` : `${half} · ${full}`;
  };

  const buildReserveNote = (cutName: string) => {
    const portionText =
      portionMode === '300g'
        ? ' (300g)'
        : portionMode === '600g'
          ? ' (600g)'
          : '';
    const comboText = comboAdded ? ' + Combo Braseiro (3 acompanhamentos)' : '';
    return `Preferência de reserva: Corte ${cutName}${portionText} — ${activeDoneness.title}${comboText}`;
  };

  return (
    <CategoryMotionLayout
      category="cortes"
      onSelectCategory={onSelectCategory}
      onBackToMenu={onBackToMenu}
      onNavigateHome={onNavigateHome}
    >
      {/* Dramatic Hero */}
      <section className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center pt-10 pb-12">
        <div className="space-y-5">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: MOTION_EASE }}
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#dfb774]"
          >
            Seção Oficial 02 · {RESTAURANT_INFO.name}
          </motion.p>

          <MotionTextSplit
            text="Cortes da Brasa"
            className="font-serif text-5xl sm:text-7xl font-semibold text-[#fbf1dc] leading-[0.95] tracking-[-0.015em]"
          />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.16, ease: MOTION_EASE }}
            className="text-base sm:text-lg text-[#d6d0c4] max-w-[52ch] leading-relaxed"
          >
            Picanha, Chorizo, Baby Beef, Maminha, Cupim, Fraldinha e Galeto Desossado preparados
            no ponto exato da sua mesa.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.24, ease: MOTION_EASE }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <MotionReserveButton
              label="Garantir Mesa"
              onClick={() => onOpenReserve(`Preferência de reserva: Cortes da Brasa — ${activeDoneness.title}`)}
            />
            <MotionReserveButton
              label="Escolher Acompanhamentos"
              variant="outline"
              onClick={() => onSelectCategory('acompanhamentos')}
            />
          </motion.div>
        </div>

        <MotionParallaxHeroFrame
          src={GENERATED_ASSETS.heroSteak}
          alt="Cortes nobres fatiados na tábua preparados na brasa"
          caption="Grelha a carvão · Porções de 300g e 600g"
          aspectClass="aspect-[4/3]"
        />
      </section>

      <MotionMarqueeStrip
        items={[
          'Picanha · R$ 119 / R$ 199',
          'Chorizo · R$ 99 / R$ 189',
          'Baby Beef · R$ 79 / R$ 149',
          'Maminha · R$ 79 / R$ 149',
          'Cupim · R$ 79 / R$ 149',
          'Fraldinha · R$ 159',
          'Galeto Desossado · R$ 49',
          'Combo Braseiro + R$ 60',
        ]}
      />

      {/* Signature Cut Visual Cards */}
      <section className="py-12 grid md:grid-cols-2 gap-5" aria-label="Cortes mais pedidos">
        {CUT_FEATURE_HIGHLIGHTS.map((highlight, idx) => (
          <MotionReveal key={highlight.name} delay={idx * 0.08}>
            <MotionSpotlightCard
              className="p-6 flex flex-col sm:flex-row items-center gap-6"
              onClick={() => onOpenReserve(buildReserveNote(highlight.name))}
              ariaLabel={`Reservar com ${highlight.name}`}
            >
              <motion.img
                src={highlight.image}
                alt={highlight.alt}
                referrerPolicy="no-referrer"
                whileHover={{ rotate: idx === 0 ? -3 : 3, scale: 1.05 }}
                transition={{ duration: 0.35, ease: MOTION_EASE }}
                className="w-36 h-36 sm:w-40 sm:h-40 object-contain shrink-0 drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]"
              />
              <div className="space-y-2 text-center sm:text-left">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#dfb774]">
                  Favorito da Brasa
                </p>
                <h2 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                  {highlight.name}
                </h2>
                <p className="text-sm text-[#a6aab5] leading-relaxed">{highlight.note}</p>
                <p className="font-serif text-xl font-semibold text-[#eed4a3] tabular-nums pt-1">
                  {highlight.priceLabel}
                </p>
              </div>
            </MotionSpotlightCard>
          </MotionReveal>
        ))}
      </section>

      {/* Interactive 5-Point Doneness Explorer */}
      <MotionReveal className="py-10">
        <div className="rounded-2xl border border-[#d4a359]/25 bg-[#12141b]/90 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774] mb-1.5">
                <Flame size={14} aria-hidden="true" />
                <span>Ponto da Carne</span>
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                Escolha o seu ponto preferido
              </h2>
            </div>
            <p className="text-xs text-[#a6aab5]">
              O ponto selecionado acompanha o pedido de reserva.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Pontos da carne"
            className="grid grid-cols-1 sm:grid-cols-5 gap-2.5"
          >
            {DONENESS_GUIDE.map((step, idx) => {
              const isSelected = idx === selectedDonenessIdx;
              return (
                <button
                  key={step.title}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setSelectedDonenessIdx(idx)}
                  className={`relative text-left rounded-xl p-3.5 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#eed4a3] bg-[#1b1915]'
                      : 'border-[#d4a359]/18 bg-[#0e1015]/80 hover:border-[#d4a359]/45'
                  }`}
                >
                  <div className={`h-2 rounded-full mb-2.5 bg-gradient-to-r ${step.gradient}`} />
                  <p className="text-xs font-semibold text-[#fbf1dc] leading-tight">
                    {step.title}
                  </p>
                  <p className="text-[11px] text-[#a6aab5] mt-1 leading-snug line-clamp-2">
                    {step.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeDoneness.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: MOTION_EASE }}
              className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#d4a359]/18"
            >
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.12em] text-[#dfb774]">
                  Ponto selecionado · {selectedDonenessIdx + 1} / 5
                </p>
                <p className="font-serif text-2xl font-semibold text-[#fbf1dc]">
                  {activeDoneness.title} —{' '}
                  <span className="text-[#d6d0c4] font-normal italic">{activeDoneness.desc}</span>
                </p>
              </div>
              <div className="w-full sm:w-44 h-2.5 rounded-full bg-[#1f212a] overflow-hidden">
                <motion.div
                  className={`h-full rounded-full bg-gradient-to-r ${activeDoneness.gradient}`}
                  initial={false}
                  animate={{ width: `${((selectedDonenessIdx + 1) / 5) * 100}%` }}
                  transition={MOTION_SPRING}
                />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </MotionReveal>

      {/* Interactive Cuts Matrix & Portion Switcher */}
      <section aria-label="Tabela de Cortes da Brasa" className="pt-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#d4a359]/22">
          <div className="flex flex-wrap items-center gap-3">
            <MotionGroupFilter
              ariaLabel="Selecionar tamanho da porção"
              layoutId="cortes-portion-tab"
              activeId={portionMode}
              onChange={setPortionMode}
              options={[
                { id: 'ambos', label: '300g & 600g' },
                { id: '300g', label: 'Meia · 300g' },
                { id: '600g', label: 'Inteira · 600g' },
              ]}
            />

            <button
              type="button"
              onClick={() => setComboAdded((prev) => !prev)}
              aria-pressed={comboAdded}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                comboAdded
                  ? 'border-[#eed4a3] bg-[#d4a359]/20 text-[#fbf1dc]'
                  : 'border-[#d4a359]/25 bg-[#14161c]/80 text-[#d6d0c4] hover:border-[#d4a359]/55'
              }`}
            >
              {comboAdded ? '✓ Combo Braseiro incluído (+ R$ 60)' : '+ Incluir Combo Braseiro (+ R$ 60)'}
            </button>
          </div>

          <CategorySearchBar
            id="busca-cortes"
            value={search}
            onChange={setSearch}
            placeholder="Buscar corte na brasa..."
            resultCount={filteredCuts.length}
          />
        </div>

        {filteredCuts.length === 0 ? (
          <CategoryEmptyState
            query={search}
            categoryLabel="Cortes da Brasa"
            onClear={() => setSearch('')}
          />
        ) : (
          <ol className="divide-y divide-[#d4a359]/20 border-b border-[#d4a359]/20">
            <AnimatePresence mode="popLayout">
              {filteredCuts.map((cut, idx) => (
                <motion.li
                  key={cut.name}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{
                    duration: 0.34,
                    delay: idx * 0.03,
                    ease: MOTION_EASE,
                  }}
                  className="group grid grid-cols-[minmax(112px,196px)_minmax(0,1fr)_auto] sm:items-center gap-3 sm:gap-6 py-5 px-3 hover:bg-[#d4a359]/[0.055] transition-colors"
                >
                  <span className="font-serif text-xl sm:text-2xl font-semibold text-[#eed4a3] tabular-nums">
                    {getCutDisplayPrice(cut.half, cut.full)}
                  </span>

                  <div className="min-w-0">
                    <p className="font-serif text-2xl font-semibold text-[#fbf1dc] group-hover:text-[#eed4a3] transition-colors">
                      {cut.name}
                    </p>
                    <p className="text-xs sm:text-sm text-[#a6aab5] mt-0.5">
                      {cut.half === '—'
                        ? 'Porção inteira (600g) preparada na brasa.'
                        : `Meia 300g (${cut.half}) ou Inteira 600g (${cut.full}).`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenReserve(buildReserveNote(cut.name))}
                    className="inline-flex items-center gap-1 min-h-[36px] text-xs font-semibold text-[#eed4a3] hover:text-[#fbf1dc] underline underline-offset-4 decoration-[#d4a359] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Reservar</span>
                    <ArrowUpRight
                      size={13}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        )}

        {/* Combo Braseiro Bridge */}
        <MotionReveal className="pt-8">
          <MotionSpotlightCard className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774]">
                Combo Braseiro · + R$ 60
              </p>
              <h3 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                Complete seu corte com 3 acompanhamentos
              </h3>
              <p className="text-sm text-[#a6aab5] leading-relaxed">
                Combine seu corte com Arroz São Pedro, batatas crocantes, farofas artesanais ou
                legumes na brasa diretamente na seção de acompanhamentos.
              </p>
            </div>
            <MotionReserveButton
              label="Montar 3 Acompanhamentos"
              onClick={() => onSelectCategory('acompanhamentos')}
            />
          </MotionSpotlightCard>
        </MotionReveal>
      </section>
    </CategoryMotionLayout>
  );
};
