import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import stackPicanhaBoard from '../../assets/images/stack_picanha_board_1798191111558.jpg';
import stackEspetoBrasa from '../../assets/images/stack_espeto_brasa_1798191113157.jpg';
import stackSteakDoneness from '../../assets/images/stack_steak_doneness_1798191112818.jpg';
import stackFlatlayBanquete from '../../assets/images/stack_flatlay_banquete_1798191113586.jpg';
import stackCostelaCordeiro from '../../assets/images/stack_costela_cordeiro_1798191113304.jpg';
import stackChefCorteRaw from '../../assets/images/stack_chef_corte_raw_1798191113837.jpg';
import featuredPaoAlho from '../../assets/images/featured_pao_alho_1796708413862.webp';
import galleryDiningSalao from '../../assets/images/gallery_dining_salao_1796708415860.webp';

export interface StackSpreadItem {
  src: string;
  alt: string;
}

export interface StackSpreadTarget {
  x: number;
  y: number;
  rotate: number;
  scale?: number;
  w: number;
  h: number;
}

export interface StackSpreadCard {
  item: StackSpreadItem;
  target: StackSpreadTarget;
  targetSm?: { x: number; y: number };
  linearRotate?: number;
  linearOffset?: { x: number; y: number };
  z?: number;
}

const BRASEIRO_CARDS: StackSpreadCard[] = [
  {
    item: {
      src: stackChefCorteRaw,
      alt: 'Chef do Braseiro São Pedro segurando corte nobre marmorizado sobre bancada de ardósia',
    },
    linearOffset: { x: -35, y: 0 },
    linearRotate: -5,
    target: { x: -30, y: -23, rotate: -4, scale: 0.74, w: 16, h: 30 },
    targetSm: { x: -22, y: -31 },
    z: 2,
  },
  {
    item: {
      src: stackEspetoBrasa,
      alt: 'Espeto artesanal na brasa com cortes selecionados, abobrinha, pimentão e cebola caramelizada',
    },
    linearOffset: { x: -25, y: 0 },
    linearRotate: -3,
    target: { x: 34, y: -21, rotate: 6, scale: 0.8, w: 16, h: 30 },
    targetSm: { x: 22, y: -31 },
    z: 3,
  },
  {
    item: {
      src: stackSteakDoneness,
      alt: 'Cortes fatiados exibindo os cinco pontos da carne sobre ardósia preta com flor de sal',
    },
    linearOffset: { x: -15, y: 0 },
    linearRotate: -1,
    target: { x: -39, y: 6, rotate: -2, scale: 0.86, w: 15, h: 31 },
    targetSm: { x: -22, y: -19 },
    z: 4,
  },
  {
    item: {
      src: stackFlatlayBanquete,
      alt: 'Mesa completa com bife ancho na manteiga de ervas, arroz, batatas fritas, farofa e especiarias',
    },
    linearOffset: { x: -5, y: 0 },
    linearRotate: 1,
    target: { x: 2, y: -26, rotate: 3, scale: 0.76, w: 18, h: 25 },
    targetSm: { x: 22, y: -19 },
    z: 5,
  },
  {
    item: {
      src: stackPicanhaBoard,
      alt: 'Picanha fatiada na tábua de madeira escura com alho assado, alecrim e molho de pimenta',
    },
    linearOffset: { x: 5, y: 0 },
    linearRotate: 2,
    target: { x: 39, y: 12, rotate: -3, scale: 0.84, w: 17, h: 31 },
    targetSm: { x: -22, y: 19 },
    z: 6,
  },
  {
    item: {
      src: stackCostelaCordeiro,
      alt: 'Carré de cordeiro e costela bovina na brasa com limão grelhado em prato de cerâmica escura',
    },
    linearOffset: { x: 15, y: 0 },
    linearRotate: 3,
    target: { x: -27, y: 31, rotate: 5, scale: 0.84, w: 21, h: 24 },
    targetSm: { x: 22, y: 19 },
    z: 7,
  },
  {
    item: {
      src: featuredPaoAlho,
      alt: 'Pão de alho artesanal gratinado com parmesão servido na brasa',
    },
    linearOffset: { x: 25, y: 0 },
    linearRotate: 4,
    target: { x: 2, y: 32, rotate: -2, scale: 0.78, w: 19, h: 23 },
    targetSm: { x: -22, y: 31 },
    z: 8,
  },
  {
    item: {
      src: galleryDiningSalao,
      alt: 'Salão principal do Braseiro São Pedro com iluminação quente no centro de Petrópolis',
    },
    linearOffset: { x: 35, y: 0 },
    linearRotate: 5,
    target: { x: 31, y: 31, rotate: 4, scale: 0.72, w: 17, h: 21 },
    targetSm: { x: 22, y: 31 },
    z: 9,
  },
];

const SCATTER_START = 0.1;
const SCATTER_END = 0.82;
const PARALLAX_INTENSITY = 2.8;
const SPRING_CONFIG = { stiffness: 80, damping: 22, mass: 0.7 };
const PROGRESS_SPRING = { stiffness: 100, damping: 30, restDelta: 0.0001 };

const RESPONSIVE = {
  desktop: {
    scale: null as number | null,
    small: false,
    colX: null as number | null,
    card: null as { w: number; h: number } | null,
  },
  small: {
    scale: 0.96,
    small: true,
    colX: 22.5,
    card: { w: 42, h: 11.4 },
  },
};

function useResponsive() {
  const [r, setR] = useState(RESPONSIVE.desktop);

  useEffect(() => {
    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const mqNarrow = window.matchMedia('(max-width: 767px)');
    const read = () => {
      setR(mqCoarse.matches || mqNarrow.matches ? RESPONSIVE.small : RESPONSIVE.desktop);
    };
    read();
    mqCoarse.addEventListener('change', read);
    mqNarrow.addEventListener('change', read);
    return () => {
      mqCoarse.removeEventListener('change', read);
      mqNarrow.removeEventListener('change', read);
    };
  }, []);

  return r;
}

function usePointerParallax(active: boolean, enabled: boolean) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_CONFIG);
  const y = useSpring(rawY, SPRING_CONFIG);

  useEffect(() => {
    if (!enabled) return;
    if (!active) {
      rawX.set(0);
      rawY.set(0);
      return;
    }

    const onMove = (event: PointerEvent) => {
      rawX.set((event.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((event.clientY / window.innerHeight - 0.5) * 2);
    };
    const onLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, [active, enabled, rawX, rawY]);

  return { x, y };
}

interface CardProps {
  card: StackSpreadCard;
  progress: MotionValue<number>;
  reduce: boolean | null;
  scaleMul: number | null;
  isSmall: boolean;
  colX: number | null;
  fixedCard: { w: number; h: number } | null;
  stackScale: number;
  cardRadius: number;
  pointer: { x: MotionValue<number>; y: MotionValue<number> };
  index: number;
  total: number;
  isSpreadActive: boolean;
}

function StackCard({
  card,
  progress,
  reduce,
  scaleMul,
  isSmall,
  colX,
  fixedCard,
  stackScale,
  cardRadius,
  pointer,
  index,
  total,
  isSpreadActive,
}: CardProps) {
  const { item, target } = card;
  const flat = reduce === true;
  const linearRotate = flat ? 0 : card.linearRotate ?? 0;
  const linearOffset = card.linearOffset ?? { x: 0, y: 0 };
  const restScale = scaleMul ?? target.scale ?? 1;
  const startScale = isSmall ? 1 : stackScale;
  const sm = isSmall && card.targetSm ? card.targetSm : null;
  const endX = sm ? (colX != null ? Math.sign(sm.x) * colX : sm.x) : target.x;
  const endY = sm ? sm.y : target.y;
  const endRotate = flat || isSmall ? 0 : target.rotate;
  const depthFactor = 0.5 + (index / (total - 1 || 1)) * 0.7;

  const translate = useTransform(
    [progress, pointer.x, pointer.y],
    ([p, px, py]: number[]) => {
      const easeP = p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p;
      const startX = isSmall ? linearOffset.x * 0.52 : linearOffset.x;
      const tx = startX + (endX - startX) * easeP;
      const ty = linearOffset.y + (endY - linearOffset.y) * easeP;

      const dx = tx - px * PARALLAX_INTENSITY * depthFactor * p;
      const dy = ty - py * PARALLAX_INTENSITY * depthFactor * p;
      return `calc(-50% + ${dx}vw) calc(-50% + ${dy}vh)`;
    }
  );

  const rotate = useTransform(progress, [0, 1], [linearRotate, endRotate]);
  const scale = useTransform(progress, [0, 1], [startScale, restScale]);
  const width = useTransform(progress, (p) =>
    isSmall && fixedCard ? `${43 + (fixedCard.w - 43) * p}vw` : `${fixedCard ? fixedCard.w : target.w}vw`
  );
  const height = useTransform(progress, (p) =>
    isSmall && fixedCard ? `${26 + (fixedCard.h - 26) * p}vh` : `${fixedCard ? fixedCard.h : target.h}vh`
  );

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 will-change-transform"
      style={{
        width,
        height,
        zIndex: card.z ?? 1,
        translate,
        rotate,
        scale,
      }}
      whileHover={
        isSpreadActive && !isSmall
          ? {
              scale: restScale * 1.07,
              y: -10,
              zIndex: 40,
              transition: { type: 'spring', stiffness: 300, damping: 22 },
            }
          : undefined
      }
    >
      <div
        className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#191612] via-[#12100d] to-[#0a0b0e] shadow-2xl shadow-black/75 ring-1 ring-[#dfb774]/20 transition-all duration-300 hover:ring-[#dfb774]/55 hover:shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
        style={{ borderRadius: `${isSmall ? 12 : cardRadius}px` }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-black/35 via-transparent to-[#eed4a3]/10 opacity-80"
        />
        <img
          src={item.src}
          alt={item.alt}
          draggable={false}
          referrerPolicy="no-referrer"
          loading={index < 5 ? 'eager' : 'lazy'}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
        />
      </div>
    </motion.div>
  );
}

export interface StackSpreadProps {
  id?: string;
  cards?: StackSpreadCard[];
  scrollLength?: number;
  stackScale?: number;
  cardRadius?: number;
  textFadeStart?: number;
  showScrollHint?: boolean;
  eyebrow?: string;
  titleTop?: string;
  titleBottom?: string;
  subtitle?: string;
  onOpenReserve?: () => void;
  onExploreMenu?: () => void;
}

export function StackSpread({
  id = 'top',
  cards = BRASEIRO_CARDS,
  scrollLength = 280,
  stackScale = 0.72,
  cardRadius = 14,
  textFadeStart = 0.22,
  showScrollHint = true,
  eyebrow = 'Est. 2025 · Petrópolis, RJ',
  titleTop = 'Braseiro',
  titleBottom = 'São Pedro.',
  subtitle = 'Fogo alto, cortes nobres e brasa viva em Petrópolis.',
  onOpenReserve,
  onExploreMenu,
}: StackSpreadProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scale: scaleMul, small: isSmall, colX, card: fixedCard } = useResponsive();

  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, PROGRESS_SPRING);
  const progress = useTransform(
    smoothProgress,
    [0, SCATTER_START, SCATTER_END, 1],
    [0, 0, 1, 1]
  );

  const [spread, setSpread] = useState(false);
  useMotionValueEvent(progress, 'change', (p) => {
    setSpread((was) => (was ? p > 0.96 : p >= 0.985));
  });

  const parallaxEnabled = reduce !== true && !isSmall;
  const pointer = usePointerParallax(spread, parallaxEnabled);
  const noScale = reduce === true;

  const copyOpacity = useTransform(progress, [textFadeStart, textFadeStart + 0.3], [0, 1]);
  const copyScale = useTransform(progress, [textFadeStart, 0.85], [0.92, 1]);
  const hintOpacity = useTransform(progress, [0, SCATTER_START + 0.08], [1, 0]);
  const introTitleOpacity = useTransform(progress, [0, SCATTER_START + 0.06], [1, 0]);

  return (
    <section
      id={id}
      ref={wrapRef}
      aria-label="Braseiro São Pedro — Fogo, Brasa e Alta Gastronomia em Petrópolis"
      className="relative w-full select-none bg-[#0a0b0e] text-[#f5efe6]"
      style={{ height: `${scrollLength}vh` }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Subtle ember-gold ambient glow behind the stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="h-[52vw] w-[52vw] rounded-full bg-[radial-gradient(circle,rgba(212,163,89,0.16)_0%,rgba(20,17,11,0.08)_48%,transparent_72%)] blur-[72px]" />
        </div>

        {/* Quiet eyebrow visible above the initial linear stack before scrolling */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-[15vh] z-20 flex flex-col items-center px-6 text-center max-md:top-[18vh]"
          style={{ opacity: introTitleOpacity }}
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#dfb774] sm:text-xs">
            {eyebrow}
          </p>
        </motion.div>

        {/* Centre headline revealed as cards scatter from linear stack into spatial orbit */}
        <motion.div
          className="pointer-events-none absolute inset-0 z-[12] flex flex-col items-center justify-center px-6 text-center"
          style={{
            opacity: copyOpacity,
            scale: noScale ? 1 : copyScale,
          }}
        >
          <div className="relative flex flex-col items-center rounded-full px-8 py-4 sm:py-6 max-md:px-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(10,11,14,0.9)_0%,rgba(10,11,14,0.52)_60%,transparent_100%)]"
            />
            <p className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.26em] text-[#dfb774] sm:mb-3 sm:text-xs">
              {eyebrow}
            </p>
            <h1 className="font-serif text-[clamp(2.25rem,5.2vw,4.75rem)] font-light leading-[0.98] tracking-[-0.02em] text-[#f5efe6] [text-wrap:balance]">
              {titleTop}{' '}
              <span className="italic font-normal text-[#eed4a3]">{titleBottom}</span>
            </h1>
            <p className="mt-2.5 max-w-[44ch] text-xs font-light leading-relaxed tracking-wide text-[#f5efe6]/75 [text-wrap:balance] sm:mt-4 sm:text-base">
              {subtitle}
            </p>
            {(onOpenReserve || onExploreMenu) && (
              <div
                className="mt-4 flex flex-nowrap items-center justify-center gap-2.5 sm:mt-7 sm:gap-3"
                style={{ pointerEvents: spread ? 'auto' : 'none' }}
              >
                {onOpenReserve && (
                  <button
                    type="button"
                    onClick={onOpenReserve}
                    className="whitespace-nowrap shrink-0 rounded-full bg-gradient-to-r from-[#dfb774] via-[#eed4a3] to-[#c99748] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#14110b] shadow-[0_10px_28px_rgba(212,163,89,0.28)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eed4a3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b0e] sm:px-6 sm:py-2.5 sm:text-xs sm:tracking-[0.16em]"
                  >
                    Reservar Mesa
                  </button>
                )}
                {onExploreMenu && (
                  <button
                    type="button"
                    onClick={onExploreMenu}
                    className="whitespace-nowrap shrink-0 rounded-full border border-[#dfb774]/40 bg-[#0f1014]/75 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#f5efe6] backdrop-blur-sm transition-colors duration-200 hover:border-[#eed4a3] hover:text-[#eed4a3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#eed4a3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b0e] sm:px-6 sm:py-2.5 sm:text-xs sm:tracking-[0.16em]"
                  >
                    Ver Cardápio
                  </button>
                )}
              </div>
            )}
          </div>
        </motion.div>

        {/* Cards layout stage */}
        <div className="absolute inset-0 z-10">
          {cards.map((card, i) => (
            <StackCard
              key={card.item.src}
              card={card}
              progress={progress}
              reduce={reduce}
              scaleMul={scaleMul}
              isSmall={isSmall}
              colX={colX}
              fixedCard={fixedCard}
              stackScale={stackScale}
              cardRadius={cardRadius}
              pointer={pointer}
              index={i}
              total={cards.length}
              isSpreadActive={spread}
            />
          ))}
        </div>

        {/* Scroll instruction hint */}
        {showScrollHint && (
          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-[5vh] z-20 flex flex-col items-center gap-2 text-[11px] font-medium uppercase tracking-[0.26em] text-[#eed4a3]/85 max-md:bottom-24"
            style={{ opacity: hintOpacity }}
          >
            <span>Role para explorar</span>
            <div className="relative h-6 w-px overflow-hidden bg-[#dfb774]/30">
              <motion.div
                className="absolute inset-x-0 top-0 h-full bg-[#eed4a3]"
                animate={{ y: ['-100%', '100%'] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}

export default StackSpread;
