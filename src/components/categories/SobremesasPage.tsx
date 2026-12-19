import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import {
  GENERATED_ASSETS,
  RESTAURANT_INFO,
  SOBREMESAS_COL_1,
  SOBREMESAS_COL_2,
} from '../../data/menuData';
import { filterDishList } from '../../utils/menuFilter';
import {
  MOTION_EASE,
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

const ALL_DESSERTS = [
  ...SOBREMESAS_COL_1.map((item) => ({ ...item, style: 'Clássico da Casa' })),
  ...SOBREMESAS_COL_2.map((item) => ({ ...item, style: 'Na Brasa & Quente' })),
];

export const SobremesasPage: React.FC<CategoryPageProps> = ({
  onSelectCategory,
  onBackToMenu,
  onNavigateHome,
  onOpenReserve,
}) => {
  const [search, setSearch] = useState('');

  const filteredDesserts = useMemo(
    () => filterDishList(ALL_DESSERTS, search),
    [search]
  );

  return (
    <CategoryMotionLayout
      category="sobremesas"
      onSelectCategory={onSelectCategory}
      onBackToMenu={onBackToMenu}
      onNavigateHome={onNavigateHome}
    >
      {/* Airy Editorial Hero */}
      <section className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center pt-10 pb-12">
        <div className="space-y-5">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: MOTION_EASE }}
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#dfb774]"
          >
            Seção Oficial 05 · {RESTAURANT_INFO.name}
          </motion.p>

          <MotionTextSplit
            text="Sobremesas"
            className="font-serif text-5xl sm:text-7xl font-semibold text-[#fbf1dc] leading-[0.95] tracking-[-0.015em]"
          />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.16, ease: MOTION_EASE }}
            className="text-base sm:text-lg text-[#d6d0c4] max-w-[50ch] leading-relaxed"
          >
            Do pudim de leite condensado com calda artesanal às frutas caramelizadas na grelha e
            cookie quente com sorvete para encerrar a noite.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.24, ease: MOTION_EASE }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <MotionReserveButton
              label="Reservar Mesa"
              onClick={() => onOpenReserve('Preferência de reserva: Sobremesas do Braseiro')}
            />
            <MotionReserveButton
              label="Ver Bebidas & Drinks"
              variant="outline"
              onClick={() => onSelectCategory('bebidas')}
            />
          </motion.div>
        </div>

        <MotionParallaxHeroFrame
          src={GENERATED_ASSETS.galleryDiningSalao}
          alt="Salão iluminado do Braseiro São Pedro"
          caption="Finalização artesanal no salão · A partir de R$ 22"
          aspectClass="aspect-[4/3]"
          overlayClassName="bg-gradient-to-t from-[#08090c]/82 via-[#3a2610]/18 to-transparent"
        />
      </section>

      <MotionMarqueeStrip
        items={[
          'Pudim Tradicional · R$ 22',
          'Abacaxi Grelhado com Canela · R$ 25',
          'Banana na Brasa & Sorvete · R$ 27',
          'Cookie Recheado com Sorvete · R$ 29',
          'Harmoniza com Carajillo · R$ 32',
          'Harmoniza com Café Expresso · R$ 10',
        ]}
      />

      {/* Filter & 2x2 Spotlight Dessert Gallery */}
      <section className="py-12 space-y-8" aria-label="Cardápio de sobremesas">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-[#d4a359]/20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774] mb-1">
              Encerramento Doce
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#fbf1dc]">
              Quatro criações da casa
            </h2>
          </div>

          <CategorySearchBar
            id="busca-sobremesas"
            value={search}
            onChange={setSearch}
            placeholder="Buscar sobremesa..."
            resultCount={filteredDesserts.length}
          />
        </div>

        {filteredDesserts.length === 0 ? (
          <CategoryEmptyState
            query={search}
            categoryLabel="Sobremesas"
            onClear={() => setSearch('')}
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {filteredDesserts.map((item, idx) => (
              <MotionReveal key={item.name} delay={idx * 0.08} className="h-full">
                <MotionSpotlightCard
                  className="p-7 sm:p-8 h-full flex flex-col justify-between gap-6"
                  onClick={() =>
                    onOpenReserve(`Preferência de reserva: ${item.name} (${item.price})`)
                  }
                  ariaLabel={`Reservar com ${item.name}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#dfb774]">
                          0{idx + 1} · {item.style}
                        </p>
                        <h3 className="font-serif text-3xl sm:text-4xl font-semibold text-[#fbf1dc] leading-[1.06]">
                          {item.name}
                        </h3>
                      </div>
                      <span className="font-serif text-3xl font-semibold text-[#eed4a3] tabular-nums whitespace-nowrap shrink-0">
                        {item.price}
                      </span>
                    </div>

                    {item.description && (
                      <p className="text-sm sm:text-base text-[#c8c2b6] leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#d4a359]/18 flex items-center justify-between gap-4">
                    <span className="text-xs text-[#a6aab5]">Preparada na hora</span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#eed4a3]">
                      <span>Reservar</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </span>
                  </div>
                </MotionSpotlightCard>
              </MotionReveal>
            ))}
          </div>
        )}
      </section>

      {/* Pairing Bridge to Bebidas & Vinhos */}
      <MotionReveal className="pt-4">
        <div className="grid md:grid-cols-2 gap-5">
          <MotionSpotlightCard
            className="p-6 sm:p-7 flex flex-col justify-between gap-4"
            onClick={() => onSelectCategory('bebidas')}
            ariaLabel="Abrir categoria Bebidas e Drinks"
          >
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774]">
                <Sparkles size={13} aria-hidden="true" />
                <span>Harmonização do Bar</span>
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#fbf1dc]">
                Carajillo &amp; Café Expresso
              </h3>
              <p className="text-sm text-[#a6aab5]">
                Licor 43 com café expresso (R$ 32) ou café expresso (R$ 10) na experiência
                interativa de Bebidas &amp; Drinks.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#eed4a3]">
              Abrir Bebidas &amp; Drinks →
            </span>
          </MotionSpotlightCard>

          <MotionSpotlightCard
            className="p-6 sm:p-7 flex flex-col justify-between gap-4"
            onClick={() => onSelectCategory('vinhos')}
            ariaLabel="Abrir Carta de Vinhos"
          >
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774]">
                Harmonização da Adega
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-[#fbf1dc]">
                Espumantes Brut 750ml
              </h3>
              <p className="text-sm text-[#a6aab5]">
                Cava Freixenet Cordon Negro Brut (R$ 139) ou Lidio Carraro Faces do Brasil Brut
                (R$ 129).
              </p>
            </div>
            <span className="text-xs font-semibold text-[#eed4a3]">
              Abrir Carta de Vinhos →
            </span>
          </MotionSpotlightCard>
        </div>
      </MotionReveal>
    </CategoryMotionLayout>
  );
};
