import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ARROZ_ITEMS,
  BATATAS_ITEMS,
  CERVEJAS_ITEMS,
  CORTES_DA_BRASA,
  DONENESS_GUIDE,
  DRINKS_ITEMS,
  ENTRADAS_COL_1,
  ENTRADAS_COL_2,
  EXECUTIVO_ITEMS,
  FAROFAS_ITEMS,
  KIDS_ITEMS,
  MENU_TABS,
  MenuDish,
  MOLHOS_ITEMS,
  NAO_ALCOOLICOS_ITEMS,
  SOBREMESAS_COL_1,
  SOBREMESAS_COL_2,
  VINHOS_ARGENTINA,
  VINHOS_CHILE,
  VINHOS_EUROPA_BRASIL,
  VINHOS_PORTUGAL,
} from '../data/menuData';
import { MenuTabId } from '../types';

const ALL_DISHES: MenuDish[] = [
  ...ENTRADAS_COL_1, ...ENTRADAS_COL_2, ...ARROZ_ITEMS, ...BATATAS_ITEMS, ...FAROFAS_ITEMS,
  ...MOLHOS_ITEMS, ...EXECUTIVO_ITEMS, ...KIDS_ITEMS, ...SOBREMESAS_COL_1, ...SOBREMESAS_COL_2,
  ...CERVEJAS_ITEMS, ...NAO_ALCOOLICOS_ITEMS, ...DRINKS_ITEMS, ...VINHOS_ARGENTINA,
  ...VINHOS_CHILE, ...VINHOS_PORTUGAL, ...VINHOS_EUROPA_BRASIL,
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const panelVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 14 : -14,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -14 : 14,
  }),
};

const DishListGroup: React.FC<{
  title: string;
  note?: string;
  items: MenuDish[];
  className?: string;
}> = ({ title, note, items, className = '' }) => (
  <div className={className}>
    <h3 className="font-serif text-2xl font-medium text-[#eed4a3] pb-2.5 mb-4 border-b border-[#d4a359]/20 flex flex-wrap items-baseline justify-between gap-2">
      <span>{title}</span>
      {note && (
        <span className="font-sans text-xs font-normal text-[#888b96] tracking-wide">
          {note}
        </span>
      )}
    </h3>
    <div>
      {items.map((item) => (
        <div
          key={item.name}
          className="py-2.5 border-b border-dashed border-white/10 last:border-b-0 transition-colors duration-150 hover:bg-white/[0.02] px-1 -mx-1 rounded-md"
        >
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-[0.95rem] font-medium text-[#f5efe6]">{item.name}</span>
            <span className="text-[0.94rem] font-semibold text-[#eed4a3] tabular-nums whitespace-nowrap">
              {item.price}
            </span>
          </div>
          {item.description && (
            <p className="mt-1 text-xs font-light text-[#888b96] leading-relaxed">
              {item.description}
            </p>
          )}
        </div>
      ))}
    </div>
  </div>
);
const MENU_BG_IMAGE = '/assets/aistudio/4_5bd50a79.png';

const TwoColumnBoard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14">
    <div
      aria-hidden="true"
      className="hidden lg:block absolute top-1 bottom-1 left-1/2 -translate-x-1/2 w-px bg-gradient-to-b from-transparent via-[#d4a359]/45 to-transparent pointer-events-none"
    />
    {children}
  </div>
);
export const OfficialMenu: React.FC<{ onOpenMenuPage?: () => void }> = ({
  onOpenMenuPage,
}) => {
  const [activeTab, setActiveTab] = useState<MenuTabId>('entradas');
  const [direction, setDirection] = useState(1);
  const [search, setSearch] = useState('');
  const term = search.trim().toLowerCase();
  const searching = term.length >= 2;
  const results = searching
    ? ALL_DISHES.filter((d) =>
        `${d.name} ${d.description ?? ''}`.toLowerCase().includes(term)
      )
    : [];

  const handleSelectTab = (nextId: MenuTabId) => {
    const prevIdx = MENU_TABS.findIndex((t) => t.id === activeTab);
    const nextIdx = MENU_TABS.findIndex((t) => t.id === nextId);
    if (nextIdx !== prevIdx) {
      setDirection(nextIdx > prevIdx ? 1 : -1);
      setActiveTab(nextId);
    }
  };

  return (
    <section
      id="cardapio-completo"
      className="relative overflow-hidden py-16 sm:py-24 bg-[#0b0c10] border-y border-[#d4a359]/10"
    >
      {/* Adapted Slate & Herbs Background Layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Mobile portrait native fit */}
        <img
          src={MENU_BG_IMAGE}
          alt=""
          className="md:hidden absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />

        {/* Desktop widescreen pebbled slate base */}
        <img
          src={MENU_BG_IMAGE}
          alt=""
          className="hidden md:block absolute inset-0 h-full w-full object-cover object-center opacity-55 blur-[1.5px] scale-105"
        />

        {/* Desktop top-left herb bowl anchor framing the menu board */}
        <div className="hidden md:block absolute top-10 lg:top-14 left-0 w-[380px] lg:w-[460px] aspect-[9/16] mask-fade-tl opacity-95">
          <img
            src={MENU_BG_IMAGE}
            alt=""
            className="h-full w-full object-cover object-left-top"
          />
        </div>

        {/* Desktop bottom-right fresh leaves anchor */}
        <div className="hidden md:block absolute bottom-6 right-0 w-[400px] lg:w-[490px] aspect-[9/16] mask-fade-br opacity-95">
          <img
            src={MENU_BG_IMAGE}
            alt=""
            className="h-full w-full object-cover object-right-bottom"
          />
        </div>

        {/* Center readability vignette & seamless top/bottom section blends */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_52%,rgba(10,11,14,0.28)_0%,rgba(10,11,14,0.52)_100%)]" />
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0f1014] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0c0d11] to-transparent" />
      </div>

      <div className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8">
        <header className="text-center mb-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
            Cardápio Oficial
          </p>
          <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
            Sabores do Braseiro São Pedro
          </h2>
          <p className="max-w-xl mx-auto mt-2.5 text-sm font-light text-[#b7bac4]">
            Navegue pelas seções do nosso cardápio completo com valores atualizados.
          </p>
          <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
          <div className="mt-4">
            <a
              href="/cardapio"
              onClick={(e) => {
                if (onOpenMenuPage) {
                  e.preventDefault();
                  onOpenMenuPage();
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] uppercase text-[#eed4a3] hover:text-[#fbf1dc] underline underline-offset-4 decoration-[#d4a359]/45 transition-colors"
            >
              Abrir página exclusiva do cardápio →
            </a>
          </div>
        </header>

        <div className="max-w-md mx-auto mb-6">
          <label htmlFor="busca-cardapio" className="sr-only">Buscar no cardápio</label>
          <input
            id="busca-cardapio"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar no cardápio (ex.: picanha, vinho, kids)"
            className="w-full min-h-[44px] rounded-full bg-[#16171d]/85 border border-[#d4a359]/35 px-5 text-sm text-[#f5efe6] placeholder:text-[#888b96] focus:outline-none focus:border-[#eed4a3] transition-colors duration-150"
          />
        </div>

        {/* Interactive Category Tabs */}
        <div
          role="tablist"
          aria-label="Categorias do Cardápio"
          className="flex flex-wrap justify-center gap-2 mb-8"
        >
          {MENU_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTab(tab.id)}
                className={`press-scale relative px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-[13px] font-medium whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'text-[#14110b] font-semibold border-transparent'
                    : 'bg-[#14161c]/80 text-[#b7bac4] border-[#d4a359]/25 hover:text-[#fbf1dc] hover:border-[#eed4a3]/50'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="menu-tab-pill"
                    aria-hidden="true"
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="absolute inset-0 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] shadow-[0_6px_22px_rgba(212,163,89,0.35)]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Double-Matte Slate Menu Board */}
        <div className="rounded-[20px] border border-white/[0.08] bg-[#14161c]/85 p-2 sm:p-3 shadow-[0_28px_72px_rgba(0,0,0,0.85)] backdrop-blur-[2px]">
          <div
            role="tabpanel"
            className="rounded-[14px] border border-[#d4a359]/25 bg-gradient-to-b from-[#13151b]/95 via-[#0f1116]/98 to-[#0b0c10]/98 p-6 sm:p-10 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] overflow-hidden"
          >
            {searching ? (
              results.length ? (
                <DishListGroup title={`Resultados para "${search.trim()}"`} items={results} />
              ) : (
                <p className="text-center text-sm text-[#b7bac4]">Nada encontrado. Tente outra palavra ou fale com a gente no WhatsApp.</p>
              )
            ) : (
              <AnimatePresence mode="popLayout" custom={direction}>
                <motion.div
                  key={activeTab}
                  custom={direction}
                  variants={panelVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                >
                  {activeTab === 'entradas' && (
                    <TwoColumnBoard>
                      <DishListGroup title="Entradas & Porções" items={ENTRADAS_COL_1} />
                      <DishListGroup title="Da Brasa & Petiscos" items={ENTRADAS_COL_2} />
                    </TwoColumnBoard>
                  )}

                {activeTab === 'cortes' && (
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 mb-4 border-b border-[#d4a359]/20">
                      <h3 className="font-serif text-2xl font-medium text-[#eed4a3]">
                        Cortes da Brasa
                      </h3>
                      <span className="text-xs text-[#888b96]">
                        Combo Braseiro: escolha 3 acompanhamentos por + R$ 60
                      </span>
                    </div>

                    <div className="overflow-x-auto mb-8">
                      <table className="w-full border-collapse tabular-nums">
                        <thead>
                          <tr className="border-b border-[#d4a359]/30">
                            <th className="text-left text-xs uppercase tracking-[0.12em] text-[#dfb774] py-2.5 px-2">
                              Corte Selecionado
                            </th>
                            <th className="text-right text-xs uppercase tracking-[0.12em] text-[#dfb774] py-2.5 px-2">
                              Meia (300g)
                            </th>
                            <th className="text-right text-xs uppercase tracking-[0.12em] text-[#dfb774] py-2.5 px-2">
                              Inteira (600g)
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {CORTES_DA_BRASA.map((cut) => (
                            <tr
                              key={cut.name}
                              className="border-b border-dashed border-white/10 last:border-b-0"
                            >
                              <td className="py-3 px-2 text-sm sm:text-base text-[#f5efe6]">
                                {cut.name}
                              </td>
                              <td className="py-3 px-2 text-right text-sm sm:text-base font-semibold text-[#eed4a3]">
                                {cut.half}
                              </td>
                              <td className="py-3 px-2 text-right text-sm sm:text-base font-semibold text-[#eed4a3]">
                                {cut.full}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <h4 className="font-serif text-xl font-medium text-[#eed4a3] pb-2 mb-4 border-b border-[#d4a359]/20">
                      Guia de Pontos da Carne
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                      {DONENESS_GUIDE.map((step) => (
                        <div
                          key={step.title}
                          className="rounded-xl border border-[#d4a359]/20 bg-[#0c0d11]/80 p-3.5 text-center"
                        >
                          <div
                            className={`h-2 rounded-full mb-2.5 bg-gradient-to-r ${step.gradient}`}
                          />
                          <h5 className="text-xs font-semibold text-[#fbf1dc] mb-1">
                            {step.title}
                          </h5>
                          <p className="text-xs text-[#888b96] leading-snug">{step.desc}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-6 p-4 rounded-xl border border-[#d4a359]/25 bg-[#d4a359]/10 text-sm text-[#b7bac4]">
                      <strong className="text-[#eed4a3]">
                        Sugestão do Chef para 2 pessoas — R$ 240:
                      </strong>{' '}
                      Entrada (Coração da Brasa) + Principal (Picanha da Brasa 300g + 3 acompanhamentos) + Sobremesa (Pudim Tradicional).
                    </div>
                  </div>
                )}

                {activeTab === 'acompanhamentos' && (
                  <TwoColumnBoard>
                    <div>
                      <DishListGroup title="Arroz" items={ARROZ_ITEMS} />
                      <DishListGroup
                        title="Batatas & Legumes"
                        items={BATATAS_ITEMS}
                        className="mt-8"
                      />
                    </div>
                    <div>
                      <DishListGroup title="Farofas & Outros" items={FAROFAS_ITEMS} />
                      <DishListGroup
                        title="Molhos Opcionais"
                        note="R$ 10 cada"
                        items={MOLHOS_ITEMS}
                        className="mt-8"
                      />
                    </div>
                  </TwoColumnBoard>
                )}

                {activeTab === 'executivo' && (
                  <TwoColumnBoard>
                    <div>
                      <DishListGroup
                        title="Almoço Executivo"
                        note="Segunda a Sexta (exceto feriados)"
                        items={EXECUTIVO_ITEMS}
                      />
                      <div className="mt-5 p-4 rounded-xl border border-[#d4a359]/25 bg-[#d4a359]/10 text-sm text-[#b7bac4]">
                        <strong className="text-[#eed4a3]">
                          Escolha 3 acompanhamentos entre:
                        </strong>{' '}
                        Arroz branco, arroz de brócolis, purê de batatas, batata palito, batata portuguesa, feijão, farofa de ovos, farofa de banana, legumes na brasa e vinagrete.
                      </div>
                    </div>

                    <div>
                      <DishListGroup
                        title="Almoço KIDS"
                        note="Crianças até 10 anos"
                        items={KIDS_ITEMS}
                      />
                      <div className="mt-5 p-4 rounded-xl border border-[#d4a359]/25 bg-[#d4a359]/10 text-sm text-[#b7bac4]">
                        <strong className="text-[#eed4a3]">Espaço Kids:</strong> O Braseiro São Pedro conta com área kids e pula-pula para a diversão das crianças durante a refeição em família.
                      </div>
                    </div>
                  </TwoColumnBoard>
                )}

                {activeTab === 'sobremesas' && (
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 mb-4 border-b border-[#d4a359]/20">
                      <h3 className="font-serif text-2xl font-medium text-[#eed4a3]">
                        Sobremesas
                      </h3>
                      <span className="text-xs text-[#888b96]">
                        Adoce a sua experiência no Braseiro
                      </span>
                    </div>
                    <TwoColumnBoard>
                      <DishListGroup title="Clássicos" items={SOBREMESAS_COL_1} />
                      <DishListGroup title="Na Brasa & Quentes" items={SOBREMESAS_COL_2} />
                    </TwoColumnBoard>
                  </div>
                )}

                {activeTab === 'bebidas' && (
                  <TwoColumnBoard>
                    <div>
                      <DishListGroup title="Cervejas & Chopp" items={CERVEJAS_ITEMS} />
                      <DishListGroup
                        title="Não Alcoólicos & Doses"
                        items={NAO_ALCOOLICOS_ITEMS}
                        className="mt-8"
                      />
                    </div>
                    <DishListGroup title="Drinks Clássicos & Autorais" items={DRINKS_ITEMS} />
                  </TwoColumnBoard>
                )}

                {activeTab === 'vinhos' && (
                  <TwoColumnBoard>
                    <div>
                      <DishListGroup title="Argentina" note="750ml" items={VINHOS_ARGENTINA} />
                      <DishListGroup
                        title="Chile"
                        note="750ml"
                        items={VINHOS_CHILE}
                        className="mt-8"
                      />
                    </div>
                    <div>
                      <DishListGroup title="Portugal" note="750ml" items={VINHOS_PORTUGAL} />
                      <DishListGroup
                        title="Espanha, Itália & Brasil"
                        note="750ml"
                        items={VINHOS_EUROPA_BRASIL}
                        className="mt-8"
                      />
                    </div>
                  </TwoColumnBoard>
                )}
              </motion.div>
            </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
