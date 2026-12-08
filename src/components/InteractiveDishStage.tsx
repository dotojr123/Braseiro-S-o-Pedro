import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  ListChecks,
  Minus,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { GENERATED_ASSETS } from '../data/menuData';
import {
  buildReservationNotesFromStage,
  buildSelectionKey,
  calculateCustomizedDishPrice,
  CUSTOM_INGREDIENTS,
  CustomIngredient,
  DONENESS_CHOICES,
  DonenessOptionId,
  formatBRL,
  getCircularOffset,
  SavedStageSelection,
  STAGE_DISHES,
  StageDish,
  StageMode,
  toggleIngredientSelection,
  wrapCarouselIndex,
} from '../utils/dishStageLogic';
import { plural } from '../utils/plural';

interface InteractiveDishStageProps {
  onOpenReserveWithNotes: (notes: string) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const LUXURY_SPRING = {
  type: 'spring',
  stiffness: 340,
  damping: 32,
  mass: 0.85,
} as const;

const IngredientArtwork: React.FC<{ id: string; active: boolean }> = ({ id, active }) => {
  const stroke = active ? '#eed4a3' : '#888b96';
  switch (id) {
    case 'alecrim-flor-sal':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
          <path d="M9 27C14 21 20 15 27 8" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M15 21C13 17 14 13 17 11" stroke="#84cc16" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M19 17C23 18 26 17 28 14" stroke="#84cc16" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="11" cy="13" r="1.5" fill="#fbf1dc" />
          <circle cx="24" cy="24" r="1.5" fill="#fbf1dc" />
        </svg>
      );
    case 'chimichurri-casa':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
          <path d="M8 20C8 25.5 12.5 29 18 29C23.5 29 28 25.5 28 20H8Z" stroke={stroke} strokeWidth="1.7" />
          <path d="M11 20C12 16 15 14 18 14C21 14 24 16 25 20" fill="#15803d" fillOpacity="0.45" />
          <circle cx="15" cy="17" r="1.2" fill="#86efac" />
          <circle cx="21" cy="17" r="1.2" fill="#f87171" />
        </svg>
      );
    case 'arroz-sao-pedro':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
          <ellipse cx="18" cy="21" rx="10" ry="6.5" stroke={stroke} strokeWidth="1.6" />
          <path d="M11 20C13 14.5 23 14.5 25 20" fill="#eed4a3" fillOpacity="0.35" />
          <circle cx="15" cy="18" r="1.1" fill="#fbf1dc" />
          <circle cx="19" cy="17" r="1.1" fill="#fbf1dc" />
          <circle cx="21" cy="19.5" r="1.1" fill="#d97706" />
        </svg>
      );
    case 'batata-portuguesa':
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
          <ellipse cx="15" cy="19" rx="7" ry="4.5" transform="rotate(-18 15 19)" fill="#ca8a04" fillOpacity="0.4" stroke={stroke} strokeWidth="1.5" />
          <ellipse cx="21" cy="17" rx="7" ry="4.5" transform="rotate(14 21 17)" fill="#eab308" fillOpacity="0.35" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 36" className="w-7 h-7" fill="none" aria-hidden="true">
          <path d="M10 22C10 15 14 11 18 11C22 11 26 15 26 22C26 24.5 22.5 26.5 18 26.5C13.5 26.5 10 24.5 10 22Z" fill="#fde68a" fillOpacity="0.28" stroke={stroke} strokeWidth="1.6" />
          <path d="M13 18C15 16.5 21 16.5 23 18" stroke="#fbf1dc" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
  }
};

export const InteractiveDishStage: React.FC<InteractiveDishStageProps> = ({
  onOpenReserveWithNotes,
}) => {
  const [stageMode, setStageMode] = useState<StageMode>('carousel');
  const [activeIndex, setActiveIndex] = useState(0);
  const [donenessByDish, setDonenessByDish] = useState<Record<string, DonenessOptionId>>({});
  const [ingredientsByDish, setIngredientsByDish] = useState<Record<string, string[]>>({});
  const [selections, setSelections] = useState<SavedStageSelection[]>([]);
  const [listFilter, setListFilter] = useState<'all' | 'saved'>('all');
  const [addedToast, setAddedToast] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [canHover, setCanHover] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia?.('(hover: hover) and (pointer: fine)');
    setCanHover(Boolean(mq?.matches));
    const onChange = (e: MediaQueryListEvent) => setCanHover(e.matches);
    mq?.addEventListener('change', onChange);
    return () => {
      mq?.removeEventListener('change', onChange);
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const activeDish: StageDish = STAGE_DISHES[activeIndex];
  const activeDonenessId: DonenessOptionId = donenessByDish[activeDish.id] ?? 'ao-ponto';
  const activeDoneness =
    DONENESS_CHOICES.find((d) => d.id === activeDonenessId) ?? DONENESS_CHOICES[2];

  const activeIngredientIds =
    ingredientsByDish[activeDish.id] ?? activeDish.defaultIngredientIds;

  const activeIngredients: CustomIngredient[] = useMemo(
    () => CUSTOM_INGREDIENTS.filter((ing) => activeIngredientIds.includes(ing.id)),
    [activeIngredientIds]
  );

  const livePrice = useMemo(
    () => calculateCustomizedDishPrice(activeDish, activeIngredientIds),
    [activeDish, activeIngredientIds]
  );

  const totalSavedItems = useMemo(
    () => selections.reduce((sum, s) => sum + s.quantity, 0),
    [selections]
  );

  const totalSavedValue = useMemo(
    () => selections.reduce((sum, s) => sum + s.unitPrice * s.quantity, 0),
    [selections]
  );

  const stepCarousel = (delta: number) => {
    setActiveIndex((prev) => wrapCarouselIndex(prev + delta, STAGE_DISHES.length));
  };

  const handleToggleIngredient = (ingredientId: string) => {
    setIngredientsByDish((prev) => {
      const current = prev[activeDish.id] ?? activeDish.defaultIngredientIds;
      return {
        ...prev,
        [activeDish.id]: toggleIngredientSelection(current, ingredientId),
      };
    });
  };

  const handleSelectDoneness = (donenessId: DonenessOptionId) => {
    setDonenessByDish((prev) => ({
      ...prev,
      [activeDish.id]: donenessId,
    }));
  };

  const commitActiveDishToSelection = () => {
    const donenessLabel = activeDish.supportsDoneness ? activeDoneness.label : undefined;
    const ingredientNames = activeIngredients.map((i) => i.shortName);
    const key = buildSelectionKey(
      activeDish.id,
      activeDish.supportsDoneness ? activeDonenessId : undefined,
      activeIngredientIds
    );

    setSelections((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        {
          key,
          dishId: activeDish.id,
          title: activeDish.title,
          donenessLabel,
          ingredientNames,
          unitPrice: livePrice,
          quantity: 1,
          image: activeDish.image,
        },
        ...prev,
      ];
    });

    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    const toastMessage = `${activeDish.title} adicionado à seleção`;
    setAddedToast(toastMessage);
    toastTimerRef.current = window.setTimeout(() => {
      setAddedToast((current) => (current === toastMessage ? null : current));
      toastTimerRef.current = null;
    }, 2400);
  };

  const handleRemoveSelection = (key: string) => {
    setSelections((prev) => prev.filter((item) => item.key !== key));
  };

  const handleReserveSelection = () => {
    const notes = buildReservationNotesFromStage(selections, {
      title: activeDish.title,
      donenessLabel: activeDish.supportsDoneness ? activeDoneness.label : undefined,
      ingredientNames: activeIngredients.map((i) => i.name),
      price: livePrice,
    });
    onOpenReserveWithNotes(notes);
  };

  const renderPlateCircle = (dish: StageDish, sizeClass: string, isHero = false) => (
    <div
      className={`relative rounded-full p-2.5 bg-gradient-to-br from-[#232631] via-[#13151b] to-[#0a0b0e] border border-[#d4a359]/35 shadow-[0_24px_60px_rgba(0,0,0,0.8)] ${sizeClass}`}
    >
      {/* Subtle ember aura reacting to chosen doneness when customizing/detailing */}
      {isHero && (
        <div
          aria-hidden="true"
          className="absolute -inset-6 rounded-full blur-2xl opacity-35 pointer-events-none transition-colors duration-200"
          style={{
            background:
              stageMode === 'customize' && dish.supportsDoneness
                ? `radial-gradient(circle, ${activeDoneness.emberColor}88 0%, rgba(212,163,89,0.22) 55%, transparent 75%)`
                : 'radial-gradient(circle, rgba(212,163,89,0.34) 0%, rgba(212,163,89,0.08) 55%, transparent 75%)',
          }}
        />
      )}

      <div className="relative w-full h-full rounded-full overflow-hidden border border-white/10 bg-[#0d0e12]">
        {!failedImages[dish.id] ? (
          <img
            src={dish.image}
            alt={dish.alt}
            referrerPolicy="no-referrer"
            onError={() => setFailedImages((prev) => ({ ...prev, [dish.id]: true }))}
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#161820] text-[#eed4a3]">
            <Flame size={28} />
            <span className="font-serif text-sm text-center px-3">{dish.title}</span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/35 pointer-events-none"
        />
      </div>

      {/* Custom ingredient rim dots on active hero plate in Customize/Detail */}
      {isHero && stageMode !== 'carousel' && activeIngredients.length > 0 && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          {activeIngredients.slice(0, 4).map((ing, idx) => {
            const positions = [
              'top-2 left-1/2 -translate-x-1/2',
              'right-2 top-1/2 -translate-y-1/2',
              'bottom-2 left-1/2 -translate-x-1/2',
              'left-2 top-1/2 -translate-y-1/2',
            ];
            return (
              <span
                key={ing.id}
                className={`absolute ${positions[idx]} w-3 h-3 rounded-full border border-[#0c0d11] shadow-[0_0_8px_rgba(0,0,0,0.7)]`}
                style={{ backgroundColor: ing.accentHex }}
              />
            );
          })}
        </div>
      )}
    </div>
  );

  const isCustomizeTab = stageMode === 'customize';
  const isListTab = stageMode === 'list';

  return (
    <section
      id="degustacao"
      className="scroll-mt-20 py-12 sm:py-16 relative overflow-hidden bg-[#0c0d11] border-t border-[#d4a359]/10"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <header className="text-center mb-6 sm:mb-8">
          <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
            Experiência Interativa na Brasa
          </p>
          <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
            Monte &amp; Explore Sua Brasa
          </h2>
          <p className="max-w-xl mx-auto mt-2.5 text-sm font-light text-[#b7bac4]">
            Navegue pelos pratos, abra os detalhes com transição contínua, escolha ponto e acompanhamentos ou consulte a lista completa.
          </p>
          <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
        </header>

        {/* Interactive Culinary Stage Container */}
        <LayoutGroup id="braseiro-dish-stage">
          <div className="relative rounded-[26px] border border-[#d4a359]/25 bg-gradient-to-b from-[#13151c] via-[#0e1015] to-[#0a0b0f] shadow-[0_28px_80px_rgba(0,0,0,0.65)] overflow-hidden">
            {/* Ambient Stage Radial Ember Glow */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 68% 55% at 50% 42%, rgba(212, 163, 89, 0.14) 0%, rgba(16, 18, 24, 0) 72%)',
              }}
            />

            {/* Stage Top Header */}
            <div className="relative z-20 px-5 sm:px-8 pt-4 pb-3 flex flex-col items-center border-b border-white/[0.06]">
              <div className="flex flex-col items-center mb-2">
                <svg
                  viewBox="0 0 120 18"
                  className="w-20 h-3.5 text-[#d4a359] mb-0.5"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 15C30 3 90 3 112 15"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="font-serif italic text-base text-[#eed4a3] tracking-wide">
                  Mesa do Chef
                </span>
              </div>

              <div className="w-full flex items-center justify-between gap-4">
                <span className="hidden sm:inline-flex text-xs text-[#888b96] tabular-nums whitespace-nowrap">
                  {activeIndex + 1} / {STAGE_DISHES.length} cortes em cena
                </span>

                <div
                  role="tablist"
                  aria-label="Modo de exploração de pratos"
                  className="mx-auto inline-flex items-center gap-6"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={!isCustomizeTab && !isListTab}
                    onClick={() =>
                      setStageMode((m) => (m === 'detail' ? 'detail' : 'carousel'))
                    }
                    className={`press-scale relative py-2 text-sm font-medium whitespace-nowrap shrink-0 min-h-[44px] flex items-center ${
                      !isCustomizeTab && !isListTab
                        ? 'text-[#fbf1dc]'
                        : 'text-[#888b96] hover:text-[#eed4a3]'
                    }`}
                  >
                    Pratos
                    {!isCustomizeTab && !isListTab && (
                      <motion.span
                        layoutId="stage-top-tab-underline"
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#f6deb0] to-[#d4a154]"
                      />
                    )}
                  </button>

                  <span aria-hidden="true" className="text-white/15 select-none">
                    |
                  </span>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={isCustomizeTab}
                    onClick={() => setStageMode('customize')}
                    className={`press-scale relative py-2 text-sm font-medium whitespace-nowrap shrink-0 min-h-[44px] flex items-center gap-1.5 ${
                      isCustomizeTab
                        ? 'text-[#fbf1dc]'
                        : 'text-[#888b96] hover:text-[#eed4a3]'
                    }`}
                  >
                    <SlidersHorizontal size={14} aria-hidden="true" />
                    Personalizar
                    {isCustomizeTab && (
                      <motion.span
                        layoutId="stage-top-tab-underline"
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full bg-gradient-to-r from-[#f6deb0] to-[#d4a154]"
                      />
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setStageMode((m) => (m === 'list' ? 'carousel' : 'list'))}
                  aria-label="Abrir lista de pratos e seleções"
                  className={`press-scale hidden sm:inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 ${
                    isListTab
                      ? 'bg-[#d4a359] text-[#14110b] border-transparent font-semibold'
                      : 'border-[#d4a359]/30 text-[#eed4a3] hover:border-[#eed4a3]'
                  }`}
                >
                  <ShoppingBag size={14} aria-hidden="true" />
                  Seleção ({totalSavedItems})
                </button>
              </div>
            </div>

            {/* Toast Notification */}
            <AnimatePresence>
              {addedToast && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className="relative z-30 mx-auto mt-3 w-fit px-4 py-1.5 rounded-full bg-[#d4a359]/20 border border-[#d4a359]/50 text-xs text-[#fbf1dc] font-medium"
                >
                  {addedToast}
                </motion.div>
              )}
            </AnimatePresence>

            {/* MAIN ANIMATED STAGE BODY */}
            <div className="relative z-10 min-h-[410px] sm:min-h-[430px] px-5 sm:px-10 py-5 sm:py-6 flex flex-col justify-between">
              <AnimatePresence mode="popLayout">
                {/* 1. CAROUSEL VIEW */}
                {stageMode === 'carousel' && (
                  <motion.div
                    key="mode-carousel"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="flex flex-col items-center justify-between flex-1"
                  >
                    {/* Circular 3D-feel Rotating Plate Stage */}
                    <motion.div
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.18}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -45 || info.velocity.x < -500) stepCarousel(1);
                        else if (info.offset.x > 45 || info.velocity.x > 500) stepCarousel(-1);
                      }}
                      className="relative w-full h-[220px] sm:h-[255px] flex items-center justify-center cursor-grab active:cursor-grabbing touch-pan-y select-none"
                    >
                      <button
                        type="button"
                        onClick={() => stepCarousel(-1)}
                        aria-label="Prato anterior"
                        className="press-scale absolute left-0 sm:left-4 z-30 w-11 h-11 rounded-full bg-[#161820]/90 border border-[#d4a359]/35 text-[#eed4a3] flex items-center justify-center hover:border-[#eed4a3]"
                      >
                        <ChevronLeft size={20} />
                      </button>

                      {STAGE_DISHES.map((dish, idx) => {
                        const offset = getCircularOffset(idx, activeIndex, STAGE_DISHES.length);
                        const isCurrent = offset === 0;
                        const isVisible = Math.abs(offset) <= 1;

                        const xShift = offset * 175;
                        const scaleVal = isCurrent ? 1 : isVisible ? 0.7 : 0.55;
                        const rotateVal = offset * 14;

                        return (
                          <motion.div
                            key={dish.id}
                            aria-hidden={!isVisible}
                            animate={{
                              x: xShift,
                              scale: scaleVal,
                              rotate: rotateVal,
                              opacity: isCurrent ? 1 : isVisible ? 0.48 : 0,
                              zIndex: isCurrent ? 20 : isVisible ? 10 : 0,
                            }}
                            transition={LUXURY_SPRING}
                            style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
                            className="absolute flex items-center justify-center"
                          >
                            {isCurrent ? (
                              <motion.button
                                type="button"
                                layoutId="braseiro-stage-plate"
                                transition={LUXURY_SPRING}
                                onClick={() => setStageMode('detail')}
                                aria-label={`Ver detalhes de ${dish.title}`}
                                className="press-scale group relative rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#eed4a3]"
                              >
                                {renderPlateCircle(
                                  dish,
                                  'w-[190px] h-[190px] sm:w-[232px] sm:h-[232px]',
                                  true
                                )}
                                <span className="sr-only">Abrir detalhes de {dish.title}</span>
                              </motion.button>
                            ) : (
                              <button
                                type="button"
                                tabIndex={isVisible ? 0 : -1}
                                onClick={() => setActiveIndex(idx)}
                                aria-label={`Selecionar ${dish.title}`}
                                className="press-scale rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#eed4a3]"
                              >
                                {renderPlateCircle(
                                  dish,
                                  'w-[190px] h-[190px] sm:w-[232px] sm:h-[232px]',
                                  false
                                )}
                              </button>
                            )}
                          </motion.div>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() => stepCarousel(1)}
                        aria-label="Próximo prato"
                        className="press-scale absolute right-0 sm:right-4 z-30 w-11 h-11 rounded-full bg-[#161820]/90 border border-[#d4a359]/35 text-[#eed4a3] flex items-center justify-center hover:border-[#eed4a3]"
                      >
                        <ChevronRight size={20} />
                      </button>
                    </motion.div>

                    {/* Active Dish Title + Trigger */}
                    <div className="text-center mt-2 mb-5">
                      <button
                        type="button"
                        onClick={() => setStageMode('detail')}
                        className="press-scale group inline-flex flex-col items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#eed4a3] rounded-lg px-2 py-1"
                      >
                        <span className="font-serif text-2xl sm:text-3xl font-medium text-[#fbf1dc] tracking-wide group-hover:text-[#eed4a3] transition-colors duration-200">
                          {activeDish.title}
                        </span>
                        <span className="text-xs text-[#dfb774] mt-1 tracking-wider uppercase">
                          {activeDish.subtitle} · {formatBRL(livePrice)} · Toque no prato para explorar
                        </span>
                      </button>
                    </div>

                    {/* Restaurant Info Preview Card */}
                    <button
                      type="button"
                      onClick={() => setStageMode('list')}
                      className="press-scale w-full max-w-xl rounded-2xl border border-[#d4a359]/20 bg-[#171921]/85 hover:border-[#d4a359]/45 px-4 py-3.5 flex items-center justify-between gap-4 text-left"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={GENERATED_ASSETS.galleryDiningSalao}
                          alt="Salão Principal do Braseiro São Pedro"
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[#fbf1dc] truncate">
                            Braseiro São Pedro · Centro Histórico
                          </p>
                          <p className="text-xs text-[#888b96] mt-0.5 truncate">
                            Petrópolis — RJ · Ver lista de {STAGE_DISHES.length} destaques
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="font-serif text-xl font-semibold text-[#eed4a3] tabular-nums block leading-none">
                          {activeDish.rating}
                        </span>
                        <span className="text-[11px] text-[#dfb774] tracking-tight">
                          ★★★★★ ({activeDish.reviewCount})
                        </span>
                      </div>
                    </button>
                  </motion.div>
                )}

                {/* 2. DETAIL VIEW */}
                {stageMode === 'detail' && (
                  <motion.div
                    key="mode-detail"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 flex-1"
                  >
                    <motion.div
                      initial={{ opacity: 0, x: -16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.24, ease: EASE_OUT }}
                      className="lg:col-span-7 order-2 lg:order-1 flex flex-col justify-center"
                    >
                      {activeIngredients.length > 0 && (
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                          {activeIngredients.slice(0, 3).map((ing) => (
                            <div
                              key={ing.id}
                              className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#191b24] border border-[#d4a359]/25"
                            >
                              <IngredientArtwork id={ing.id} active={true} />
                              <span className="text-xs text-[#eed4a3] font-medium whitespace-nowrap">
                                {ing.shortName}
                              </span>
                            </div>
                          ))}
                          {activeIngredients.length > 3 && (
                            <span className="text-xs text-[#888b96]">
                              +{activeIngredients.length - 3} toques
                            </span>
                          )}
                        </div>
                      )}

                      <ul className="space-y-2 text-xs sm:text-sm text-[#b7bac4] mb-4">
                        <li className="flex items-center gap-2.5">
                          <Flame size={15} className="text-[#dfb774] shrink-0" aria-hidden="true" />
                          <span>{activeDish.prepLabel}</span>
                        </li>
                        <li className="flex items-center gap-2.5">
                          <Utensils size={15} className="text-[#dfb774] shrink-0" aria-hidden="true" />
                          <span>
                            {activeDish.supportsDoneness
                              ? `Ponto selecionado: ${activeDoneness.label} · ${activeDish.portionLabel}`
                              : activeDish.specLabel}
                          </span>
                        </li>
                        <li className="flex items-center gap-2.5">
                          <Sparkles size={15} className="text-[#dfb774] shrink-0" aria-hidden="true" />
                          <span>Personalização aberta com toques do Chef</span>
                        </li>
                      </ul>

                      <h3 className="font-serif text-3xl sm:text-4xl font-medium text-[#fbf1dc] leading-tight mb-2.5">
                        {activeDish.title}
                      </h3>

                      <p className="text-sm font-light text-[#b7bac4] leading-relaxed max-w-xl mb-5">
                        {activeDish.description}
                      </p>

                      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 mb-5 border-b border-white/10">
                        <div>
                          <span className="font-serif text-4xl sm:text-5xl font-semibold text-[#fbf1dc] tabular-nums">
                            {formatBRL(livePrice)}
                          </span>
                          <div className="flex items-center gap-2 mt-1.5 text-xs text-[#dfb774]">
                            <span className="flex items-center gap-0.5" aria-hidden="true">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} size={12} fill="currentColor" />
                              ))}
                            </span>
                            <span className="text-[#888b96]">
                              {activeDish.rating} ({activeDish.reviewCount} avaliações)
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={commitActiveDishToSelection}
                            className="press-scale inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-[#d4a359]/45 bg-[#161820] text-[#fbf1dc] text-xs font-medium whitespace-nowrap hover:border-[#eed4a3]"
                          >
                            <Plus size={15} aria-hidden="true" />
                            Adicionar à Seleção
                          </button>

                          <button
                            type="button"
                            onClick={() => setStageMode('customize')}
                            className="press-scale inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold whitespace-nowrap shadow-[0_6px_20px_rgba(212,163,89,0.28)]"
                          >
                            <SlidersHorizontal size={14} aria-hidden="true" />
                            Personalizar
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={handleReserveSelection}
                          className="press-scale inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#1a1c25] border border-[#d4a359]/35 text-[#eed4a3] text-xs sm:text-sm font-medium hover:bg-[#d4a359]/15"
                        >
                          <CalendarCheck size={16} aria-hidden="true" />
                          Reservar Mesa com este Prato
                        </button>
                      </div>
                    </motion.div>

                    <div className="lg:col-span-5 order-1 lg:order-2 relative flex items-center justify-center lg:justify-end">
                      <div className="relative flex items-center justify-center lg:translate-x-8">
                        <motion.button
                          type="button"
                          onClick={() => setStageMode('carousel')}
                          aria-label="Voltar ao carrossel de pratos"
                          whileHover={canHover ? { scale: 1.05 } : undefined}
                          whileTap={{ scale: 0.96 }}
                          className="absolute -left-3 sm:left-0 z-30 w-11 h-11 rounded-full bg-[#1a1c24] border border-[#d4a359]/60 text-[#eed4a3] flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.65)] hover:bg-[#d4a359] hover:text-[#14110b] transition-colors duration-200"
                        >
                          <ArrowLeft size={18} />
                        </motion.button>

                        <motion.div
                          layoutId="braseiro-stage-plate"
                          transition={LUXURY_SPRING}
                        >
                          {renderPlateCircle(
                            activeDish,
                            'w-[205px] h-[205px] sm:w-[260px] sm:h-[260px] lg:w-[285px] lg:h-[285px]',
                            true
                          )}
                        </motion.div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 3. CUSTOMIZE MODE */}
                {stageMode === 'customize' && (
                  <motion.div
                    key="mode-customize"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="flex flex-col items-center justify-between flex-1 gap-5"
                  >
                    <div className="flex flex-col items-center">
                      <motion.div
                        layoutId="braseiro-stage-plate"
                        transition={LUXURY_SPRING}
                      >
                        {renderPlateCircle(
                          activeDish,
                          'w-[144px] h-[144px] sm:w-[168px] sm:h-[168px]',
                          true
                        )}
                      </motion.div>

                      <div className="text-center mt-2.5">
                        <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#fbf1dc]">
                          {activeDish.title}
                        </h3>
                        <p className="text-xs text-[#dfb774] mt-0.5 tabular-nums">
                          Valor ajustado: <strong className="text-[#fbf1dc]">{formatBRL(livePrice)}</strong> ·{' '}
                          {plural(activeIngredients.length, 'acompanhamento ativo', 'acompanhamentos ativos')}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`w-full max-w-4xl mx-auto grid grid-cols-1 gap-6 items-center ${
                        activeDish.supportsDoneness ? 'lg:grid-cols-12' : ''
                      }`}
                    >
                      {activeDish.supportsDoneness && (
                        <div className="lg:col-span-6 flex flex-col items-center">
                          <p className="text-[11px] uppercase tracking-[0.16em] text-[#888b96] text-center mb-2.5">
                            Toque no Corte para Escolher o Ponto
                          </p>

                          <div className="w-full max-w-[320px] rounded-2xl border border-[#d4a359]/35 bg-[#18171a] p-2.5 sm:p-3 shadow-[0_18px_45px_rgba(0,0,0,0.55)]">
                            <div className="relative w-full aspect-[4/5] overflow-hidden rounded-xl bg-[#18171a]">
                              <img
                                src="/assets/aistudio/Design_sem_nome_f9989680.webp"
                                alt="Guia visual dos pontos da carne na brasa: Mal Passado, Ao ponto para mal passado, Ao ponto, Ao ponto para bem passado e Bem passado"
                                className="absolute left-[-94.5%] top-[-7.5%] w-[278%] max-w-none h-auto select-none pointer-events-none"
                              />

                              {(
                                [
                                  { id: 'mal-passado', posClass: 'top-[2.8%] h-[11.8%]' },
                                  { id: 'ponto-mal', posClass: 'top-[14.8%] h-[13.0%]' },
                                  { id: 'ao-ponto', posClass: 'top-[28.1%] h-[12.6%]' },
                                  { id: 'ponto-bem', posClass: 'top-[41.2%] h-[12.3%]' },
                                  { id: 'bem-passado', posClass: 'top-[53.7%] h-[13.8%]' },
                                ] as const
                              ).map((band) => {
                                const opt = DONENESS_CHOICES.find((d) => d.id === band.id);
                                if (!opt) return null;
                                const selected = opt.id === activeDonenessId;

                                return (
                                  <button
                                    key={opt.id}
                                    type="button"
                                    onClick={() => handleSelectDoneness(opt.id)}
                                    aria-pressed={selected}
                                    aria-label={`${opt.label}: ${opt.description}`}
                                    className={`absolute inset-x-0 ${band.posClass} rounded-xl transition-[background-color,box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#eed4a3] ${
                                      selected
                                        ? 'bg-[#d4a359]/14 ring-1 ring-[#eed4a3]/80 shadow-[0_4px_16px_rgba(212,163,89,0.18)]'
                                        : 'hover:bg-white/[0.04] hover:ring-1 hover:ring-[#d4a359]/45'
                                    }`}
                                  >
                                    {selected && (
                                      <span
                                        aria-hidden="true"
                                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#d4a359] text-[#14110b] flex items-center justify-center shadow"
                                      >
                                        <Check size={12} strokeWidth={2.8} />
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}

                      <div
                        className={`flex flex-col gap-4 ${
                          activeDish.supportsDoneness ? 'lg:col-span-6' : 'max-w-xl mx-auto w-full'
                        }`}
                      >
                        {activeDish.supportsDoneness && (
                          <div className="rounded-2xl border border-[#d4a359]/30 bg-[#171922]/90 px-4 py-3 flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-1 w-3 h-3 rounded-full shrink-0 ring-2 ring-white/15"
                              style={{ backgroundColor: activeDoneness.emberColor }}
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] uppercase tracking-[0.14em] text-[#dfb774]">
                                Ponto Selecionado
                              </p>
                              <p className="text-sm font-medium text-[#fbf1dc]">
                                {activeDoneness.label}
                              </p>
                              <p className="text-xs text-[#b7bac4] mt-0.5">
                                {activeDoneness.description}
                              </p>
                            </div>
                          </div>
                        )}

                        <div>
                          <p className="text-[11px] uppercase tracking-[0.16em] text-[#888b96] mb-2.5 text-center lg:text-left">
                            Ingredientes &amp; Guarnições
                          </p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                            {CUSTOM_INGREDIENTS.map((ing) => {
                              const isSelected = activeIngredientIds.includes(ing.id);
                              return (
                                <motion.button
                                  key={ing.id}
                                  type="button"
                                  whileTap={{ scale: 0.96 }}
                                  onClick={() => handleToggleIngredient(ing.id)}
                                  aria-pressed={isSelected}
                                  title={ing.description}
                                  className={`relative min-h-[82px] rounded-2xl p-2.5 border flex flex-col items-center justify-center gap-1.5 transition-[background-color,border-color,color,opacity,transform] duration-200 ${
                                    isSelected
                                      ? 'bg-[#1b1d26] border-[#d4a359]/65 shadow-[0_8px_22px_rgba(212,163,89,0.16)]'
                                      : 'bg-[#101218]/80 border-white/10 opacity-60 hover:opacity-90'
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    className={`absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shadow ${
                                      isSelected
                                        ? 'bg-[#dc2626] text-white'
                                        : 'bg-[#2a2d3a] text-[#eed4a3] border border-[#d4a359]/40'
                                    }`}
                                  >
                                    {isSelected ? <Minus size={11} /> : <Plus size={11} />}
                                  </span>

                                  <IngredientArtwork id={ing.id} active={isSelected} />
                                  <span className="text-[11px] font-medium text-[#fbf1dc] leading-tight text-center">
                                    {ing.shortName}
                                  </span>
                                  <span className="text-[10px] text-[#dfb774] tabular-nums">
                                    {ing.priceDelta === 0 ? 'Incluso' : `+R$ ${ing.priceDelta}`}
                                  </span>
                                </motion.button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setStageMode('detail')}
                            className="press-scale inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-white/15 bg-[#14161e] text-xs font-medium text-[#b7bac4] hover:text-[#fbf1dc] hover:border-[#d4a359]/45"
                          >
                            <ArrowLeft size={14} aria-hidden="true" />
                            Voltar
                          </button>

                          <button
                            type="button"
                            onClick={commitActiveDishToSelection}
                            className="press-scale inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full border border-[#d4a359]/45 bg-[#161820] text-[#fbf1dc] text-xs font-medium hover:border-[#eed4a3]"
                          >
                            <Plus size={14} aria-hidden="true" />
                            Adicionar à Seleção
                          </button>

                          <motion.button
                            type="button"
                            whileHover={canHover ? { scale: 1.03 } : undefined}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => setStageMode('detail')}
                            className="inline-flex items-center gap-1.5 min-h-[44px] px-5 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-xs font-bold uppercase tracking-wider shadow-[0_10px_26px_rgba(212,163,89,0.35)]"
                          >
                            <Check size={16} strokeWidth={2.6} aria-hidden="true" />
                            Confirmar
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 4. LIST VIEW */}
                {stageMode === 'list' && (
                  <motion.div
                    key="mode-list"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="flex flex-col flex-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <div className="inline-flex items-center gap-2 p-1 rounded-xl bg-[#161820] border border-white/10">
                        <button
                          type="button"
                          onClick={() => setListFilter('all')}
                          className={`press-scale min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                            listFilter === 'all'
                              ? 'bg-[#d4a359] text-[#14110b] font-semibold'
                              : 'text-[#b7bac4] hover:text-[#fbf1dc]'
                          }`}
                        >
                          Cortes &amp; Entradas ({STAGE_DISHES.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setListFilter('saved')}
                          className={`press-scale min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                            listFilter === 'saved'
                              ? 'bg-[#d4a359] text-[#14110b] font-semibold'
                              : 'text-[#b7bac4] hover:text-[#fbf1dc]'
                          }`}
                        >
                          Minha Seleção ({totalSavedItems})
                        </button>
                      </div>

                      {selections.length > 0 && (
                        <button
                          type="button"
                          onClick={handleReserveSelection}
                          className="press-scale inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold whitespace-nowrap shadow-[0_6px_18px_rgba(212,163,89,0.28)]"
                        >
                          <CalendarCheck size={14} aria-hidden="true" />
                          Reservar com Seleção ({formatBRL(totalSavedValue)})
                        </button>
                      )}
                    </div>

                    {listFilter === 'all' ? (
                      <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                        {STAGE_DISHES.map((dish, idx) => (
                          <div
                            key={dish.id}
                            className="rounded-2xl border border-white/10 bg-[#15171f]/90 hover:border-[#d4a359]/45 p-3.5 flex items-center justify-between gap-4 transition-colors duration-200"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setActiveIndex(idx);
                                setStageMode('detail');
                              }}
                              className="flex items-center gap-3.5 min-w-0 flex-1 text-left"
                            >
                              <img
                                src={dish.image}
                                alt={dish.alt}
                                referrerPolicy="no-referrer"
                                className="w-14 h-14 rounded-xl object-cover shrink-0 border border-white/10"
                              />
                              <div className="min-w-0">
                                <h4 className="text-sm sm:text-base font-medium text-[#fbf1dc] truncate">
                                  {dish.title}
                                </h4>
                                <p className="text-xs text-[#888b96] truncate mt-0.5">
                                  {dish.category} · {dish.portionLabel}
                                </p>
                                <p className="text-[11px] text-[#dfb774] mt-0.5">
                                  ★★★★★ {dish.rating} ({dish.reviewCount} avaliações)
                                </p>
                              </div>
                            </button>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-serif text-lg sm:text-xl font-semibold text-[#eed4a3] tabular-nums">
                                {formatBRL(dish.basePrice)}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveIndex(idx);
                                  setStageMode('detail');
                                }}
                                aria-label={`Explorar ${dish.title}`}
                                className="press-scale min-h-[40px] px-3 rounded-full border border-[#d4a359]/35 text-xs text-[#fbf1dc] hover:bg-[#d4a359]/15 whitespace-nowrap"
                              >
                                Abrir
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : selections.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center py-12 text-center border border-dashed border-[#d4a359]/25 rounded-2xl">
                        <ShoppingBag size={28} className="text-[#dfb774] mb-3" />
                        <p className="text-sm text-[#fbf1dc] font-medium">
                          Nenhum prato adicionado à sua seleção ainda.
                        </p>
                        <p className="text-xs text-[#888b96] mt-1 max-w-sm">
                          Explore um prato ou toque em &ldquo;+&rdquo; na barra inferior para adicionar com seu ponto e guarnições favoritas.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                        {selections.map((sel) => (
                          <div
                            key={sel.key}
                            className="rounded-2xl border border-[#d4a359]/25 bg-[#161821] p-3.5 flex items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <img
                                src={sel.image}
                                alt={sel.title}
                                referrerPolicy="no-referrer"
                                className="w-12 h-12 rounded-xl object-cover shrink-0 border border-white/10"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#fbf1dc] truncate">
                                  {sel.quantity}x {sel.title}
                                </p>
                                <p className="text-xs text-[#b7bac4] truncate mt-0.5">
                                  {[
                                    sel.donenessLabel ? `Ponto: ${sel.donenessLabel}` : null,
                                    sel.ingredientNames.length
                                      ? sel.ingredientNames.join(', ')
                                      : null,
                                  ]
                                    .filter(Boolean)
                                    .join(' · ') || 'Preparo tradicional da casa'}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 shrink-0">
                              <span className="font-serif text-lg font-semibold text-[#eed4a3] tabular-nums">
                                {formatBRL(sel.unitPrice * sel.quantity)}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveSelection(sel.key)}
                                aria-label={`Remover ${sel.title} da seleção`}
                                className="press-scale w-10 h-10 rounded-full border border-white/10 text-[#888b96] hover:text-rose-400 hover:border-rose-400/40 flex items-center justify-center"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Stage Bottom 3-Button Action Dock */}
            {stageMode !== 'customize' && (
              <div className="relative z-20 px-6 py-4 border-t border-white/[0.07] bg-[#0b0c10]/90 flex items-center justify-between max-w-md mx-auto sm:max-w-none">
                <button
                  type="button"
                  onClick={() => setStageMode('carousel')}
                  aria-label="Voltar ao carrossel de pratos"
                  className="press-scale w-12 h-12 rounded-2xl border border-white/10 bg-[#14161e] text-[#b7bac4] hover:text-[#fbf1dc] hover:border-[#d4a359]/45 flex items-center justify-center"
                >
                  <X size={20} />
                </button>

                <motion.button
                  type="button"
                  whileHover={canHover ? { scale: 1.04 } : undefined}
                  whileTap={{ scale: 0.96 }}
                  onClick={commitActiveDishToSelection}
                  aria-label={`Adicionar ${activeDish.title} à seleção`}
                  className="min-w-[54px] h-12 px-4 rounded-2xl bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] flex items-center justify-center gap-2 font-semibold shadow-[0_10px_26px_rgba(212,163,89,0.35)]"
                >
                  <Plus size={20} strokeWidth={2.4} />
                  <span className="text-xs font-bold uppercase tracking-wider hidden sm:inline">
                    Adicionar
                  </span>
                </motion.button>

                <button
                  type="button"
                  onClick={() => setStageMode((m) => (m === 'list' ? 'carousel' : 'list'))}
                  aria-label="Alternar lista de pratos e seleções"
                  className={`press-scale relative w-12 h-12 rounded-2xl border flex items-center justify-center ${
                    stageMode === 'list'
                      ? 'border-[#eed4a3] bg-[#d4a359]/20 text-[#eed4a3]'
                      : 'border-white/10 bg-[#14161e] text-[#b7bac4] hover:text-[#eed4a3]'
                  }`}
                >
                  <ListChecks size={20} />
                  {totalSavedItems > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#eed4a3] text-[#14110b] text-[10px] font-bold tabular-nums flex items-center justify-center">
                      {totalSavedItems}
                    </span>
                  )}
                </button>
              </div>
            )}
          </div>
        </LayoutGroup>
      </div>
    </section>
  );
};
