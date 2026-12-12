import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, Flame, Search, X } from 'lucide-react';
import {
  DONENESS_GUIDE,
  MenuDish,
  RESTAURANT_INFO,
} from '../data/menuData';
import {
  buildFilteredCardapio,
  CARDAPIO_FILTERS,
  CardapioFilterId,
} from '../utils/menuFilter';

interface CardapioPageProps {
  initialFilter?: CardapioFilterId;
  onNavigateHome: () => void;
  onOpenReserve: (notes?: string) => void;
}

const MENU_PAGE_BACKGROUND = '/assets/aistudio/teste__1080_x_1920_px__fd2f61cb.png';

const GoldRule: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`w-16 h-px bg-gradient-to-r from-[#d4a359]/85 to-[#d4a359]/15 ${className}`}
  />
);

const SectionHeading: React.FC<{
  index: string;
  title: string;
  subtitle?: string;
}> = ({ index, title, subtitle }) => (
  <div className="mb-4">
    <div className="flex items-baseline gap-2">
      <span className="text-[11px] font-medium tracking-[0.18em] text-[#c99748] tabular-nums">
        {index}
      </span>
      <h2 className="text-sm sm:text-[15px] font-semibold uppercase tracking-[0.16em] text-[#eed4a3]">
        {title}
      </h2>
    </div>
    {subtitle && (
      <p className="mt-1 text-xs font-light text-[#9ca0ab]">{subtitle}</p>
    )}
    <GoldRule className="mt-2.5" />
  </div>
);

const DishColumn: React.FC<{
  title: string;
  note?: string;
  items: MenuDish[];
  className?: string;
}> = ({ title, note, items, className = '' }) => {
  if (!items.length) return null;

  return (
    <div className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1.5 mb-2.5 border-b border-[#d4a359]/18">
        <h3 className="font-serif text-lg sm:text-xl font-medium text-[#fbf1dc]">
          {title}
        </h3>
        {note && <span className="text-[11px] text-[#9ca0ab]">{note}</span>}
      </div>
      <div>
        {items.map((item) => (
          <div
            key={item.name}
            className="py-2 border-b border-dashed border-white/[0.08] last:border-b-0"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[0.9rem] font-medium text-[#f5efe6] leading-snug">
                {item.name}
              </span>
              <span className="text-[0.9rem] font-semibold text-[#eed4a3] tabular-nums whitespace-nowrap shrink-0">
                {item.price}
              </span>
            </div>
            {item.description && (
              <p className="mt-0.5 text-xs font-light text-[#9ca0ab] leading-relaxed">
                {item.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

const TwoColSpread: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14">
    <div
      aria-hidden="true"
      className="hidden lg:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-[#d4a359]/75 via-[#d4a359]/55 to-transparent pointer-events-none"
    />
    {children}
  </div>
);

const SlateCutoutDish: React.FC<{
  image: string;
  alt: string;
  title: string;
  subtitle: string;
  price: string;
  sizeClass?: string;
  failed: boolean;
  onImageError: () => void;
  onSelect: () => void;
}> = ({
  image,
  alt,
  title,
  subtitle,
  price,
  sizeClass = 'w-52 h-52 sm:w-60 sm:h-60',
  failed,
  onImageError,
  onSelect,
}) => (
  <button
    type="button"
    onClick={onSelect}
    aria-label={`Reservar mesa com destaque ${title} (${price})`}
    className="group w-full text-center flex flex-col items-center py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#eed4a3]"
  >
    <div className={`relative ${sizeClass} flex items-center justify-center`}>
      {!failed ? (
        <img
          src={image}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={onImageError}
          className="hover-img-scale max-h-full max-w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.78)] select-none"
        />
      ) : (
        <div className="h-full w-full flex items-center justify-center text-[#dfb774]">
          <Flame size={28} />
        </div>
      )}
    </div>
    <div className="mt-1">
      <p className="text-[10px] uppercase tracking-[0.16em] text-[#dfb774]">
        {subtitle} · {price}
      </p>
      <p className="font-serif text-lg text-[#fbf1dc] group-hover:text-[#eed4a3] transition-colors">
        {title}
      </p>
    </div>
  </button>
);

export const CardapioPage: React.FC<CardapioPageProps> = ({
  initialFilter = 'todas',
  onNavigateHome,
  onOpenReserve,
}) => {
  const [activeFilter, setActiveFilter] = useState<CardapioFilterId>(initialFilter);
  const [search, setSearch] = useState('');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [bgFailed, setBgFailed] = useState(false);

  useEffect(() => {
    setActiveFilter(initialFilter);
  }, [initialFilter]);

  const filtered = useMemo(
    () => buildFilteredCardapio(activeFilter, search),
    [activeFilter, search]
  );

  const isEditorialFullSpread = activeFilter === 'todas' && !search.trim();

  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigateHome();
  };

  const renderCortesTable = () => (
    <>
      <div className="overflow-x-auto mb-5">
        <table className="w-full border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-[#d4a359]/28">
              <th className="text-left text-[11px] uppercase tracking-[0.12em] text-[#dfb774] py-2 px-1">
                Corte
              </th>
              <th className="text-right text-[11px] uppercase tracking-[0.12em] text-[#dfb774] py-2 px-1">
                300g
              </th>
              <th className="text-right text-[11px] uppercase tracking-[0.12em] text-[#dfb774] py-2 px-1">
                600g
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.cortes.map((cut) => (
              <tr
                key={cut.name}
                className="border-b border-dashed border-white/[0.08] last:border-b-0"
              >
                <td className="py-2.5 px-1 text-[0.9rem] text-[#f5efe6]">{cut.name}</td>
                <td className="py-2.5 px-1 text-right text-[0.9rem] font-semibold text-[#eed4a3]">
                  {cut.half}
                </td>
                <td className="py-2.5 px-1 text-right text-[0.9rem] font-semibold text-[#eed4a3]">
                  {cut.full}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pt-3 border-t border-[#d4a359]/18">
        <h3 className="font-serif text-base font-medium text-[#fbf1dc] mb-2.5">
          Pontos da Carne
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {DONENESS_GUIDE.map((step) => (
            <div
              key={step.title}
              className="rounded-sm border border-white/[0.08] bg-white/[0.02] p-2"
            >
              <div
                className={`h-1 rounded-full mb-1.5 bg-gradient-to-r ${step.gradient}`}
              />
              <div className="text-[11px] font-semibold text-[#fbf1dc]">
                {step.title}
              </div>
              <p className="text-[10px] text-[#9ca0ab] leading-snug mt-0.5">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <div className="relative min-h-screen bg-[#08090c] text-[#f5efe6]">
      {/* Fixed Dark Leather / Slate Table Background with Fresh Herbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#08090c]"
      >
        {!bgFailed && (
          <img
            src={MENU_PAGE_BACKGROUND}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="h-full w-full object-cover object-center opacity-95"
          />
        )}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_72%_at_50%_40%,rgba(8,9,12,0.12)_0%,rgba(5,6,9,0.68)_100%)]" />
      </div>

      <main className="relative z-10 max-w-[940px] mx-auto px-3 sm:px-6 pt-28 sm:pt-32 pb-28 md:pb-20">
        {/* Double-Beveled Matte Charcoal Slate Board */}
        <div className="bg-[#18191f]/96 p-2 sm:p-3.5 md:p-4 rounded-[3px] border border-white/[0.07] shadow-[0_38px_100px_rgba(0,0,0,0.94),0_12px_28px_rgba(0,0,0,0.85)]">
          <article className="slate-board-surface relative rounded-[2px] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.85)] px-5 py-7 sm:px-9 sm:py-11 md:px-12 md:py-12 overflow-hidden">
            {/* Top-left subtle gold architectural accent strokes matching reference board */}
            <svg
              aria-hidden="true"
              viewBox="0 0 64 56"
              className="hidden sm:block absolute top-6 left-7 w-12 h-10 text-[#dfb774]/85 pointer-events-none"
              fill="none"
            >
              <path d="M4 50L30 8H58L32 50" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" />
            </svg>

            {/* Top Board Showcase Header */}
            <header className="relative grid grid-cols-1 md:grid-cols-[1.15fr_0.85fr] items-center gap-6 pb-8 border-b border-[#d4a359]/22">
              <div className="text-center md:text-left md:pl-8">
                <p className="text-[11px] tracking-[0.22em] uppercase text-[#dfb774] mb-2">
                  {RESTAURANT_INFO.name} · {RESTAURANT_INFO.cityStateZip}
                </p>
                <h1 className="font-serif font-medium text-[clamp(2.2rem,4.6vw,3.45rem)] leading-[1.06] text-[#eed4a3] text-balance">
                  Cardápio da Brasa
                </h1>
                <p className="mt-2.5 text-sm font-light text-[#b7bac4] leading-relaxed max-w-lg mx-auto md:mx-0">
                  Cortes nobres na brasa viva, entradas artesanais, guarnições da serra, drinks autorais e carta de vinhos.
                </p>
                <GoldRule className="mt-4 mx-auto md:mx-0" />
              </div>

              <div className="flex justify-center">
                <SlateCutoutDish
                  image="/assets/aistudio/2_29dfcb39.png"
                  alt="Prato cerâmico com espetinhos grelhados na brasa e cebolinha fresca"
                  title="Na Brasa & Petiscos"
                  subtitle="Para Começar · Grelha Viva"
                  price="A partir de R$ 13"
                  sizeClass="w-56 h-56 sm:w-64 sm:h-64"
                  failed={Boolean(failedImages.heroPlate)}
                  onImageError={() =>
                    setFailedImages((prev) => ({ ...prev, heroPlate: true }))
                  }
                  onSelect={() =>
                    onOpenReserve('Preferência de reserva: Entradas & Petiscos na Brasa')
                  }
                />
              </div>
            </header>

            {/* Integrated Search & Filter Bar */}
            <div className="py-6 border-b border-[#d4a359]/18 space-y-4">
              <div className="max-w-md mx-auto relative">
                <label htmlFor="busca-pagina-cardapio" className="sr-only">
                  Buscar pratos, cortes ou bebidas
                </label>
                <Search
                  size={15}
                  aria-hidden="true"
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca0ab] pointer-events-none"
                />
                <input
                  id="busca-pagina-cardapio"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar prato, corte ou bebida..."
                  className="w-full min-h-[42px] rounded-full bg-[#0c0d11]/90 border border-[#d4a359]/32 pl-10 pr-10 text-sm text-[#f5efe6] placeholder:text-[#888b96] focus:outline-none focus:border-[#eed4a3] transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Limpar busca"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-[#9ca0ab] hover:text-[#fbf1dc]"
                  >
                    <X size={15} />
                  </button>
                )}
              </div>

              <div
                role="tablist"
                aria-label="Filtrar seções do cardápio"
                className="flex flex-wrap justify-center gap-1.5"
              >
                {CARDAPIO_FILTERS.map((tab) => {
                  const isActive = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(tab.id)}
                      className={`press-scale px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                        isActive
                          ? 'bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] font-semibold border-transparent shadow-[0_6px_18px_rgba(212,163,89,0.26)]'
                          : 'bg-[#101116]/90 text-[#b7bac4] border-[#d4a359]/22 hover:text-[#fbf1dc] hover:border-[#eed4a3]/45'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Menu Body */}
            {filtered.totalMatches === 0 ? (
              <div className="py-16 text-center">
                <p className="font-serif text-2xl text-[#eed4a3] mb-2">
                  Nenhum item encontrado
                </p>
                <p className="text-sm text-[#9ca0ab] mb-6">
                  Não encontramos pratos ou bebidas para &ldquo;{search.trim()}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setActiveFilter('todas');
                  }}
                  className="press-scale inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-full border border-[#d4a359]/40 text-xs font-medium text-[#eed4a3] hover:bg-[#d4a359]/12"
                >
                  Mostrar todo o cardápio
                </button>
              </div>
            ) : isEditorialFullSpread ? (
              /* Full Menu: Asymmetric Two-Column Slate Board Split by Continuous Gold Line */
              <div className="relative pt-8 pb-4 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute top-4 bottom-4 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-[#d4a359]/85 via-[#e5be78]/75 to-[#d4a359]/35 pointer-events-none"
                />

                {/* Left Column: Transparent PNG Dish Cutouts + Savory Chapters */}
                <div className="space-y-10">
                  <div className="flex justify-center">
                    <SlateCutoutDish
                      image="/assets/aistudio/4_f328c16d.png"
                      alt="Dupla de linguiças artesanais grelhadas na brasa"
                      title="Linguiça na Brasa"
                      subtitle="Entradas · Molho à Campanha"
                      price="R$ 13"
                      sizeClass="w-48 h-40 sm:w-56 sm:h-44"
                      failed={Boolean(failedImages.linguica)}
                      onImageError={() =>
                        setFailedImages((prev) => ({ ...prev, linguica: true }))
                      }
                      onSelect={() =>
                        onOpenReserve('Preferência de reserva: Linguiça na Brasa (R$ 13)')
                      }
                    />
                  </div>

                  <section aria-label="Para Começar" className="space-y-6">
                    <SectionHeading
                      index="01"
                      title="Para Começar"
                      subtitle="Entradas artesanais e petiscos na brasa"
                    />
                    <DishColumn title="Entradas & Porções" items={filtered.entradas1} />
                    <DishColumn title="Da Brasa & Petiscos" items={filtered.entradas2} />
                  </section>

                  <div className="flex justify-center">
                    <SlateCutoutDish
                      image="/assets/aistudio/3_1df3acbd.png"
                      alt="Três fatias nobres de Picanha grelhadas ao ponto na brasa"
                      title="Picanha da Brasa"
                      subtitle="Meia 300g R$ 119 · Inteira 600g"
                      price="R$ 199"
                      sizeClass="w-48 h-44 sm:w-56 sm:h-48"
                      failed={Boolean(failedImages.picanhaCut)}
                      onImageError={() =>
                        setFailedImages((prev) => ({ ...prev, picanhaCut: true }))
                      }
                      onSelect={() =>
                        onOpenReserve('Preferência de reserva: Picanha da Brasa')
                      }
                    />
                  </div>

                  <section aria-label="Cortes da Brasa">
                    <SectionHeading
                      index="02"
                      title="Cortes da Brasa"
                      subtitle="Combo Braseiro: 3 acompanhamentos por + R$ 60"
                    />
                    {renderCortesTable()}
                  </section>

                  <div className="flex justify-center">
                    <SlateCutoutDish
                      image="/assets/aistudio/5_d4406f3e.png"
                      alt="Corte alto de Baby Beef selado na grelha de carvão"
                      title="Baby Beef na Brasa"
                      subtitle="Meia 300g R$ 79 · Inteira 600g"
                      price="R$ 149"
                      sizeClass="w-44 h-40 sm:w-52 sm:h-44"
                      failed={Boolean(failedImages.babyBeefCut)}
                      onImageError={() =>
                        setFailedImages((prev) => ({ ...prev, babyBeefCut: true }))
                      }
                      onSelect={() =>
                        onOpenReserve('Preferência de reserva: Baby Beef na Brasa')
                      }
                    />
                  </div>

                  <section aria-label="Acompanhamentos e Molhos" className="space-y-6">
                    <SectionHeading
                      index="03"
                      title="Acompanhamentos & Molhos"
                      subtitle="Receitas da serra para compor sua mesa"
                    />
                    <DishColumn title="Arroz" items={filtered.arroz} />
                    <DishColumn title="Batatas & Legumes" items={filtered.batatas} />
                    <DishColumn title="Farofas & Outros" items={filtered.farofas} />
                    <DishColumn
                      title="Molhos Opcionais"
                      note="R$ 10 cada"
                      items={filtered.molhos}
                    />
                  </section>
                </div>

                {/* Right Column: Gold Headed Typography Sections + Crispy Sides Visual */}
                <div className="space-y-10">
                  <section aria-label="Almoço Executivo e Kids" className="space-y-6">
                    <SectionHeading
                      index="04"
                      title="Executivo & Kids"
                      subtitle="Segunda a sexta + opções até 10 anos"
                    />
                    <DishColumn
                      title="Almoço Executivo"
                      note="3 acompanhamentos inclusos"
                      items={filtered.executivo}
                    />
                    <DishColumn
                      title="Almoço KIDS"
                      note="Espaço Kids e pula-pula"
                      items={filtered.kids}
                    />
                  </section>

                  <section aria-label="Sobremesas" className="space-y-6">
                    <SectionHeading
                      index="05"
                      title="Sobremesas"
                      subtitle="Clássicos e preparos quentes na brasa"
                    />
                    <DishColumn title="Clássicos" items={filtered.sobremesas1} />
                    <DishColumn title="Na Brasa & Quentes" items={filtered.sobremesas2} />
                  </section>

                  <div className="flex justify-center">
                    <SlateCutoutDish
                      image="/assets/aistudio/1_14623eb6.png"
                      alt="Bife de Chorizo fatiado com ramos frescos de alecrim e pimenta"
                      title="Bife de Chorizo"
                      subtitle="Meia 300g R$ 99 · Inteira 600g"
                      price="R$ 189"
                      sizeClass="w-56 h-48 sm:w-64 sm:h-52"
                      failed={Boolean(failedImages.chorizo)}
                      onImageError={() =>
                        setFailedImages((prev) => ({ ...prev, chorizo: true }))
                      }
                      onSelect={() =>
                        onOpenReserve('Preferência de reserva: Bife de Chorizo na Brasa')
                      }
                    />
                  </div>

                  <section aria-label="Bebidas e Drinks" className="space-y-6">
                    <SectionHeading
                      index="06"
                      title="Bebidas & Drinks"
                      subtitle="Chopp trincando e coquetelaria clássica"
                    />
                    <DishColumn title="Cervejas & Chopp" items={filtered.cervejas} />
                    <DishColumn
                      title="Não Alcoólicos & Doses"
                      items={filtered.naoAlcoolicos}
                    />
                    <DishColumn
                      title="Drinks Clássicos & Autorais"
                      items={filtered.drinks}
                    />
                  </section>

                  <section aria-label="Carta de Vinhos" className="space-y-6">
                    <SectionHeading
                      index="07"
                      title="Carta de Vinhos"
                      subtitle="Rótulos selecionados para harmonizar na brasa"
                    />
                    <DishColumn title="Argentina" note="750ml" items={filtered.vinhosArgentina} />
                    <DishColumn title="Chile" note="750ml" items={filtered.vinhosChile} />
                    <DishColumn title="Portugal" note="750ml" items={filtered.vinhosPortugal} />
                    <DishColumn
                      title="Espanha, Itália & Brasil"
                      note="750ml"
                      items={filtered.vinhosEuropaBrasil}
                    />
                  </section>
                </div>
              </div>
            ) : (
              /* Filtered Category / Search View Preserving the Gold Center Line Spread */
              <div className="pt-8 space-y-12">
                {(filtered.entradas1.length > 0 || filtered.entradas2.length > 0) && (
                  <section aria-label="Para Começar">
                    <SectionHeading
                      index="01"
                      title="Para Começar"
                      subtitle="Entradas artesanais e petiscos na brasa"
                    />
                    <TwoColSpread>
                      <DishColumn title="Entradas & Porções" items={filtered.entradas1} />
                      <DishColumn title="Da Brasa & Petiscos" items={filtered.entradas2} />
                    </TwoColSpread>
                  </section>
                )}

                {filtered.cortes.length > 0 && (
                  <section aria-label="Cortes da Brasa">
                    <SectionHeading
                      index="02"
                      title="Cortes da Brasa"
                      subtitle="Combo Braseiro: escolha 3 acompanhamentos por + R$ 60"
                    />
                    {renderCortesTable()}
                  </section>
                )}

                {(filtered.arroz.length > 0 ||
                  filtered.batatas.length > 0 ||
                  filtered.farofas.length > 0 ||
                  filtered.molhos.length > 0) && (
                  <section aria-label="Acompanhamentos e Molhos">
                    <SectionHeading
                      index="03"
                      title="Acompanhamentos & Molhos"
                      subtitle="Receitas da serra para compor sua mesa"
                    />
                    <TwoColSpread>
                      <div className="space-y-8">
                        <DishColumn title="Arroz" items={filtered.arroz} />
                        <DishColumn title="Batatas & Legumes" items={filtered.batatas} />
                      </div>
                      <div className="space-y-8">
                        <DishColumn title="Farofas & Outros" items={filtered.farofas} />
                        <DishColumn
                          title="Molhos Opcionais"
                          note="R$ 10 cada"
                          items={filtered.molhos}
                        />
                      </div>
                    </TwoColSpread>
                  </section>
                )}

                {(filtered.executivo.length > 0 || filtered.kids.length > 0) && (
                  <section aria-label="Almoço Executivo e Kids">
                    <SectionHeading
                      index="04"
                      title="Executivo & Kids"
                      subtitle="Segunda a sexta + opções para crianças até 10 anos"
                    />
                    <TwoColSpread>
                      <DishColumn
                        title="Almoço Executivo"
                        note="3 acompanhamentos inclusos"
                        items={filtered.executivo}
                      />
                      <DishColumn
                        title="Almoço KIDS"
                        note="Espaço Kids e pula-pula"
                        items={filtered.kids}
                      />
                    </TwoColSpread>
                  </section>
                )}

                {(filtered.sobremesas1.length > 0 || filtered.sobremesas2.length > 0) && (
                  <section aria-label="Sobremesas">
                    <SectionHeading
                      index="05"
                      title="Sobremesas"
                      subtitle="Clássicos e preparos quentes na brasa"
                    />
                    <TwoColSpread>
                      <DishColumn title="Clássicos" items={filtered.sobremesas1} />
                      <DishColumn title="Na Brasa & Quentes" items={filtered.sobremesas2} />
                    </TwoColSpread>
                  </section>
                )}

                {(filtered.cervejas.length > 0 ||
                  filtered.naoAlcoolicos.length > 0 ||
                  filtered.drinks.length > 0) && (
                  <section aria-label="Bebidas e Drinks">
                    <SectionHeading
                      index="06"
                      title="Bebidas & Drinks"
                      subtitle="Chopp trincando e coquetelaria clássica"
                    />
                    <TwoColSpread>
                      <div className="space-y-8">
                        <DishColumn title="Cervejas & Chopp" items={filtered.cervejas} />
                        <DishColumn
                          title="Não Alcoólicos & Doses"
                          items={filtered.naoAlcoolicos}
                        />
                      </div>
                      <DishColumn
                        title="Drinks Clássicos & Autorais"
                        items={filtered.drinks}
                      />
                    </TwoColSpread>
                  </section>
                )}

                {(filtered.vinhosArgentina.length > 0 ||
                  filtered.vinhosChile.length > 0 ||
                  filtered.vinhosPortugal.length > 0 ||
                  filtered.vinhosEuropaBrasil.length > 0) && (
                  <section aria-label="Carta de Vinhos">
                    <SectionHeading
                      index="07"
                      title="Carta de Vinhos"
                      subtitle="Rótulos selecionados para harmonizar com cortes nobres"
                    />
                    <TwoColSpread>
                      <div className="space-y-8">
                        <DishColumn
                          title="Argentina"
                          note="750ml"
                          items={filtered.vinhosArgentina}
                        />
                        <DishColumn
                          title="Chile"
                          note="750ml"
                          items={filtered.vinhosChile}
                        />
                      </div>
                      <div className="space-y-8">
                        <DishColumn
                          title="Portugal"
                          note="750ml"
                          items={filtered.vinhosPortugal}
                        />
                        <DishColumn
                          title="Espanha, Itália & Brasil"
                          note="750ml"
                          items={filtered.vinhosEuropaBrasil}
                        />
                      </div>
                    </TwoColSpread>
                  </section>
                )}
              </div>
            )}

            {/* Board Bottom CTA + Stamped Gold Emblem */}
            <div className="mt-10 pt-7 border-t border-[#d4a359]/22 flex flex-col sm:flex-row items-center justify-between gap-4 pr-0 sm:pr-10">
              <div className="text-center sm:text-left">
                <p className="font-serif text-xl text-[#eed4a3]">
                  Pronto para saborear na brasa?
                </p>
                <p className="text-xs text-[#9ca0ab] mt-0.5">
                  {RESTAURANT_INFO.address} · {RESTAURANT_INFO.hours}
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href="/"
                  onClick={handleHomeClick}
                  className="press-scale inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-full border border-[#d4a359]/35 text-xs font-medium text-[#eed4a3] hover:bg-[#d4a359]/10 whitespace-nowrap"
                >
                  Voltar à página principal
                </a>
                <button
                  type="button"
                  onClick={() => onOpenReserve()}
                  className="press-scale inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-xs font-semibold text-[#14110b] whitespace-nowrap"
                >
                  <CalendarCheck size={15} aria-hidden="true" />
                  Garantir Mesa
                </button>
              </div>
            </div>

            {/* Bottom-right architectural gold emblem matching the slate board reference */}
            <svg
              aria-hidden="true"
              viewBox="0 0 32 24"
              className="w-6 h-5 text-[#d4a359]/90 mt-5 ml-auto sm:mt-0 sm:ml-0 sm:absolute sm:bottom-5 sm:right-6 pointer-events-none"
              fill="none"
            >
              <path
                d="M4 20L16 5L28 20M10 20L16 12.5L22 20"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
          </article>
        </div>
      </main>
    </div>
  );
};
