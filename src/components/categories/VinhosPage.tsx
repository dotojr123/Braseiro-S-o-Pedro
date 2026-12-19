import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Wine } from 'lucide-react';
import {
  GENERATED_ASSETS,
  MenuDish,
  RESTAURANT_INFO,
  VINHOS_ARGENTINA,
  VINHOS_CHILE,
  VINHOS_EUROPA_BRASIL,
  VINHOS_PORTUGAL,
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

type OriginFilter = 'todos' | 'argentina' | 'chile' | 'portugal' | 'europa-brasil';
type SortMode = 'carta' | 'menor' | 'maior';

function parsePriceNumber(price: string): number {
  const digits = price.replace(/[^\d,]/g, '').replace(',', '.');
  const parsed = Number.parseFloat(digits);
  return Number.isFinite(parsed) ? parsed : 0;
}

export const VinhosPage: React.FC<CategoryPageProps> = ({
  onSelectCategory,
  onBackToMenu,
  onNavigateHome,
  onOpenReserve,
}) => {
  const [search, setSearch] = useState('');
  const [origin, setOrigin] = useState<OriginFilter>('todos');
  const [sortMode, setSortMode] = useState<SortMode>('carta');

  const sections = useMemo(() => {
    const raw: { id: Exclude<OriginFilter, 'todos'>; title: string; subtitle: string; items: MenuDish[] }[] = [
      { id: 'argentina', title: 'Argentina', subtitle: 'Garrafas 750ml · Malbec & Cabernet', items: VINHOS_ARGENTINA },
      { id: 'chile', title: 'Chile', subtitle: 'Garrafas 750ml · Valleys & Seleção', items: VINHOS_CHILE },
      { id: 'portugal', title: 'Portugal', subtitle: 'Garrafas 750ml · Alentejo & DOC', items: VINHOS_PORTUGAL },
      {
        id: 'europa-brasil',
        title: 'Espanha, Itália & Brasil',
        subtitle: 'Garrafas 750ml · Tintos & Espumantes Brut',
        items: VINHOS_EUROPA_BRASIL,
      },
    ];

    const sortList = (list: MenuDish[]) => {
      if (sortMode === 'carta') return list;
      const copy = [...list];
      copy.sort((a, b) => {
        const diff = parsePriceNumber(a.price) - parsePriceNumber(b.price);
        return sortMode === 'menor' ? diff : -diff;
      });
      return copy;
    };

    return raw
      .filter((sec) => origin === 'todos' || sec.id === origin)
      .map((sec) => ({
        ...sec,
        items: sortList(filterDishList(sec.items, search)),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [origin, search, sortMode]);

  const totalMatches = useMemo(
    () => sections.reduce((acc, s) => acc + s.items.length, 0),
    [sections]
  );

  return (
    <CategoryMotionLayout
      category="vinhos"
      onSelectCategory={onSelectCategory}
      onBackToMenu={onBackToMenu}
      onNavigateHome={onNavigateHome}
    >
      {/* Cellar Hero */}
      <section className="grid lg:grid-cols-[1.15fr_0.85fr] gap-8 lg:gap-12 items-center pt-10 pb-12">
        <div className="space-y-5">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: MOTION_EASE }}
            className="text-xs font-semibold uppercase tracking-[0.16em] text-[#dfb774]"
          >
            Seção Oficial 07 · {RESTAURANT_INFO.name}
          </motion.p>

          <MotionTextSplit
            text="Carta de Vinhos"
            className="font-serif text-5xl sm:text-7xl font-semibold text-[#fbf1dc] leading-[0.95] tracking-[-0.015em]"
          />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.16, ease: MOTION_EASE }}
            className="text-base sm:text-lg text-[#d6d0c4] max-w-[52ch] leading-relaxed"
          >
            21 rótulos selecionados da Argentina, Chile, Portugal, Espanha, Itália e Brasil para
            harmonizar com os cortes preparados na brasa.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.24, ease: MOTION_EASE }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <MotionReserveButton
              label="Reservar Mesa & Adega"
              onClick={() => onOpenReserve('Preferência de reserva: Carta de Vinhos')}
            />
            <MotionReserveButton
              label="Ver Cortes da Brasa"
              variant="outline"
              onClick={() => onSelectCategory('cortes')}
            />
          </motion.div>
        </div>

        <MotionParallaxHeroFrame
          src={GENERATED_ASSETS.galleryDiningSalao}
          alt="Ambiente acolhedor do salão principal do Braseiro São Pedro"
          caption="Adega selecionada · 21 rótulos · 750ml"
          aspectClass="aspect-[4/3]"
          overlayClassName="bg-gradient-to-t from-[#08090c]/85 via-[#2a1218]/22 to-transparent"
        />
      </section>

      <MotionMarqueeStrip
        items={[
          'Bianchi Particular Malbec · R$ 299',
          'Estampa Gold Cabernet · R$ 299',
          'Orube Garnacha · R$ 249',
          'Freixenet Chianti D.O.C.G · R$ 169',
          'Encosta das Perdizes DOC · R$ 169',
          'Lidio Carraro Brut · R$ 129',
        ]}
      />

      {/* Interactive Origin Tabs + Sort + Search */}
      <section className="py-10 space-y-8" aria-label="Rótulos da Carta de Vinhos">
        <div className="space-y-4 pb-4 border-b border-[#d4a359]/20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <MotionGroupFilter
              ariaLabel="Filtrar vinhos por país de origem"
              layoutId="vinhos-origin-tab"
              activeId={origin}
              onChange={setOrigin}
              options={[
                {
                  id: 'todos',
                  label: 'Todos',
                  count:
                    VINHOS_ARGENTINA.length +
                    VINHOS_CHILE.length +
                    VINHOS_PORTUGAL.length +
                    VINHOS_EUROPA_BRASIL.length,
                },
                { id: 'argentina', label: 'Argentina', count: VINHOS_ARGENTINA.length },
                { id: 'chile', label: 'Chile', count: VINHOS_CHILE.length },
                { id: 'portugal', label: 'Portugal', count: VINHOS_PORTUGAL.length },
                {
                  id: 'europa-brasil',
                  label: 'Europa & Brasil',
                  count: VINHOS_EUROPA_BRASIL.length,
                },
              ]}
            />

            <CategorySearchBar
              id="busca-vinhos"
              value={search}
              onChange={setSearch}
              placeholder="Buscar uva, país ou rótulo..."
              resultCount={totalMatches}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="inline-flex items-center gap-2 text-xs text-[#a6aab5]">
              <Wine size={14} className="text-[#dfb774]" aria-hidden="true" />
              <span>Ordenar seleção:</span>
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'carta', label: 'Ordem da Carta' },
                  { id: 'menor', label: 'Menor Preço' },
                  { id: 'maior', label: 'Maior Preço' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortMode(opt.id)}
                  aria-pressed={sortMode === opt.id}
                  className={`min-h-[34px] px-3.5 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    sortMode === opt.id
                      ? 'border-[#eed4a3] bg-[#d4a359]/18 text-[#fbf1dc]'
                      : 'border-[#d4a359]/18 bg-transparent text-[#a6aab5] hover:text-[#fbf1dc] hover:border-[#d4a359]/45'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {totalMatches === 0 ? (
          <CategoryEmptyState
            query={search}
            categoryLabel="Carta de Vinhos"
            onClear={() => {
              setSearch('');
              setOrigin('todos');
            }}
          />
        ) : (
          <div className="space-y-12">
            <AnimatePresence mode="popLayout">
              {sections.map((section) => (
                <motion.section
                  key={section.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.34, ease: MOTION_EASE }}
                  aria-label={section.title}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#d4a359]/28">
                    <h2 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                      {section.title}
                    </h2>
                    <span className="text-xs sm:text-sm text-[#a6aab5]">{section.subtitle}</span>
                  </div>
                  <ol className="divide-y divide-[#d4a359]/18 border-b border-[#d4a359]/18">
                    {section.items.map((item, idx) => (
                      <MotionDishRow
                        key={item.name}
                        index={idx}
                        price={item.price}
                        name={item.name}
                        badgeText="750ml"
                        onReserve={() =>
                          onOpenReserve(
                            `Preferência de reserva: Vinho ${item.name} (${item.price})`
                          )
                        }
                      />
                    ))}
                  </ol>
                </motion.section>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Pairing CTA */}
      <MotionReveal className="pt-4">
        <MotionSpotlightCard className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774]">
              Harmonização Clássica
            </p>
            <h3 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
              Combine sua garrafa com os cortes da brasa
            </h3>
            <p className="text-sm text-[#a6aab5] leading-relaxed">
              Consulte as opções de Picanha, Chorizo, Baby Beef e Maminha em porções de 300g e
              600g para completar a mesa.
            </p>
          </div>
          <MotionReserveButton
            label="Explorar Cortes da Brasa"
            onClick={() => onSelectCategory('cortes')}
          />
        </MotionSpotlightCard>
      </MotionReveal>
    </CategoryMotionLayout>
  );
};
