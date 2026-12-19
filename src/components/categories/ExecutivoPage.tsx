import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Clock, Smile } from 'lucide-react';
import {
  EXECUTIVO_ITEMS,
  GENERATED_ASSETS,
  KIDS_ITEMS,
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

type TrackFilter = 'todos' | 'executivo' | 'kids';

export const ExecutivoPage: React.FC<CategoryPageProps> = ({
  onSelectCategory,
  onBackToMenu,
  onNavigateHome,
  onOpenReserve,
}) => {
  const [search, setSearch] = useState('');
  const [track, setTrack] = useState<TrackFilter>('todos');

  const execFiltered = useMemo(
    () => (track === 'kids' ? [] : filterDishList(EXECUTIVO_ITEMS, search)),
    [track, search]
  );

  const kidsFiltered = useMemo(
    () => (track === 'executivo' ? [] : filterDishList(KIDS_ITEMS, search)),
    [track, search]
  );

  const totalMatches = execFiltered.length + kidsFiltered.length;

  return (
    <CategoryMotionLayout
      category="executivo"
      onSelectCategory={onSelectCategory}
      onBackToMenu={onBackToMenu}
      onNavigateHome={onNavigateHome}
    >
      {/* Hero */}
      <section className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center pt-10 pb-12">
        <div className="space-y-5">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: MOTION_EASE }}
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#dfb774]"
          >
            Seção Oficial 04 · {RESTAURANT_INFO.name}
          </motion.p>

          <MotionTextSplit
            text="Executivo & Kids"
            className="font-serif text-5xl sm:text-7xl font-semibold text-[#fbf1dc] leading-[0.95] tracking-[-0.015em]"
          />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.16, ease: MOTION_EASE }}
            className="text-base sm:text-lg text-[#d6d0c4] max-w-[52ch] leading-relaxed"
          >
            Almoço executivo de segunda a sexta com 3 acompanhamentos à escolha e menu infantil
            preparado para crianças de até 10 anos.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.24, ease: MOTION_EASE }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <MotionReserveButton
              label="Reservar Almoço Executivo"
              onClick={() => onOpenReserve('Preferência de reserva: Almoço Executivo (Seg a Sex)')}
            />
            <MotionReserveButton
              label="Mesa Próxima à Área Kids"
              variant="outline"
              onClick={() => onOpenReserve('Preferência de reserva: Mesa próxima à Área Kids')}
            />
          </motion.div>
        </div>

        <MotionParallaxHeroFrame
          src={GENERATED_ASSETS.featuredCupim}
          alt="Prato de carne preparada na brasa com batatas crocantes"
          caption="Almoço Executivo · Seg a Sex · A partir de R$ 39"
          aspectClass="aspect-[4/3]"
        />
      </section>

      <MotionMarqueeStrip
        items={[
          'Picanha Executivo · R$ 69',
          'Chorizo Executivo · R$ 59',
          'Maminha Executivo · R$ 49',
          'Baby Beef Executivo · R$ 49',
          'Meio Galeto Executivo · R$ 39',
          'Franguinho na Brasa Kids · R$ 29',
          'Mini Parrillita Kids · R$ 35',
          'Espaço Kids com Pula-pula',
        ]}
      />

      {/* Dual Editorial Highlights */}
      <section className="py-12 grid md:grid-cols-2 gap-5" aria-label="Destaques Executivo e Kids">
        <MotionReveal>
          <MotionSpotlightCard
            className="p-6 sm:p-7 h-full flex flex-col justify-between gap-4"
            onClick={() => setTrack('executivo')}
            ariaLabel="Ver opções de Almoço Executivo"
          >
            <div className="space-y-2.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774]">
                <Clock size={14} aria-hidden="true" />
                <span>Segunda a Sexta</span>
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                Almoço Executivo
              </h2>
              <p className="text-sm text-[#a6aab5] leading-relaxed">
                Cinco cortes preparados na hora com 3 acompanhamentos à escolha. Valores entre
                R$ 39 e R$ 69.
              </p>
            </div>
            <p className="text-xs font-semibold text-[#eed4a3]">
              5 opções · A partir de R$ 39 →
            </p>
          </MotionSpotlightCard>
        </MotionReveal>

        <MotionReveal delay={0.08}>
          <MotionSpotlightCard
            className="p-6 sm:p-7 h-full flex flex-col justify-between gap-4"
            onClick={() => setTrack('kids')}
            ariaLabel="Ver opções de Menu Kids"
          >
            <div className="space-y-2.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774]">
                <Smile size={14} aria-hidden="true" />
                <span>Até 10 anos</span>
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                Espaço Kids &amp; Menu Infantil
              </h2>
              <p className="text-sm text-[#a6aab5] leading-relaxed">
                O salão conta com espaço infantil com pula-pula enquanto as crianças aproveitam
                pratos frescos preparados na brasa.
              </p>
            </div>
            <p className="text-xs font-semibold text-[#eed4a3]">
              3 opções · A partir de R$ 29 →
            </p>
          </MotionSpotlightCard>
        </MotionReveal>
      </section>

      {/* Track Filter + Search + Ledgers */}
      <section aria-label="Opções de Almoço Executivo e Kids" className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#d4a359]/20">
          <MotionGroupFilter
            ariaLabel="Alternar entre Executivo e Kids"
            layoutId="executivo-track-tab"
            activeId={track}
            onChange={setTrack}
            options={[
              { id: 'todos', label: 'Todos', count: EXECUTIVO_ITEMS.length + KIDS_ITEMS.length },
              { id: 'executivo', label: 'Executivo · Seg a Sex', count: EXECUTIVO_ITEMS.length },
              { id: 'kids', label: 'Kids · Até 10 anos', count: KIDS_ITEMS.length },
            ]}
          />

          <CategorySearchBar
            id="busca-executivo"
            value={search}
            onChange={setSearch}
            placeholder="Buscar prato executivo ou kids..."
            resultCount={totalMatches}
          />
        </div>

        {totalMatches === 0 ? (
          <CategoryEmptyState
            query={search}
            categoryLabel="Executivo & Kids"
            onClear={() => {
              setSearch('');
              setTrack('todos');
            }}
          />
        ) : (
          <div className="space-y-12">
            <AnimatePresence mode="popLayout">
              {execFiltered.length > 0 && (
                <motion.section
                  key="executivo-list"
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.34, ease: MOTION_EASE }}
                  aria-label="Almoço Executivo"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#d4a359]/28">
                    <h2 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                      Almoço Executivo · Segunda a Sexta
                    </h2>
                    <span className="text-xs sm:text-sm text-[#a6aab5]">
                      Acompanha 3 guarnições à escolha
                    </span>
                  </div>
                  <ol className="divide-y divide-[#d4a359]/18 border-b border-[#d4a359]/18">
                    {execFiltered.map((item, idx) => (
                      <MotionDishRow
                        key={item.name}
                        index={idx}
                        price={item.price}
                        name={item.name}
                        badgeText="3 acompanhamentos"
                        onReserve={() =>
                          onOpenReserve(
                            `Preferência de reserva: ${item.name} (${item.price}) — Almoço Executivo`
                          )
                        }
                      />
                    ))}
                  </ol>
                </motion.section>
              )}

              {kidsFiltered.length > 0 && (
                <motion.section
                  key="kids-list"
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.34, ease: MOTION_EASE }}
                  aria-label="Almoço Kids"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#d4a359]/28">
                    <h2 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                      Almoço Kids · Até 10 anos
                    </h2>
                    <span className="text-xs sm:text-sm text-[#a6aab5]">
                      Espaço Kids com pula-pula no salão
                    </span>
                  </div>
                  <ol className="divide-y divide-[#d4a359]/18 border-b border-[#d4a359]/18">
                    {kidsFiltered.map((item, idx) => (
                      <MotionDishRow
                        key={item.name}
                        index={idx}
                        price={item.price}
                        name={item.name}
                        description={item.description}
                        onReserve={() =>
                          onOpenReserve(
                            `Preferência de reserva: ${item.name} (${item.price}) — Área Kids`
                          )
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
