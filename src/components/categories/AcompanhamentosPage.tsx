import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Plus, RotateCcw } from 'lucide-react';
import {
  ARROZ_ITEMS,
  BATATAS_ITEMS,
  FAROFAS_ITEMS,
  GENERATED_ASSETS,
  MenuDish,
  MOLHOS_ITEMS,
  RESTAURANT_INFO,
} from '../../data/menuData';
import { filterDishList } from '../../utils/menuFilter';
import {
  MOTION_EASE,
  MOTION_SPRING,
  MotionGroupFilter,
  MotionMarqueeStrip,
  MotionParallaxHeroFrame,
  MotionReserveButton,
  MotionReveal,
  MotionTextSplit,
} from '../motion/MotionSitePrimitives';
import { CategoryMotionLayout } from './CategoryMotionLayout';
import {
  CategoryEmptyState,
  CategoryPageProps,
  CategorySearchBar,
  MotionDishRow,
} from './CategorySharedParts';

type SideGroupFilter = 'todos' | 'arroz' | 'batatas' | 'farofas' | 'molhos';

const MAX_COMBO_SIDES = 3;

export const AcompanhamentosPage: React.FC<CategoryPageProps> = ({
  onSelectCategory,
  onBackToMenu,
  onNavigateHome,
  onOpenReserve,
}) => {
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<SideGroupFilter>('todos');
  const [selectedSides, setSelectedSides] = useState<string[]>([]);

  const toggleSide = (name: string) => {
    setSelectedSides((prev) => {
      if (prev.includes(name)) return prev.filter((item) => item !== name);
      if (prev.length >= MAX_COMBO_SIDES) return prev;
      return [...prev, name];
    });
  };

  const groups = useMemo(() => {
    const raw: { id: Exclude<SideGroupFilter, 'todos'>; title: string; subtitle: string; items: MenuDish[]; allowComboPick: boolean }[] = [
      {
        id: 'arroz',
        title: 'Arroz',
        subtitle: 'Clássicos preparados na casa',
        items: filterDishList(ARROZ_ITEMS, search),
        allowComboPick: true,
      },
      {
        id: 'batatas',
        title: 'Batatas & Legumes',
        subtitle: 'Crocantes e direto da grelha',
        items: filterDishList(BATATAS_ITEMS, search),
        allowComboPick: true,
      },
      {
        id: 'farofas',
        title: 'Farofas & Outros',
        subtitle: 'Receitas tradicionais para acompanhar a brasa',
        items: filterDishList(FAROFAS_ITEMS, search),
        allowComboPick: true,
      },
      {
        id: 'molhos',
        title: 'Molhos Opcionais',
        subtitle: 'Finalizações artesanais · R$ 10',
        items: filterDishList(MOLHOS_ITEMS, search),
        allowComboPick: false,
      },
    ];

    return raw
      .filter((g) => groupFilter === 'todos' || g.id === groupFilter)
      .filter((g) => g.items.length > 0);
  }, [groupFilter, search]);

  const totalMatches = useMemo(
    () => groups.reduce((acc, g) => acc + g.items.length, 0),
    [groups]
  );

  const reserveWithSelection = () => {
    const note =
      selectedSides.length > 0
        ? `Preferência de reserva: Combo Braseiro com acompanhamentos — ${selectedSides.join(', ')}`
        : 'Preferência de reserva: Acompanhamentos & Molhos';
    onOpenReserve(note);
  };

  return (
    <CategoryMotionLayout
      category="acompanhamentos"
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
            Seção Oficial 03 · {RESTAURANT_INFO.name}
          </motion.p>

          <MotionTextSplit
            text="Acompanhamentos & Molhos"
            className="font-serif text-5xl sm:text-6xl lg:text-7xl font-semibold text-[#fbf1dc] leading-[0.95] tracking-[-0.015em]"
          />

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.16, ease: MOTION_EASE }}
            className="text-base sm:text-lg text-[#d6d0c4] max-w-[52ch] leading-relaxed"
          >
            Monte o Combo Braseiro com até 3 acompanhamentos por + R$ 60 junto ao seu corte, ou
            peça à la carte direto para a mesa.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.24, ease: MOTION_EASE }}
            className="flex flex-wrap items-center gap-3 pt-2"
          >
            <MotionReserveButton
              label={
                selectedSides.length > 0
                  ? `Reservar (${selectedSides.length}/3 escolhidos)`
                  : 'Reservar Mesa'
              }
              onClick={reserveWithSelection}
            />
            <MotionReserveButton
              label="Ver Cortes da Brasa"
              variant="outline"
              onClick={() => onSelectCategory('cortes')}
            />
          </motion.div>
        </div>

        <MotionParallaxHeroFrame
          src={GENERATED_ASSETS.specialChefPicanha}
          alt="Picanha servida com Arroz São Pedro cremoso"
          caption="Arroz São Pedro (Carreteiro com Nata) · R$ 29"
          aspectClass="aspect-[4/3]"
        />
      </section>

      <MotionMarqueeStrip
        items={[
          'Arroz São Pedro com Nata · R$ 29',
          'Arroz à Piamontese · R$ 29',
          'Batata Portuguesa · R$ 35',
          'Legumes na Brasa · R$ 29',
          'Farofa de Banana · R$ 25',
          'Feijão Tropeiro · R$ 25',
          'Chimichurri da Casa · R$ 10',
        ]}
      />

      {/* Interactive Combo Braseiro Builder */}
      <MotionReveal className="py-10">
        <div className="rounded-2xl border border-[#d4a359]/28 bg-[#12141b]/92 p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#dfb774]">
                Monte sua Mesa · Combo Braseiro (+ R$ 60)
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#fbf1dc] mt-1">
                Selecione até 3 acompanhamentos
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-serif text-2xl font-semibold text-[#eed4a3] tabular-nums">
                {selectedSides.length} / {MAX_COMBO_SIDES}
              </span>
              {selectedSides.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedSides([])}
                  className="inline-flex items-center gap-1.5 text-xs text-[#a6aab5] hover:text-[#fbf1dc] transition-colors cursor-pointer"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  <span>Limpar</span>
                </button>
              )}
            </div>
          </div>

          <div className="h-2 rounded-full bg-[#1f212b] overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#c99748] via-[#f6deb0] to-[#d4a154]"
              initial={false}
              animate={{ width: `${(selectedSides.length / MAX_COMBO_SIDES) * 100}%` }}
              transition={MOTION_SPRING}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 min-h-[38px]">
            <div className="flex flex-wrap items-center gap-2">
              <AnimatePresence mode="popLayout">
                {selectedSides.length === 0 ? (
                  <motion.p
                    key="empty-selection"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-sm text-[#a6aab5]"
                  >
                    Toque em &ldquo;Incluir&rdquo; nas opções de arroz, batatas ou farofas abaixo.
                  </motion.p>
                ) : (
                  selectedSides.map((name) => (
                    <motion.button
                      key={name}
                      type="button"
                      layout
                      initial={{ opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.88 }}
                      transition={MOTION_SPRING}
                      onClick={() => toggleSide(name)}
                      className="inline-flex items-center gap-1.5 min-h-[34px] px-3.5 rounded-full bg-[#d4a359]/18 border border-[#eed4a3]/45 text-xs font-medium text-[#fbf1dc] cursor-pointer hover:bg-[#d4a359]/28"
                    >
                      <Check size={13} aria-hidden="true" className="text-[#eed4a3]" />
                      <span>{name}</span>
                    </motion.button>
                  ))
                )}
              </AnimatePresence>
            </div>

            {selectedSides.length > 0 && (
              <button
                type="button"
                onClick={reserveWithSelection}
                className="min-h-[38px] px-5 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reservar com seleção
              </button>
            )}
          </div>
        </div>
      </MotionReveal>

      {/* Group Filter & Search */}
      <section aria-label="Lista de acompanhamentos e molhos" className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#d4a359]/20">
          <MotionGroupFilter
            ariaLabel="Filtrar tipo de acompanhamento"
            layoutId="acompanhamentos-group-tab"
            activeId={groupFilter}
            onChange={setGroupFilter}
            options={[
              {
                id: 'todos',
                label: 'Todos',
                count:
                  ARROZ_ITEMS.length +
                  BATATAS_ITEMS.length +
                  FAROFAS_ITEMS.length +
                  MOLHOS_ITEMS.length,
              },
              { id: 'arroz', label: 'Arroz', count: ARROZ_ITEMS.length },
              { id: 'batatas', label: 'Batatas & Legumes', count: BATATAS_ITEMS.length },
              { id: 'farofas', label: 'Farofas & Outros', count: FAROFAS_ITEMS.length },
              { id: 'molhos', label: 'Molhos', count: MOLHOS_ITEMS.length },
            ]}
          />

          <CategorySearchBar
            id="busca-acompanhamentos"
            value={search}
            onChange={setSearch}
            placeholder="Buscar arroz, batata, molho..."
            resultCount={totalMatches}
          />
        </div>

        {totalMatches === 0 ? (
          <CategoryEmptyState
            query={search}
            categoryLabel="Acompanhamentos & Molhos"
            onClear={() => {
              setSearch('');
              setGroupFilter('todos');
            }}
          />
        ) : (
          <div className="space-y-12">
            <AnimatePresence mode="popLayout">
              {groups.map((group) => (
                <motion.section
                  key={group.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.34, ease: MOTION_EASE }}
                  aria-label={group.title}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#d4a359]/28">
                    <h2 className="font-serif text-3xl font-semibold text-[#fbf1dc]">
                      {group.title}
                    </h2>
                    <span className="text-xs sm:text-sm text-[#a6aab5]">{group.subtitle}</span>
                  </div>

                  <ol className="divide-y divide-[#d4a359]/18 border-b border-[#d4a359]/18">
                    {group.items.map((item, idx) => {
                      const isPicked = selectedSides.includes(item.name);
                      const isFull = selectedSides.length >= MAX_COMBO_SIDES && !isPicked;

                      return (
                        <MotionDishRow
                          key={item.name}
                          index={idx}
                          price={item.price}
                          name={item.name}
                          description={item.description}
                          onReserve={() =>
                            onOpenReserve(
                              `Preferência de reserva: ${item.name} (${item.price})`
                            )
                          }
                          actionSlot={
                            group.allowComboPick ? (
                              <button
                                type="button"
                                disabled={isFull}
                                onClick={() => toggleSide(item.name)}
                                className={`inline-flex items-center gap-1 min-h-[34px] px-3 rounded-full text-xs font-semibold border whitespace-nowrap shrink-0 transition-colors ${
                                  isPicked
                                    ? 'border-[#eed4a3] bg-[#d4a359]/24 text-[#fbf1dc] cursor-pointer'
                                    : isFull
                                      ? 'border-[#d4a359]/12 bg-[#14161c]/50 text-[#727681] cursor-not-allowed'
                                      : 'border-[#d4a359]/30 bg-[#14161c]/85 text-[#d6d0c4] hover:border-[#eed4a3] hover:text-[#fbf1dc] cursor-pointer'
                                }`}
                              >
                                {isPicked ? (
                                  <>
                                    <Check size={13} aria-hidden="true" />
                                    <span>No combo</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus size={13} aria-hidden="true" />
                                    <span>Incluir</span>
                                  </>
                                )}
                              </button>
                            ) : undefined
                          }
                        />
                      );
                    })}
                  </ol>
                </motion.section>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </CategoryMotionLayout>
  );
};
