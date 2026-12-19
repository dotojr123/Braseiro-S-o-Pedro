import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  ENTRADAS_COL_1,
  ENTRADAS_COL_2,
  FEATURED_STARTERS,
  GENERATED_ASSETS,
  RESTAURANT_INFO,
} from '../../data/menuData';
import { filterDishList } from '../../utils/menuFilter';
import {
  MOTION_EASE,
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
  MotionDishRow,
} from './CategorySharedParts';

type EntradasFilter = 'todas' | 'porcoes' | 'petiscos';

export const EntradasPage: React.FC<CategoryPageProps> = ({
  onSelectCategory,
  onBackToMenu,
  onNavigateHome,
  onOpenReserve,
}) => {
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<EntradasFilter>('todas');

  const porcoesFiltered = useMemo(
    () => (groupFilter === 'petiscos' ? [] : filterDishList(ENTRADAS_COL_1, search)),
    [groupFilter, search]
  );

  const petiscosFiltered = useMemo(
    () => (groupFilter === 'porcoes' ? [] : filterDishList(ENTRADAS_COL_2, search)),
    [groupFilter, search]
  );

  const totalMatches = porcoesFiltered.length + petiscosFiltered.length;

  return (
    <CategoryMotionLayout
      category="entradas"
      onSelectCategory={onSelectCategory}
      onBackToMenu={onBackToMenu}
      onNavigateHome={onNavigateHome}
    >
      {/* Editorial Split Hero */}
      <section className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center pt-10 pb-12">
        <div className="space-y-5">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: MOTION_EASE }}
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#dfb774]"
          >
            Seção Oficial 01 · {RESTAURANT_INFO.name}
          </motion.p>

          <MotionTextSplit
            text="Para Começar"
            className="font-serif text-5xl sm:text-7xl font-semibold text-[#fbf1dc] leading-[0.95] tracking-[-0.015em]"
          />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.16, ease: MOTION_EASE }}
            className="text-base sm:text-lg text-[#d6d0c4] max-w-[52ch] leading-relaxed"
          >
            Baby beef com gorgonzola, cupim casqueirado na manteiga, provoleta com melado e
            petiscos feitos na brasa para abrir a mesa.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.24, ease: MOTION_EASE }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <MotionReserveButton
              label="Reservar Mesa"
              onClick={() => onOpenReserve('Preferência de reserva: Entradas — Para Começar')}
            />
            <MotionReserveButton
              label="Ir para Cortes da Brasa"
              variant="outline"
              onClick={() => onSelectCategory('cortes')}
            />
          </motion.div>
        </div>

        <MotionParallaxHeroFrame
          src={GENERATED_ASSETS.featuredBabyBeef}
          alt="Baby Beef com creme de gorgonzola e batata portuguesa"
          caption="Baby Beef com Creme de Gorgonzola · 300g · R$ 99"
          aspectClass="aspect-[4/3]"
        />
      </section>

      <MotionMarqueeStrip
        items={[
          'Baby Beef com Gorgonzola · R$ 99',
          'Cupim do Braseiro · R$ 89',
          'Provoleta com Melado · R$ 39',
          'Trio Mini Burger · R$ 39',
          'Dupla de Pão de Alho · R$ 22',
          'Empanada Argentina · R$ 15',
        ]}
      />

      {/* Signature Visual Spotlight Gallery */}
      <section className="py-14" aria-label="Entradas em Destaque">
        <MotionReveal className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774] mb-1.5">
              Destaques da Cozinha
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#fbf1dc]">
              Clássicos para compartilhar
            </h2>
          </div>
          <p className="text-sm text-[#a6aab5] max-w-sm">
            Três pedidas que abrem a experiência no salão antes dos cortes principais.
          </p>
        </MotionReveal>

        <div className="grid md:grid-cols-3 gap-5">
          {FEATURED_STARTERS.map((starter, idx) => (
            <MotionReveal key={starter.id} delay={idx * 0.08} className="h-full">
              <MotionSpotlightCard
                className="h-full flex flex-col"
                onClick={() =>
                  onOpenReserve(`Preferência de reserva: ${starter.title} (${starter.price})`)
                }
                ariaLabel={`Reservar com ${starter.title}`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#181a22]">
                  <img
                    src={starter.image}
                    alt={starter.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-[1.04]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#12141b] via-transparent to-transparent"
                    aria-hidden="true"
                  />
                </div>
                <div className="flex flex-col flex-1 p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-serif text-2xl font-semibold text-[#fbf1dc] leading-tight">
                      {starter.title}
                    </h3>
                    <span className="font-serif text-xl font-semibold text-[#eed4a3] tabular-nums whitespace-nowrap shrink-0">
                      {starter.price}
                    </span>
                  </div>
                  <p className="text-sm text-[#a6aab5] mt-2.5 leading-relaxed flex-1">
                    {starter.description}
                  </p>
                  <span className="inline-flex items-center gap-1.5 mt-4 text-xs font-semibold text-[#eed4a3]">
                    <span>Reservar com este prato</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </span>
                </div>
              </MotionSpotlightCard>
            </MotionReveal>
          ))}
        </div>
      </section>

      {/* Interactive Filter Controls */}
      <section aria-label="Lista completa de entradas" className="pt-4 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#d4a359]/20">
          <MotionGroupFilter
            ariaLabel="Filtrar subcategoria de entradas"
            layoutId="entradas-group-tab"
            activeId={groupFilter}
            onChange={setGroupFilter}
            options={[
              { id: 'todas', label: 'Todas', count: ENTRADAS_COL_1.length + ENTRADAS_COL_2.length },
              { id: 'porcoes', label: 'Entradas & Porções', count: ENTRADAS_COL_1.length },
              { id: 'petiscos', label: 'Da Brasa & Petiscos', count: ENTRADAS_COL_2.length },
            ]}
          />

          <CategorySearchBar
            id="busca-entradas"
            value={search}
            onChange={setSearch}
            placeholder="Buscar entrada ou petisco..."
            resultCount={totalMatches}
          />
        </div>

        {totalMatches === 0 ? (
          <CategoryEmptyState
            query={search}
            categoryLabel="Para Começar"
            onClear={() => {
              setSearch('');
              setGroupFilter('todas');
            }}
          />
        ) : (
          <div className="space-y-12">
            <AnimatePresence mode="popLayout">
              {porcoesFiltered.length > 0 && (
                <motion.section
                  key="entradas-porcoes"
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: MOTION_EASE }}
                  aria-label="Entradas e Porções"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#d4a359]/28">
                    <h2 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                      Entradas &amp; Porções
                    </h2>
                    <span className="text-xs sm:text-sm text-[#a6aab5]">
                      Para compartilhar na chegada
                    </span>
                  </div>
                  <ol className="divide-y divide-[#d4a359]/18 border-b border-[#d4a359]/18">
                    {porcoesFiltered.map((item, idx) => (
                      <MotionDishRow
                        key={item.name}
                        index={idx}
                        price={item.price}
                        name={item.name}
                        description={item.description}
                        onReserve={() =>
                          onOpenReserve(`Preferência de reserva: ${item.name} (${item.price})`)
                        }
                      />
                    ))}
                  </ol>
                </motion.section>
              )}

              {petiscosFiltered.length > 0 && (
                <motion.section
                  key="entradas-petiscos"
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: MOTION_EASE }}
                  aria-label="Da Brasa e Petiscos"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#d4a359]/28">
                    <h2 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                      Da Brasa &amp; Petiscos
                    </h2>
                    <span className="text-xs sm:text-sm text-[#a6aab5]">
                      Direto da grelha para a mesa
                    </span>
                  </div>
                  <ol className="divide-y divide-[#d4a359]/18 border-b border-[#d4a359]/18">
                    {petiscosFiltered.map((item, idx) => (
                      <MotionDishRow
                        key={item.name}
                        index={idx}
                        price={item.price}
                        name={item.name}
                        description={item.description}
                        onReserve={() =>
                          onOpenReserve(`Preferência de reserva: ${item.name} (${item.price})`)
                        }
                      />
                    ))}
                  </ol>
                </motion.section>
              )}
            </AnimatePresence>
          </div>
        )}
      </section>
    </CategoryMotionLayout>
  );
};
