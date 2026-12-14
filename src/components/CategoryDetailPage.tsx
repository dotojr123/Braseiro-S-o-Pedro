import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import {
  ARROZ_ITEMS,
  BATATAS_ITEMS,
  CORTES_DA_BRASA,
  DONENESS_GUIDE,
  ENTRADAS_COL_1,
  ENTRADAS_COL_2,
  EXECUTIVO_ITEMS,
  FAROFAS_ITEMS,
  GENERATED_ASSETS,
  KIDS_ITEMS,
  MenuDish,
  MOLHOS_ITEMS,
  RESTAURANT_INFO,
  SOBREMESAS_COL_1,
  SOBREMESAS_COL_2,
  VINHOS_ARGENTINA,
  VINHOS_CHILE,
  VINHOS_EUROPA_BRASIL,
  VINHOS_PORTUGAL,
} from '../data/menuData';
import { MenuTabId } from '../types';
import {
  CARDAPIO_CATEGORIES,
  filterCutsList,
  filterDishList,
} from '../utils/menuFilter';

interface CategoryDetailPageProps {
  category: Exclude<MenuTabId, 'bebidas'>;
  onSelectCategory: (category: MenuTabId) => void;
  onBackToMenu: () => void;
  onNavigateHome: () => void;
  onOpenReserve: (notes?: string) => void;
}

interface CategoryGroup {
  title: string;
  subtitle?: string;
  items: {
    key: string;
    name: string;
    price: string;
    description?: string;
    reserveNote: string;
  }[];
}

export const CategoryDetailPage: React.FC<CategoryDetailPageProps> = ({
  category,
  onSelectCategory,
  onBackToMenu,
  onNavigateHome,
  onOpenReserve,
}) => {
  const [search, setSearch] = useState('');
  const [bgFailed, setBgFailed] = useState(false);

  const meta = useMemo(
    () => CARDAPIO_CATEGORIES.find((c) => c.id === category) ?? CARDAPIO_CATEGORIES[0],
    [category]
  );

  const groups = useMemo<CategoryGroup[]>(() => {
    const mapDish = (items: MenuDish[], groupKey: string) =>
      filterDishList(items, search).map((item) => ({
        key: `${groupKey}-${item.name}`,
        name: item.name,
        price: item.price,
        description: item.description,
        reserveNote: `Preferência de reserva: ${item.name} (${item.price})`,
      }));

    switch (category) {
      case 'entradas':
        return [
          {
            title: 'Entradas & Porções',
            subtitle: 'Para compartilhar na chegada',
            items: mapDish(ENTRADAS_COL_1, 'entradas-1'),
          },
          {
            title: 'Da Brasa & Petiscos',
            subtitle: 'Direto da grelha para a mesa',
            items: mapDish(ENTRADAS_COL_2, 'entradas-2'),
          },
        ].filter((g) => g.items.length > 0);

      case 'cortes':
        return [
          {
            title: 'Cortes Selecionados · 300g & 600g',
            subtitle: 'Adicione + R$ 60 para o Combo Braseiro com 3 acompanhamentos',
            items: filterCutsList(search).map((cut) => ({
              key: `corte-${cut.name}`,
              name: cut.name,
              price: cut.half === '—' ? `600g ${cut.full}` : `300g ${cut.half} · 600g ${cut.full}`,
              description:
                cut.half === '—'
                  ? 'Porção inteira (600g) preparada na brasa no ponto de sua escolha.'
                  : 'Disponível em meia porção (300g) ou porção inteira (600g).',
              reserveNote: `Preferência de reserva: Corte ${cut.name} na Brasa`,
            })),
          },
        ].filter((g) => g.items.length > 0);

      case 'acompanhamentos':
        return [
          { title: 'Arroz', items: mapDish(ARROZ_ITEMS, 'arroz') },
          { title: 'Batatas & Legumes', items: mapDish(BATATAS_ITEMS, 'batatas') },
          { title: 'Farofas & Outros', items: mapDish(FAROFAS_ITEMS, 'farofas') },
          { title: 'Molhos Opcionais', items: mapDish(MOLHOS_ITEMS, 'molhos') },
        ].filter((g) => g.items.length > 0);

      case 'executivo':
        return [
          {
            title: 'Almoço Executivo · Segunda a Sexta',
            subtitle: 'Acompanha 3 guarnições à escolha',
            items: mapDish(EXECUTIVO_ITEMS, 'executivo'),
          },
          {
            title: 'Almoço Kids · Até 10 anos',
            subtitle: 'Espaço Kids com pula-pula no salão',
            items: mapDish(KIDS_ITEMS, 'kids'),
          },
        ].filter((g) => g.items.length > 0);

      case 'sobremesas':
        return [
          { title: 'Clássicos da Casa', items: mapDish(SOBREMESAS_COL_1, 'sobre-1') },
          { title: 'Na Brasa & Quentes', items: mapDish(SOBREMESAS_COL_2, 'sobre-2') },
        ].filter((g) => g.items.length > 0);

      case 'vinhos':
        return [
          { title: 'Argentina · 750ml', items: mapDish(VINHOS_ARGENTINA, 'arg') },
          { title: 'Chile · 750ml', items: mapDish(VINHOS_CHILE, 'chi') },
          { title: 'Portugal · 750ml', items: mapDish(VINHOS_PORTUGAL, 'por') },
          { title: 'Espanha, Itália & Brasil · 750ml', items: mapDish(VINHOS_EUROPA_BRASIL, 'eur') },
        ].filter((g) => g.items.length > 0);
    }
  }, [category, search]);

  const totalCount = useMemo(
    () => groups.reduce((acc, group) => acc + group.items.length, 0),
    [groups]
  );

  const heroImageByCategory: Record<Exclude<MenuTabId, 'bebidas'>, string> = {
    entradas: GENERATED_ASSETS.featuredBabyBeef,
    cortes: GENERATED_ASSETS.heroSteak,
    acompanhamentos: GENERATED_ASSETS.specialChefPicanha,
    executivo: GENERATED_ASSETS.featuredCupim,
    sobremesas: GENERATED_ASSETS.galleryDiningSalao,
    vinhos: GENERATED_ASSETS.galleryDiningSalao,
  };

  return (
    <div className="min-h-screen bg-[#08090c] text-[#f5efe6] relative overflow-x-clip">
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        {!bgFailed && (
          <img
            src="/assets/aistudio/teste__1080_x_1920_px__fd2f61cb.png"
            alt=""
            className="w-full h-full object-cover object-center opacity-55"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 20%, rgba(8,9,12,0.55) 0%, rgba(8,9,12,0.88) 72%, rgba(5,6,9,0.96) 100%)',
          }}
        />
      </div>

      <main className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 pt-28 pb-28 md:pb-20">
        {/* Top Back Link & 7-Category Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#d4a359]/20">
          <button
            type="button"
            onClick={onBackToMenu}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#eed4a3] hover:text-[#fbf1dc] transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Todo o Cardápio</span>
          </button>

          <p className="text-xs text-[#a6aab5]">
            <span>{meta.index} / 07</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{meta.itemCountLabel}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span className="text-[#eed4a3]">{meta.priceHighlight}</span>
          </p>
        </div>

        {/* Interactive 7-Category Segmented Navigation */}
        <nav
          aria-label="Categorias Oficiais do Cardápio"
          className="flex flex-wrap gap-2 py-5 border-b border-[#d4a359]/15"
        >
          {CARDAPIO_CATEGORIES.map((cat) => {
            const isActive = cat.id === category;
            return (
              <button
                key={cat.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] shadow-[0_6px_18px_rgba(212,163,89,0.28)]'
                    : 'bg-[#14161c]/85 border border-[#d4a359]/25 text-[#d6d0c4] hover:border-[#eed4a3] hover:text-[#fbf1dc]'
                }`}
              >
                {cat.index}. {cat.label}
              </button>
            );
          })}
        </nav>

        {/* Category Hero Header */}
        <section className="grid lg:grid-cols-[1.2fr_0.8fr] gap-8 items-center py-10">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#dfb774]">
              Seção Oficial {meta.index} · {RESTAURANT_INFO.name}
            </p>
            <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#fbf1dc] leading-[0.98] text-balance">
              {meta.label}
            </h1>
            <p className="text-base sm:text-lg text-[#d6d0c4] max-w-[54ch] leading-relaxed">
              {meta.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenReserve(`Preferência de reserva: ${meta.label}`)}
                className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer shadow-[0_8px_24px_rgba(212,163,89,0.28)]"
              >
                Garantir Mesa
              </button>
              <button
                type="button"
                onClick={() => onSelectCategory('bebidas')}
                className="inline-flex items-center justify-center min-h-[46px] px-5 rounded-full border border-[#d4a359]/40 bg-[#14161c]/85 text-[#eed4a3] text-sm font-medium whitespace-nowrap shrink-0 hover:border-[#eed4a3] transition-colors cursor-pointer"
              >
                Ver Bebidas &amp; Drinks Interativo →
              </button>
            </div>
          </div>

          <figure className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#d4a359]/25 bg-[#14161c]">
            <img
              src={heroImageByCategory[category]}
              alt={meta.label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#08090c]/75 via-transparent to-transparent"
              aria-hidden="true"
            />
          </figure>
        </section>

        {/* Search Input */}
        <div className="mb-8 max-w-md">
          <label htmlFor="busca-categoria" className="sr-only">
            Filtrar itens em {meta.label}
          </label>
          <div className="flex items-center gap-2.5 min-h-[48px] px-4 rounded-full border border-[#d4a359]/35 bg-[#14161c]/90">
            <Search size={16} className="text-[#dfb774] shrink-0" aria-hidden="true" />
            <input
              id="busca-categoria"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Buscar em ${meta.label}...`}
              className="flex-1 min-w-0 bg-transparent text-sm text-[#fbf1dc] placeholder:text-[#9ca0ab] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Limpar busca"
                className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[#eed4a3] hover:bg-[#d4a359]/20"
              >
                <X size={15} />
              </button>
            )}
          </div>
        </div>

        {/* Category Groups & Ledger */}
        {totalCount === 0 ? (
          <div className="py-10 px-6 rounded-2xl border border-[#d4a359]/25 bg-[#14161c]/85">
            <p className="font-serif text-2xl text-[#eed4a3] mb-2">Nenhum item encontrado</p>
            <p className="text-sm text-[#a6aab5] mb-4">
              Não encontramos opções para &ldquo;{search.trim()}&rdquo; em {meta.label}.
            </p>
            <button
              type="button"
              onClick={() => setSearch('')}
              className="px-5 py-2.5 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold cursor-pointer"
            >
              Limpar filtro
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {groups.map((group) => (
              <section key={group.title} aria-label={group.title}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#d4a359]/25">
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#fbf1dc]">
                    {group.title}
                  </h2>
                  {group.subtitle && (
                    <span className="text-xs sm:text-sm text-[#a6aab5]">{group.subtitle}</span>
                  )}
                </div>

                <ol className="divide-y divide-[#d4a359]/20 border-b border-[#d4a359]/20">
                  {group.items.map((item) => (
                    <li
                      key={item.key}
                      className="grid grid-cols-[minmax(108px,152px)_minmax(0,1fr)_auto] sm:items-center gap-3 sm:gap-6 py-4 px-2 hover:bg-[#d4a359]/[0.05] transition-colors"
                    >
                      <span className="font-serif text-lg sm:text-xl font-semibold text-[#eed4a3] tabular-nums">
                        {item.price}
                      </span>
                      <div className="min-w-0">
                        <p className="text-base font-semibold text-[#fbf1dc]">{item.name}</p>
                        {item.description && (
                          <p className="text-sm text-[#a6aab5] mt-0.5 leading-snug">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenReserve(item.reserveNote)}
                        className="text-xs font-semibold text-[#eed4a3] hover:text-[#fbf1dc] underline underline-offset-4 decoration-[#d4a359] whitespace-nowrap cursor-pointer"
                      >
                        Reservar
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            ))}

            {category === 'cortes' && (
              <section aria-label="Pontos da Carne Preparados na Brasa" className="pt-2">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#dfb774] mb-3">
                  Pontos da Carne Preparados na Brasa
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {DONENESS_GUIDE.map((step) => (
                    <div
                      key={step.title}
                      className="rounded-xl bg-[#14161c]/90 p-3 border border-[#d4a359]/25"
                    >
                      <div className={`h-1.5 rounded-full mb-2 bg-gradient-to-r ${step.gradient}`} />
                      <p className="text-xs font-semibold text-[#fbf1dc] leading-tight">
                        {step.title}
                      </p>
                      <p className="text-[11px] text-[#a6aab5] mt-1 leading-snug">{step.desc}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Footer Return Row */}
        <div className="mt-16 pt-8 border-t border-[#d4a359]/20 flex flex-wrap items-center justify-between gap-4">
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
