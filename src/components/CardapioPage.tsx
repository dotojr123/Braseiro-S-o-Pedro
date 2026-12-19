import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flame, Search, X } from 'lucide-react';
import {
  DONENESS_GUIDE,
  GENERATED_ASSETS,
  MenuDish,
  RESTAURANT_INFO,
} from '../data/menuData';
import {
  buildFilteredCardapio,
  CARDAPIO_CATEGORIES,
  CARDAPIO_FILTERS,
  CardapioFilterId,
} from '../utils/menuFilter';
import { MenuTabId } from '../types';

gsap.registerPlugin(ScrollTrigger);

interface CardapioPageProps {
  initialFilter?: CardapioFilterId;
  onSelectCategory: (category: MenuTabId) => void;
  onNavigateHome: () => void;
  onOpenReserve: (notes?: string) => void;
}

interface MenuLedgerRow {
  key: string;
  price: string;
  name: string;
  description?: string;
  group: string;
  highlight?: boolean;
  reserveNote: string;
}

interface MenuLedgerChapter {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  rows: MenuLedgerRow[];
}

const PROCESS_STEPS = [
  {
    num: '1',
    title: 'Cortes Selecionados',
    desc: 'Picanha, Chorizo, Baby Beef, Maminha, Cupim e Fraldinha em porções de 300g ou 600g.',
    image: GENERATED_ASSETS.heroSteak,
    alt: 'Cortes nobres fatiados na tábua com flor de sal e alecrim',
    bg: '#1c1814',
  },
  {
    num: '2',
    title: 'Para Começar',
    desc: 'Pão de alho com parmesão, provoleta com melado, empanada argentina e trio mini burger.',
    image: GENERATED_ASSETS.featuredPaoAlho,
    alt: 'Pão de alho artesanal gratinado com queijo parmesão na brasa',
    bg: '#32291f',
  },
  {
    num: '3',
    title: 'Brasa Viva & Manteiga',
    desc: 'Cupim casqueirado lentamente na brasa, selagem em carvão quente e manteiga aromática.',
    image: GENERATED_ASSETS.featuredCupim,
    alt: 'Cupim do Braseiro finalizado na manteiga com batata frita',
    bg: '#2b2018',
  },
  {
    num: '4',
    title: 'Salão & Área Kids',
    desc: 'No Centro Histórico de Petrópolis, com chopp trincando, carta de vinhos e pula-pula.',
    image: GENERATED_ASSETS.galleryDiningSalao,
    alt: 'Salão principal do Braseiro São Pedro com iluminação aconchegante',
    bg: '#26201a',
  },
];

const FAVORITES_WALL = [
  {
    id: 'picanha',
    title: 'Picanha na Brasa',
    caption: '300g R$ 119 · 600g R$ 199',
    image: GENERATED_ASSETS.specialChefPicanha,
    alt: 'Picanha na pedra vulcânica servida com Arroz São Pedro',
    isCutout: false,
    vars: { '--cw-x': '0%', '--cw-y': '1%', '--cw-w': '27%', '--cw-r': '-6deg' },
    reserveNote: 'Preferência de reserva: Picanha na Brasa',
  },
  {
    id: 'baby-beef',
    title: 'Baby Beef Gorgonzola',
    caption: '300g · R$ 99',
    image: GENERATED_ASSETS.featuredBabyBeef,
    alt: 'Baby Beef com creme de gorgonzola suave e batata portuguesa',
    isCutout: false,
    vars: { '--cw-x': '35%', '--cw-y': '0%', '--cw-w': '25%', '--cw-r': '4deg' },
    reserveNote: 'Preferência de reserva: Baby Beef com Creme de Gorgonzola',
  },
  {
    id: 'cupim',
    title: 'Cupim do Braseiro',
    caption: '300g · R$ 89',
    image: GENERATED_ASSETS.featuredCupim,
    alt: 'Cupim casqueirado na brasa finalizado na manteiga',
    isCutout: false,
    vars: { '--cw-x': '68%', '--cw-y': '3%', '--cw-w': '28%', '--cw-r': '-3deg' },
    reserveNote: 'Preferência de reserva: Cupim do Braseiro',
  },
  {
    id: 'pao-alho',
    title: 'Pão de Alho Parmesão',
    caption: 'Dupla R$ 22 · Unid. R$ 13',
    image: GENERATED_ASSETS.featuredPaoAlho,
    alt: 'Dupla de pão de alho gratinada com parmesão',
    isCutout: false,
    vars: { '--cw-x': '3%', '--cw-y': '54%', '--cw-w': '25%', '--cw-r': '5deg' },
    reserveNote: 'Preferência de reserva: Pão de Alho com Parmesão',
  },
  {
    id: 'chorizo',
    title: 'Bife de Chorizo',
    caption: '300g R$ 99 · 600g R$ 189',
    image: '/assets/aistudio/1_14623eb6.png',
    alt: 'Bife de Chorizo fatiado com alecrim fresco',
    isCutout: true,
    vars: { '--cw-x': '37%', '--cw-y': '50%', '--cw-w': '27%', '--cw-r': '-4deg' },
    reserveNote: 'Preferência de reserva: Bife de Chorizo na Brasa',
  },
  {
    id: 'espetinhos',
    title: 'Brasa & Petiscos',
    caption: 'A partir de R$ 13',
    image: '/assets/aistudio/2_29dfcb39.png',
    alt: 'Prato com espetinhos preparados na brasa e cebolinha',
    isCutout: true,
    vars: { '--cw-x': '70%', '--cw-y': '55%', '--cw-w': '25%', '--cw-r': '7deg' },
    reserveNote: 'Preferência de reserva: Entradas & Petiscos na Brasa',
  },
] as const;

const DONENESS_PHOTO_URL =
  '/assets/aistudio/teste__1080_x_1920_px___5__ac0e0d81.png';

const ANATOMY_DETAILS = [
  {
    num: '1',
    title: DONENESS_GUIDE[0].title,
    desc: DONENESS_GUIDE[0].desc,
    x: 74,
    y: 18,
    cx: 444,
    cy: 70,
    rx: 28,
    ry: 74,
    rotate: -43,
    pinLeft: '84%',
    pinTop: '26%',
  },
  {
    num: '2',
    title: DONENESS_GUIDE[1].title,
    desc: DONENESS_GUIDE[1].desc,
    x: 62,
    y: 29,
    cx: 374,
    cy: 118,
    rx: 28,
    ry: 80,
    rotate: -43,
    pinLeft: '73%',
    pinTop: '43%',
  },
  {
    num: '3',
    title: DONENESS_GUIDE[2].title,
    desc: DONENESS_GUIDE[2].desc,
    x: 51,
    y: 42,
    cx: 304,
    cy: 170,
    rx: 28,
    ry: 82,
    rotate: -43,
    pinLeft: '62%',
    pinTop: '58%',
  },
  {
    num: '4',
    title: DONENESS_GUIDE[3].title,
    desc: DONENESS_GUIDE[3].desc,
    x: 39,
    y: 55,
    cx: 234,
    cy: 222,
    rx: 28,
    ry: 82,
    rotate: -43,
    pinLeft: '51%',
    pinTop: '72%',
  },
  {
    num: '5',
    title: DONENESS_GUIDE[4].title,
    desc: DONENESS_GUIDE[4].desc,
    x: 27,
    y: 69,
    cx: 162,
    cy: 276,
    rx: 28,
    ry: 82,
    rotate: -43,
    pinLeft: '36%',
    pinTop: '88%',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Como funciona o Combo Braseiro nos cortes?',
    a: 'Ao pedir qualquer corte de 300g ou 600g (Baby Beef, Maminha, Cupim, Chorizo, Picanha, Fraldinha ou Galeto Desossado), você pode adicionar + R$ 60 para escolher 3 acompanhamentos à sua preferência.',
  },
  {
    q: 'Quais dias o Almoço Executivo está disponível?',
    a: 'De segunda a sexta-feira no almoço, com 3 acompanhamentos inclusos: Meio Galeto (R$ 39), Baby Beef ou Maminha (R$ 49), Chorizo (R$ 59) e Picanha Executivo (R$ 69).',
  },
  {
    q: 'A casa conta com Espaço Kids e pratos infantis?',
    a: 'Sim! Temos Espaço Kids com pula-pula e cardápio dedicado para crianças até 10 anos: Franguinho na Brasa (R$ 29), Mini Parrillita (R$ 35) e Braseirinho Mac & Beef (R$ 39).',
  },
  {
    q: 'Posso escolher o ponto da minha carne à mesa?',
    a: 'Com certeza. Preparamos 5 pontos na brasa: Mal Passado, Ao ponto para mal passado, Ao ponto, Ao ponto para bem passado e Bem passado.',
  },
  {
    q: 'Como faço para reservar mesa para família ou eventos?',
    a: `Você pode clicar em "Garantir Mesa" nesta página para escolher data, horário e área (Salão Principal, Próximo à Área Kids, Almoço Executivo ou Mesa do Chef) ou chamar no WhatsApp ${RESTAURANT_INFO.whatsappDisplay}.`,
  },
];

const ScrawlUnderline: React.FC<{ className?: string }> = ({ className = 'ce-link__line' }) => (
  <svg className={className} viewBox="0 0 120 10" preserveAspectRatio="none" aria-hidden="true">
    <path d="M2 6c14-5 22 4 36 0s24-5 38 0 26 4 42-1" />
  </svg>
);

const HIGHLIGHT_DISH_NAMES = new Set([
  'Baby Beef com Creme de Gorgonzola',
  'Picanha',
  'Arroz São Pedro (Carreteiro com Nata)',
  'Picanha Executivo',
  'Pudim Tradicional',
  'Negroni',
  'Bianchi Particular Malbec',
]);

function mapDishes(items: MenuDish[], group: string): MenuLedgerRow[] {
  return items.map((item) => ({
    key: `${group}-${item.name}`,
    price: item.price,
    name: item.name,
    description: item.description,
    group,
    highlight: HIGHLIGHT_DISH_NAMES.has(item.name),
    reserveNote: `Preferência de reserva: ${item.name} (${item.price})`,
  }));
}

export const CardapioPage: React.FC<CardapioPageProps> = ({
  initialFilter = 'todas',
  onSelectCategory,
  onNavigateHome,
  onOpenReserve,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const processRef = useRef<HTMLElement>(null);
  const heavyFrameRef = useRef<HTMLDivElement>(null);
  const heavyZoomRef = useRef<HTMLDivElement>(null);
  const heavyTriggerRef = useRef<ScrollTrigger | null>(null);
  const heavyDurationRef = useRef(0);
  const dsBoardRef = useRef<HTMLDivElement>(null);
  const dsMarkRef = useRef<HTMLSpanElement>(null);

  const [activeFilter, setActiveFilter] = useState<CardapioFilterId>(initialFilter);
  const [search, setSearch] = useState('');
  const [activeAnatomyIdx, setActiveAnatomyIdx] = useState<number>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setActiveFilter(initialFilter);
  }, [initialFilter]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const filtered = useMemo(
    () => buildFilteredCardapio(activeFilter, search),
    [activeFilter, search]
  );

  const chapters = useMemo<MenuLedgerChapter[]>(() => {
    const list: MenuLedgerChapter[] = [];

    const entradasRows = [
      ...mapDishes(filtered.entradas1, 'Entradas & Porções'),
      ...mapDishes(filtered.entradas2, 'Da Brasa & Petiscos'),
    ];
    if (entradasRows.length) {
      list.push({
        id: 'sec-entradas',
        index: '01',
        title: 'Para Começar',
        subtitle: 'Entradas artesanais e petiscos na brasa',
        rows: entradasRows,
      });
    }

    if (filtered.cortes.length) {
      list.push({
        id: 'sec-cortes',
        index: '02',
        title: 'Cortes da Brasa',
        subtitle: '300g / 600g · Combo Braseiro (+ R$ 60 com 3 acompanhamentos)',
        rows: filtered.cortes.map((cut) => ({
          key: `corte-${cut.name}`,
          price: cut.half === '—' ? `600g ${cut.full}` : `300g ${cut.half} · 600g ${cut.full}`,
          name: cut.name,
          description:
            cut.half === '—'
              ? 'Porção inteira (600g) preparada no ponto escolhido à mesa.'
              : 'Disponível em meia porção (300g) ou porção inteira (600g).',
          group: 'Cortes da Brasa',
          highlight: cut.name === 'Picanha',
          reserveNote: `Preferência de reserva: Corte ${cut.name} na Brasa`,
        })),
      });
    }

    const acompRows = [
      ...mapDishes(filtered.arroz, 'Arroz'),
      ...mapDishes(filtered.batatas, 'Batatas & Legumes'),
      ...mapDishes(filtered.farofas, 'Farofas & Outros'),
      ...mapDishes(filtered.molhos, 'Molhos Opcionais'),
    ];
    if (acompRows.length) {
      list.push({
        id: 'sec-acompanhamentos',
        index: '03',
        title: 'Acompanhamentos & Molhos',
        subtitle: 'Receitas da serra para compor sua mesa',
        rows: acompRows,
      });
    }

    const execRows = [
      ...mapDishes(filtered.executivo, 'Almoço Executivo'),
      ...mapDishes(filtered.kids, 'Almoço KIDS'),
    ];
    if (execRows.length) {
      list.push({
        id: 'sec-executivo',
        index: '04',
        title: 'Executivo & Kids',
        subtitle: 'Segunda a sexta (3 acompanhamentos) + opções até 10 anos',
        rows: execRows,
      });
    }

    const sobreRows = [
      ...mapDishes(filtered.sobremesas1, 'Clássicos'),
      ...mapDishes(filtered.sobremesas2, 'Na Brasa & Quentes'),
    ];
    if (sobreRows.length) {
      list.push({
        id: 'sec-sobremesas',
        index: '05',
        title: 'Sobremesas',
        subtitle: 'Clássicos da casa e preparos quentes na brasa',
        rows: sobreRows,
      });
    }

    const bebRows = [
      ...mapDishes(filtered.cervejas, 'Cervejas & Chopp'),
      ...mapDishes(filtered.naoAlcoolicos, 'Não Alcoólicos & Doses'),
      ...mapDishes(filtered.drinks, 'Drinks Clássicos & Autorais'),
    ];
    if (bebRows.length) {
      list.push({
        id: 'sec-bebidas',
        index: '06',
        title: 'Bebidas & Drinks',
        subtitle: 'Chopp trincando e coquetelaria clássica',
        rows: bebRows,
      });
    }

    const vinhoRows = [
      ...mapDishes(filtered.vinhosArgentina, 'Argentina · 750ml'),
      ...mapDishes(filtered.vinhosChile, 'Chile · 750ml'),
      ...mapDishes(filtered.vinhosPortugal, 'Portugal · 750ml'),
      ...mapDishes(filtered.vinhosEuropaBrasil, 'Espanha, Itália & Brasil · 750ml'),
    ];
    if (vinhoRows.length) {
      list.push({
        id: 'sec-vinhos',
        index: '07',
        title: 'Carta de Vinhos',
        subtitle: 'Rótulos selecionados para harmonizar na brasa',
        rows: vinhoRows,
      });
    }

    return list;
  }, [filtered]);

  // Core GSAP ScrollTrigger Choreography for Sections 1, 2, 3, 4, 6, 7
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Process Horizontal Track
        const processSection = processRef.current;
        if (processSection) {
          const stage = processSection.querySelector<HTMLElement>('.ce-pr-stage');
          const track = processSection.querySelector<HTMLElement>('.ce-pr-track');
          const line = processSection.querySelector<SVGSVGElement>('.ce-pr-line');
          if (stage && track) {
            processSection.setAttribute('data-track', 'true');
            const getRun = () => Math.max(1, track.scrollWidth - window.innerWidth);

            const trackTl = gsap.timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                id: 'ce-process-track',
                trigger: stage,
                pin: true,
                start: 'top top',
                end: () => '+=' + getRun(),
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            });

            trackTl.to(track, { x: () => -getRun(), duration: 1 }, 0);
            if (line) {
              trackTl.fromTo(
                line,
                { clipPath: 'inset(0% 100% 0% 0%)' },
                { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9 },
                0
              );
            }

            processSection.querySelectorAll<HTMLElement>('.ce-pr-step').forEach((step, idx) => {
              const photo = step.querySelector<HTMLElement>('.ce-pr-photo');
              if (!photo) return;
              gsap.from(photo, {
                rotation: `+=${idx % 2 ? 12 : -12}`,
                scale: 0.84,
                ease: 'none',
                scrollTrigger: {
                  id: `ce-process-step-${idx + 1}`,
                  trigger: step,
                  containerAnimation: trackTl,
                  start: 'left 96%',
                  end: 'center 52%',
                  scrub: true,
                },
              });
            });
          }
        }

        // 2. Crew Wall Unpack
        const wall = root.querySelector<HTMLElement>('.ce-cw-wall');
        if (wall) {
          const items = [...wall.querySelectorAll<HTMLElement>('.ce-cw-item')];
          if (items.length && window.innerWidth >= 900) {
            const towards = (item: HTMLElement, axis: 'x' | 'y') =>
              axis === 'x'
                ? (wall.offsetWidth / 2 - (item.offsetLeft + item.offsetWidth / 2)) * 0.9
                : (Math.min(wall.offsetHeight, window.innerHeight) / 2 -
                    (item.offsetTop + item.offsetHeight / 2)) *
                  0.9;

            const wallTl = gsap.timeline({
              scrollTrigger: {
                id: 'ce-crew-unpack',
                trigger: wall,
                start: 'top 85%',
                end: 'center 55%',
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            });

            items.forEach((item, i) => {
              wallTl.from(
                item,
                {
                  x: () => towards(item, 'x'),
                  y: () => towards(item, 'y'),
                  rotation: () => `+=${[-18, 14, -10, 16, -13, 10][i % 6]}`,
                  scale: 0.8,
                  duration: 0.5,
                  ease: 'power2.out',
                },
                i * 0.06
              );
            });
          }
        }

        // 3. Heavy / Anatomia do Corte 4-Stop Zoom Tour
        const heavyStage = root.querySelector<HTMLElement>('.ce-hv-stage');
        const frame = heavyFrameRef.current;
        const zoomEl = heavyZoomRef.current;
        if (heavyStage && frame && zoomEl) {
          const heavyItems = [...heavyStage.querySelectorAll<HTMLElement>('.ce-hv-item')];
          const rings = [...frame.querySelectorAll<SVGEllipseElement>('.ce-hv-marks ellipse')];
          const S = 2.15;
          const step = 1.6;
          const clamp = (val: number, size: number) => Math.min(0, Math.max(size - size * S, val));
          const panX = (i: number) =>
            clamp(frame.offsetWidth * (0.5 - (Number(heavyItems[i]?.dataset.x ?? 50) / 100) * S), frame.offsetWidth);
          const panY = (i: number) =>
            clamp(frame.offsetHeight * (0.5 - (Number(heavyItems[i]?.dataset.y ?? 50) / 100) * S), frame.offsetHeight);

          const heavyTl = gsap.timeline({
            defaults: { ease: 'power2.inOut' },
            scrollTrigger: {
              id: 'ce-heavy-tour',
              trigger: heavyStage,
              pin: true,
              start: () => (window.innerWidth < 900 ? 'top top+=82' : 'center center'),
              end: () => '+=' + window.innerHeight * 2.6,
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const time = self.progress * heavyTl.duration();
                const idx = Math.floor((time - 0.45) / step);
                if (time > 0.45 && idx >= 0 && idx < heavyItems.length && (time - 0.45) % step < step - 0.2) {
                  setActiveAnatomyIdx((prev) => (prev === idx ? prev : idx));
                } else if (time <= 0.45) {
                  setActiveAnatomyIdx((prev) => (prev === 0 ? prev : 0));
                }
              },
            },
          });

          heavyTriggerRef.current = heavyTl.scrollTrigger ?? null;

          heavyItems.forEach((_, i) => {
            const ring = rings[i];
            const len = ring ? Math.ceil(ring.getTotalLength()) + 2 : 200;
            heavyTl.to(zoomEl, { scale: S, x: () => panX(i), y: () => panY(i), duration: 1 }, i * step);
            if (ring) {
              heavyTl.fromTo(
                ring,
                { strokeDasharray: len, strokeDashoffset: len },
                { strokeDashoffset: 0, duration: 0.5, ease: 'none' },
                i * step + 0.55
              );
            }
          });
          heavyTl.to(zoomEl, { scale: 1, x: 0, y: 0, duration: 1 }, heavyItems.length * step);
          heavyDurationRef.current = heavyTl.duration();
        }

        // 4. Scrawl, Slap, Peel Micro-Animations
        root.querySelectorAll<HTMLElement>('[data-ce-motion~="scrawl"]').forEach((el, idx) => {
          const paths = el.matches('path, line, polyline, circle')
            ? [el as unknown as SVGGeometryElement]
            : ([...el.querySelectorAll('path, line, polyline, circle')] as SVGGeometryElement[]);
          const tl = gsap.timeline({
            scrollTrigger: {
              id: `ce-scrawl-${idx}`,
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          });
          paths.forEach((p, i) => {
            const len = Math.ceil(typeof p.getTotalLength === 'function' ? p.getTotalLength() : 200) + 2;
            tl.fromTo(
              p,
              { strokeDasharray: len, strokeDashoffset: len },
              {
                strokeDashoffset: 0,
                duration: 0.7,
                ease: 'power2.inOut',
                clearProps: 'strokeDasharray,strokeDashoffset',
              },
              i * 0.12
            );
          });
        });

        root.querySelectorAll<HTMLElement>('[data-ce-motion~="slap"]').forEach((el, idx) => {
          const turn = el.dataset.turn ? Number(el.dataset.turn) : 9;
          gsap.from(el, {
            scale: 1.2,
            rotation: `+=${turn}`,
            y: -26,
            autoAlpha: 0,
            duration: 0.55,
            ease: 'back.out(2.1)',
            scrollTrigger: {
              id: `ce-slap-${idx}`,
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          });
        });

        root.querySelectorAll<HTMLElement>('[data-ce-motion~="peel"]').forEach((el, idx) => {
          const turn = el.dataset.turn ? Number(el.dataset.turn) : -10;
          gsap.from(el, {
            rotation: `+=${turn}`,
            yPercent: 14,
            ease: 'none',
            scrollTrigger: {
              id: `ce-peel-${idx}`,
              trigger: el,
              start: 'top bottom',
              end: 'center 55%',
              scrub: 0.6,
            },
          });
        });

        // 7. Contact Say Shrink + Tape Slide
        const contactSection = root.querySelector<HTMLElement>('#contact');
        if (contactSection) {
          const say = contactSection.querySelector<HTMLElement>('.ce-ct-say');
          const tapes = [...contactSection.querySelectorAll<HTMLElement>('.ce-ct-tapes .ce-tape')];
          const photo = contactSection.querySelector<HTMLElement>('.ce-ct-photo');
          const contactTl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              id: 'ce-contact-say',
              trigger: contactSection,
              start: 'top 90%',
              end: 'center 55%',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          });
          if (say) {
            contactTl.from(
              say,
              { scale: () => (window.innerWidth < 900 ? 1.55 : 2.1), duration: 1, ease: 'power2.out' },
              0
            );
          }
          tapes.forEach((tape, i) => {
            contactTl.from(
              tape,
              {
                x: () => (i % 2 ? 1 : -1) * Math.min(200, window.innerWidth * 0.25),
                rotation: () => `+=${i % 2 ? 14 : -12}`,
                duration: 0.6,
              },
              0.2 + i * 0.08
            );
          });
          if (photo) {
            contactTl.from(photo, { y: 120, rotation: '+=10', duration: 0.7 }, 0.12);
          }
        }

        return () => {
          processRef.current?.removeAttribute('data-track');
          heavyTriggerRef.current = null;
        };
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // Moving Yellow Highlighter Sweep on #cardapio-lista rows
  useEffect(() => {
    const board = dsBoardRef.current;
    const mark = dsMarkRef.current;
    const section = containerRef.current?.querySelector<HTMLElement>('#cardapio-lista');
    if (!board || !mark || !section || reducedMotion || filtered.totalMatches === 0) {
      section?.removeAttribute('data-marking');
      ScrollTrigger.refresh();
      return;
    }

    const rows = [...board.querySelectorAll<HTMLElement>('.ce-ds-row')];
    if (!rows.length) {
      section.removeAttribute('data-marking');
      return;
    }

    section.setAttribute('data-marking', 'true');
    let current = -1;
    let sweep: gsap.core.Timeline | undefined;

    const place = (index: number, instant = false) => {
      const safeIndex = Math.min(rows.length - 1, Math.max(0, index));
      if (safeIndex === current && !instant) return;
      current = safeIndex;
      const row = rows[safeIndex];
      if (!row) return;
      const base = mark.offsetHeight || 76;
      const topOffset = row.getBoundingClientRect().top - board.getBoundingClientRect().top;
      const scaleY = row.offsetHeight / base;

      sweep?.kill();
      if (instant) {
        gsap.set(mark, { y: topOffset, scaleY, scaleX: 1, transformOrigin: '0% 0%' });
        return;
      }
      sweep = gsap
        .timeline()
        .to(mark, { scaleX: 0, transformOrigin: '100% 0%', duration: 0.14, ease: 'power2.in' })
        .set(mark, { y: topOffset, scaleY })
        .to(mark, { scaleX: 1, transformOrigin: '0% 0%', duration: 0.28, ease: 'power3.out' });
    };

    const st = ScrollTrigger.create({
      id: 'ce-cardapio-marker',
      trigger: board,
      start: 'top 62%',
      end: 'bottom 42%',
      onUpdate: (self) => place(Math.floor(self.progress * rows.length)),
      onRefresh: (self) => place(Math.floor(self.progress * rows.length), true),
    });

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      place(0, true);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      sweep?.kill();
      st.kill();
      section.removeAttribute('data-marking');
    };
  }, [activeFilter, search, filtered.totalMatches, reducedMotion]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 88);
    window.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const handleSelectAnatomy = (idx: number) => {
    setActiveAnatomyIdx(idx);
    const st = heavyTriggerRef.current;
    const totalDur = heavyDurationRef.current;
    if (st && totalDur > 0 && !reducedMotion) {
      const targetTime = idx * 1.6 + 0.95;
      const targetProgress = Math.min(0.95, Math.max(0.05, targetTime / totalDur));
      const targetScroll = st.start + targetProgress * (st.end - st.start);
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }
  };

  const reducedMotionZoomTransform = useMemo(() => {
    if (!reducedMotion) return undefined;
    const detail = ANATOMY_DETAILS[activeAnatomyIdx];
    if (!detail) return undefined;
    return `scale(1.65) translate(${50 - detail.x}%, ${50 - detail.y}%)`;
  }, [activeAnatomyIdx, reducedMotion]);

  const markImageFailed = (key: string) =>
    setFailedImages((prev) => ({ ...prev, [key]: true }));

  return (
    <div ref={containerRef} className="cardapio-editorial">
      {/* Fixed Braseiro dark leather & herb table backdrop */}
      <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
        {!failedImages['page-bg'] && (
          <img
            src="/assets/aistudio/teste__1080_x_1920_px__fd2f61cb.png"
            alt=""
            className="w-full h-full object-cover object-center opacity-70"
            referrerPolicy="no-referrer"
            onError={() => markImageFailed('page-bg')}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 24%, rgba(8,9,12,0.5) 0%, rgba(7,8,11,0.82) 72%, rgba(5,6,9,0.92) 100%)',
          }}
        />
      </div>

      <main id="cardapio-main">
        {/* 1. DA BRASA À MESA (Pinned Horizontal Track) */}
        <section id="process" ref={processRef} className="ce-process" aria-label="Da Brasa à Mesa">
          <div className="ce-pr-stage">
            <div className="ce-pr-track">
              <div className="ce-pr-intro">
                <img
                  src="/assets/aistudio/teste__1080_x_1920_px___500_x_500_px___247_x_95_px___1__89f3571a.png"
                  alt="Braseiro São Pedro"
                  width={185}
                  height={71}
                  className="w-[152px] sm:w-[178px] h-auto object-contain select-none"
                />
                <h1 className="ce-text-2">
                  Da brasa
                  <br />à mesa
                </h1>
                <p className="ce-text-7">
                  No coração de Petrópolis, cada corte nobre passa pela brasa viva até chegar à sua mesa com ponto exato e sabor marcante.
                </p>
                <p className="ce-text-4">Fogo alto, ponto exato</p>
                <div className="ce-pr-actions">
                  <button
                    type="button"
                    className="ce-btn"
                    onClick={() => scrollToSection('cardapio-lista')}
                  >
                    <span className="ce-btn__label">Explorar cardápio</span>
                    <svg className="ce-btn__icon" viewBox="0 0 20 20" aria-hidden="true">
                      <path d="M3 10h13M11 5l5 5-5 5" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="ce-btn-2"
                    onClick={() => onOpenReserve()}
                  >
                    <span className="ce-btn-2__icon" aria-hidden="true">
                      <svg viewBox="0 0 20 20">
                        <path d="M7 5l8 5-8 5z" />
                      </svg>
                    </span>
                    <span className="ce-btn-2__label">Garantir Mesa</span>
                  </button>
                </div>
              </div>

              <ol className="ce-pr-steps">
                {PROCESS_STEPS.map((step) => (
                  <li key={step.num} className="ce-pr-step">
                    <span className="ce-pr-num ce-text-3">{step.num}</span>
                    <figure className="ce-pr-photo ce-sticker">
                      {!failedImages[`step-${step.num}`] ? (
                        <img
                          src={step.image}
                          alt={step.alt}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(`step-${step.num}`)}
                          style={{ backgroundColor: step.bg }}
                        />
                      ) : (
                        <div className="ce-sticker-inner flex items-center justify-center bg-[#1c1a17] text-[#eed4a3]">
                          <Flame size={28} aria-hidden="true" />
                        </div>
                      )}
                    </figure>
                    <h2 className="ce-text-6">{step.title}</h2>
                    <p className="ce-text">{step.desc}</p>
                  </li>
                ))}
              </ol>

              <svg className="ce-pr-line" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 50C80 0 160 100 250 50S420 0 500 50 670 100 750 50 920 0 1000 50" />
              </svg>
            </div>
          </div>
        </section>

        {/* 2. OS FAVORITOS DA BRASA (Collage Wall) */}
        <section id="crew" className="ce-crew" aria-label="Os Favoritos da Brasa">
          <div className="ce-cw-head">
            <h2 className="ce-cw-title ce-text-2">
              Os favoritos
              <br />
              da brasa
              <svg viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true" data-ce-motion="scrawl">
                <path d="M3 9c40-6 70 3 110-1s60-5 84 0" />
              </svg>
            </h2>
            <p className="ce-text-7">
              Os clássicos mais pedidos pelos nossos clientes — das entradas artesanais aos cortes nobres preparados no ponto exato.
            </p>
            <button type="button" className="ce-btn" onClick={() => onOpenReserve()}>
              <span className="ce-btn__label">Reservar Mesa</span>
              <svg className="ce-btn__icon" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 10h13M11 5l5 5-5 5" />
              </svg>
            </button>
          </div>

          <ul className="ce-cw-wall">
            {FAVORITES_WALL.map((item) => (
              <li
                key={item.id}
                className="ce-cw-item"
                style={item.vars as React.CSSProperties}
              >
                <button
                  type="button"
                  onClick={() => onOpenReserve(item.reserveNote)}
                  aria-label={`Reservar mesa com destaque ${item.title} (${item.caption})`}
                  className="block w-full text-left cursor-pointer border-0 bg-transparent p-0"
                >
                  <figure className="ce-sticker">
                    {!failedImages[`wall-${item.id}`] ? (
                      item.isCutout ? (
                        <div
                          className="ce-sticker-inner flex items-center justify-center p-4"
                          style={{
                            background:
                              'radial-gradient(circle, rgba(212,163,89,0.16) 0%, #14161c 74%)',
                          }}
                        >
                          <img
                            src={item.image}
                            alt={item.alt}
                            referrerPolicy="no-referrer"
                            onError={() => markImageFailed(`wall-${item.id}`)}
                            className="max-h-full max-w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.85)]"
                          />
                        </div>
                      ) : (
                        <img
                          src={item.image}
                          alt={item.alt}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(`wall-${item.id}`)}
                          style={{ backgroundColor: '#1b1814' }}
                        />
                      )
                    ) : (
                      <div className="ce-sticker-inner bg-[#1c1a17] flex items-center justify-center text-[#eed4a3]">
                        <Flame size={28} aria-hidden="true" />
                      </div>
                    )}
                  </figure>
                  <p className="ce-tape">
                    <span className="ce-text-6">{item.title}</span>
                    <span className="ce-text-5 tabular-nums">{item.caption}</span>
                  </p>
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* 3. PONTOS DA CARNE (Sticky 5-Stop Zoom Tour) */}
        <section id="heavy" className="ce-heavy" aria-label="Pontos da Carne">
          <div className="ce-hv-head">
            <h2 className="ce-text-2">
              Pontos
              <br />
              da carne
            </h2>
            <p className="ce-text-7">
              Escolha o ponto ideal para o seu corte na brasa viva. Do mal passado bem vermelho ao bem passado suculento, servimos exatamente como você prefere.
            </p>
          </div>

          <div className="ce-hv-stage">
            <ol className="ce-hv-list">
              {ANATOMY_DETAILS.map((detail, idx) => {
                const isActive = activeAnatomyIdx === idx;
                return (
                  <li key={detail.num}>
                    <button
                      type="button"
                      className="ce-hv-item"
                      data-x={detail.x}
                      data-y={detail.y}
                      data-active={isActive ? 'true' : undefined}
                      aria-pressed={isActive}
                      onClick={() => handleSelectAnatomy(idx)}
                    >
                      <span className="ce-hv-num ce-text-3">{detail.num}</span>
                      <span className="ce-text-6">{detail.title}</span>
                      <span className="ce-text">{detail.desc}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div ref={heavyFrameRef} className="ce-hv-frame">
              <div
                ref={heavyZoomRef}
                className="ce-hv-zoom"
                style={reducedMotionZoomTransform ? { transform: reducedMotionZoomTransform } : undefined}
              >
                {!failedImages['heavy-hero'] ? (
                  <img
                    src={DONENESS_PHOTO_URL}
                    alt="Comparativo visual dos cinco pontos da carne: do mal passado ao bem passado"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed('heavy-hero')}
                    className="drop-shadow-[0_24px_32px_rgba(0,0,0,0.82)]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#1c1a17] text-[#eed4a3]">
                    <Flame size={40} aria-hidden="true" />
                  </div>
                )}

                <svg className="ce-hv-marks" viewBox="0 0 600 400" aria-hidden="true">
                  {ANATOMY_DETAILS.map((detail) => (
                    <ellipse
                      key={detail.num}
                      cx={detail.cx}
                      cy={detail.cy}
                      rx={detail.rx}
                      ry={detail.ry}
                      transform={`rotate(${detail.rotate} ${detail.cx} ${detail.cy})`}
                    />
                  ))}
                </svg>

                {ANATOMY_DETAILS.map((detail) => (
                  <span
                    key={detail.num}
                    className="ce-hv-pin ce-text-3"
                    style={{ left: detail.pinLeft, top: detail.pinTop }}
                    aria-hidden="true"
                  >
                    {detail.num}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. COMBO BRASEIRO & EXECUTIVO (Orange Splash + Torn Stickers + Kids Note) */}
        <section id="fund" className="ce-fund" aria-label="Combo Braseiro e Almoço Executivo">
          <div className="ce-fd-splash">
            <svg className="ce-fd-bg" viewBox="0 0 640 420" preserveAspectRatio="none" aria-hidden="true">
              <path d="M596.5 187.2C596.8 220.5 584.3 267.2 566.7 301.1C549.2 335.1 542 339.5 508.7 357.2C475.4 374.8 442.4 385.4 400.2 389.3C358 393.3 337.3 380.5 297.6 376.9C257.9 373.4 229.8 378.2 201.6 371.5C173.3 364.7 182.3 359.1 156.4 343.3C130.5 327.6 90.3 319.4 72 292.6C53.7 265.8 65.8 241.7 65 209.3C64.2 176.9 58 152.6 68.1 130.6C78.2 108.6 87.8 112 115.5 99.3C143.2 86.6 163 80.7 206.6 67.3C250.1 53.8 285.2 36.8 333.1 32C381 27.2 413.6 36.4 445.9 43.3C478.3 50.2 471 48.2 494.8 66.5C518.6 84.8 544.7 110.8 565 134.9C585.3 159.1 596.1 154 596.5 187.2Z" />
            </svg>
            <h2 className="ce-text-2">
              Combo
              <br />
              Braseiro
            </h2>
            <svg className="ce-fd-under" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true" data-ce-motion="scrawl">
              <path d="M3 8c30-6 60 4 96 0s64-6 98 1" />
            </svg>
            <p className="ce-text-7">
              Nos cortes de 300g ou 600g, adicione <strong>+ R$ 60</strong> e escolha 3 acompanhamentos. De segunda a sexta, Almoço Executivo a partir de <strong>R$ 39</strong>.
            </p>
            <button
              type="button"
              className="ce-link"
              onClick={() => {
                setActiveFilter('cortes');
                scrollToSection('cardapio-lista');
              }}
            >
              <span className="ce-link__label">Ver cortes e combos</span>
              <ScrawlUnderline />
            </button>
          </div>

          <div className="ce-fd-photos">
            <figure className="ce-fd-photo ce-sticker" data-ce-motion="slap" data-turn="-12">
              <div
                className="ce-sticker-inner flex items-center justify-center p-4"
                style={{
                  background: 'radial-gradient(circle, rgba(212,163,89,0.16) 0%, #14161c 75%)',
                }}
              >
                {!failedImages['fund-picanha'] ? (
                  <img
                    src="/assets/aistudio/3_1df3acbd.png"
                    alt="Picanha fatiada na brasa"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed('fund-picanha')}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.85)]"
                  />
                ) : (
                  <Flame size={28} className="text-[#eed4a3]" aria-hidden="true" />
                )}
              </div>
            </figure>

            <figure className="ce-fd-photo ce-sticker" data-ce-motion="slap" data-turn="10">
              <div
                className="ce-sticker-inner flex items-center justify-center p-4"
                style={{
                  background: 'radial-gradient(circle, rgba(212,163,89,0.16) 0%, #14161c 75%)',
                }}
              >
                {!failedImages['fund-linguica'] ? (
                  <img
                    src="/assets/aistudio/4_f328c16d.png"
                    alt="Linguiça artesanal na brasa com molho à campanha"
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed('fund-linguica')}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.85)]"
                  />
                ) : (
                  <Flame size={28} className="text-[#eed4a3]" aria-hidden="true" />
                )}
              </div>
            </figure>

            <div className="ce-fd-note" data-ce-motion="peel" data-turn="8">
              <p className="ce-text-6">Espaço Kids</p>
              <p className="ce-text">
                Pula-pula e pratos especiais até 10 anos a partir de R$ 29.
              </p>
            </div>
          </div>
        </section>

        {/* 5. CATEGORIAS & CARDÁPIO COMPLETO */}
        <section id="cardapio-lista" className="ce-drops" aria-label="Categorias e Cardápio Completo">
          <div className="col-span-full mb-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#d4a359]/25">
              <div>
                <p className="ce-meta">Explore por Seção</p>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#fbf1dc] mt-1">
                  7 Categorias Oficiais do Cardápio
                </h2>
              </div>
              <span className="ce-text-5 text-[#a6aab5]">
                Selecione uma seção para abrir o cardápio dedicado
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mt-5">
              {CARDAPIO_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`group text-left rounded-[16px] p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    cat.isInteractiveExperience
                      ? 'bg-gradient-to-br from-[#1d1714] via-[#14161c] to-[#121319] border-[#d4a359]/55 hover:border-[#eed4a3] shadow-[0_12px_28px_rgba(212,163,89,0.14)]'
                      : 'bg-[#14161c]/88 border-[#d4a359]/24 hover:border-[#eed4a3]/65'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="ce-text-3 text-base text-[#dfb774] tabular-nums">
                        {cat.index}
                      </span>
                      <span className="text-[11px] font-medium text-[#a6aab5]">
                        {cat.itemCountLabel}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-[#fbf1dc] mt-1 group-hover:text-[#eed4a3] transition-colors">
                      {cat.label}
                    </h3>
                    <p className="text-xs text-[#a6aab5] mt-1.5 leading-relaxed line-clamp-2">
                      {cat.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#d4a359]/15 text-xs">
                    <span className="text-[#eed4a3] font-medium tabular-nums">
                      {cat.priceHighlight}
                    </span>
                    <span className="font-semibold text-[#fbf1dc] group-hover:translate-x-0.5 transition-transform">
                      Abrir →
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="ce-ds-head">
            <h2 className="ce-text-2">
              Cardápio
              <br />
              completo
            </h2>
            <p className="ce-text-7">
              Pesquise por prato, corte ou bebida, ou filtre pelas seções do salão com os preços atualizados.
            </p>

            <div className="ce-field w-full">
              <label htmlFor="busca-pagina-cardapio" className="sr-only">
                Buscar pratos, cortes ou bebidas
              </label>
              <Search size={16} aria-hidden="true" className="shrink-0 text-[#dfb774]" />
              <input
                id="busca-pagina-cardapio"
                type="search"
                className="ce-field__input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar prato, corte ou bebida..."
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

            <div
              role="tablist"
              aria-label="Filtrar seções do cardápio"
              className="flex flex-wrap gap-2"
            >
              {CARDAPIO_FILTERS.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      if (tab.id === 'bebidas') {
                        onSelectCategory('bebidas');
                        return;
                      }
                      setActiveFilter(tab.id);
                    }}
                    className="ce-filter-tab"
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <svg className="ce-ds-arrow" viewBox="0 0 120 50" aria-hidden="true" data-ce-motion="scrawl">
              <path d="M4 10c30 4 70 12 100 30M88 42l18 0-6-16" />
            </svg>
          </div>

          <div className="ce-ds-board" ref={dsBoardRef}>
            {filtered.totalMatches === 0 ? (
              <div className="py-12 px-6 rounded-[18px] border border-[#d4a359]/30 bg-[#14161c]/85 backdrop-blur-md">
                <p className="ce-text-3 text-2xl mb-2">Nenhum item encontrado</p>
                <p className="ce-text text-[#a6aab5] mb-5">
                  Não encontramos pratos ou bebidas para &ldquo;{search.trim()}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setActiveFilter('todas');
                  }}
                  className="ce-btn"
                >
                  Mostrar todo o cardápio
                </button>
              </div>
            ) : (
              <>
                <span ref={dsMarkRef} className="ce-ds-mark" aria-hidden="true" />
                <div className="space-y-10 relative z-10">
                  {chapters.map((chapter) => (
                    <div key={chapter.id} id={chapter.id}>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3">
                        <div className="flex items-baseline gap-3">
                          <span className="ce-text-3 text-lg text-[#dfb774] tabular-nums">
                            {chapter.index}
                          </span>
                          <h3 className="ce-text-3 text-2xl sm:text-[28px] text-[#fbf1dc]">
                            {chapter.title}
                          </h3>
                        </div>
                        <span className="ce-text-5 text-[#a6aab5]">{chapter.subtitle}</span>
                      </div>

                      <ol className="ce-ds-list">
                        {chapter.rows.map((row) => (
                          <li
                            key={row.key}
                            className="ce-ds-row"
                            data-highlight={row.highlight ? 'true' : undefined}
                          >
                            <span className="ce-ds-price ce-text-3 tabular-nums">
                              {row.price}
                            </span>

                            <div className="ce-ds-main min-w-0">
                              <span className="ce-text-6 block">{row.name}</span>
                              {row.description && (
                                <p className="ce-text-5 text-[#a6aab5] mt-0.5 leading-snug">
                                  {row.description}
                                </p>
                              )}
                            </div>

                            <span className="ce-ds-section-label ce-meta whitespace-nowrap">
                              {row.group}
                            </span>

                            <div className="ce-ds-action">
                              <button
                                type="button"
                                className="ce-link"
                                onClick={() => onOpenReserve(row.reserveNote)}
                              >
                                <span className="ce-link__label">Reservar</span>
                                <ScrawlUnderline />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ol>

                      {chapter.id === 'sec-cortes' && (
                        <div className="mt-5 pt-4">
                          <p className="ce-meta mb-3">Pontos da Carne Preparados na Brasa</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                            {DONENESS_GUIDE.map((step) => (
                              <div
                                key={step.title}
                                className="rounded-[12px] bg-[#14161c]/88 p-2.5 border border-[#d4a359]/25 backdrop-blur-sm"
                              >
                                <div className={`h-1.5 rounded-full mb-2 bg-gradient-to-r ${step.gradient}`} />
                                <p className="text-xs font-semibold text-[#fbf1dc] leading-tight">
                                  {step.title}
                                </p>
                                <p className="text-[11px] text-[#a6aab5] mt-1 leading-snug">
                                  {step.desc}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>

        {/* 6. DÚVIDAS DA CASA (Cobalt Splash + 5 Native Details Cards) */}
        <section id="faq" className="ce-faq" aria-label="Dúvidas da Casa">
          <div className="ce-fq-splash" data-ce-motion="slap" data-turn="-8">
            <svg className="ce-fq-bg" viewBox="0 0 420 420" preserveAspectRatio="none" aria-hidden="true">
              <path d="M376.1 189.1C374.8 212.9 360 241.4 349 273.7C338 306 342.2 335.1 321.2 350.5C300.1 366 270.7 337.5 243.7 350.9C216.7 364.3 213.5 424.5 186.3 417.5C159 410.5 129.6 346.4 107.3 315.9C84.9 285.3 86.4 287.2 74.5 264.7C62.6 242.3 51 232.1 47.9 203.6C44.7 175.1 42.3 145.6 58.7 122.3C75.2 99.1 103.6 101 130.3 87.5C157 74 170.4 66.2 192.3 54.8C214.1 43.4 215.7 29.1 239.7 30.7C263.6 32.2 289 37.8 312.1 62.7C335.2 87.5 342.5 129.8 355.3 155.1C368.1 180.4 377.4 165.4 376.1 189.1Z" />
            </svg>
            <h2 className="ce-text-2">
              Dúvidas
              <br />
              da casa
            </h2>
            <svg className="ce-fq-arrow" viewBox="0 0 90 40" aria-hidden="true" data-ce-motion="scrawl">
              <path d="M4 30c24-14 46-18 76-14M66 4l14 12-14 12" />
            </svg>
            <a
              className="ce-link"
              href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="ce-link__label">WhatsApp {RESTAURANT_INFO.whatsappDisplay}</span>
              <ScrawlUnderline />
            </a>
          </div>

          <div className="ce-fq-list">
            {FAQ_ITEMS.map((item) => (
              <details key={item.q}>
                <summary>
                  <span className="ce-text-6">{item.q}</span>
                  <span className="ce-btn-3" aria-hidden="true">
                    <svg viewBox="0 0 20 20">
                      <path d="M10 4v12M4 10h12" />
                    </svg>
                  </span>
                </summary>
                <p className="ce-text">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 7. VISITE-NOS (Giant Shrinking Title + Taped Info Strips + Salão Photo) */}
        <section id="contact" className="ce-contact" aria-label="Visite o Braseiro São Pedro">
          <h2 className="ce-ct-say ce-text-2" style={{ '--len': 10 } as React.CSSProperties}>
            Visite-nos
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z" />
            </svg>
          </h2>

          <ul className="ce-ct-tapes">
            <li className="ce-tape">
              <span className="ce-text-5">Endereço</span>
              <span className="ce-text-6">
                {RESTAURANT_INFO.address} — {RESTAURANT_INFO.cityStateZip}
              </span>
            </li>
            <li className="ce-tape">
              <span className="ce-text-5">Funcionamento</span>
              <span className="ce-text-6">{RESTAURANT_INFO.hours}</span>
            </li>
            <li className="ce-tape">
              <span className="ce-text-5">Telefone</span>
              <a className="ce-text-6 hover:underline" href={RESTAURANT_INFO.phoneHref}>
                {RESTAURANT_INFO.phoneDisplay}
              </a>
            </li>
            <li className="ce-tape">
              <span className="ce-text-5">WhatsApp</span>
              <a
                className="ce-text-6 hover:underline"
                href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {RESTAURANT_INFO.whatsappDisplay}
              </a>
            </li>
            <li className="ce-tape">
              <span className="ce-text-5">Instagram &amp; E-mail</span>
              <span className="ce-text-6">
                {RESTAURANT_INFO.instagramHandle} · {RESTAURANT_INFO.email}
              </span>
            </li>
          </ul>

          <figure className="ce-ct-photo ce-sticker">
            {!failedImages['contact-salao'] ? (
              <img
                src={GENERATED_ASSETS.galleryDiningSalao}
                alt="Salão principal do Braseiro São Pedro em Petrópolis"
                referrerPolicy="no-referrer"
                onError={() => markImageFailed('contact-salao')}
                style={{ backgroundColor: '#26201a' }}
              />
            ) : (
              <div className="ce-sticker-inner bg-[#1c1a17] flex items-center justify-center text-[#eed4a3]">
                <Flame size={36} aria-hidden="true" />
              </div>
            )}
          </figure>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="ce-footer">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="inline-flex items-center"
        >
          <img
            src="/assets/aistudio/teste__1080_x_1920_px___500_x_500_px___247_x_95_px___1__89f3571a.png"
            alt="Braseiro São Pedro"
            width={180}
            height={69}
            className="w-[154px] h-auto object-contain"
          />
        </a>

        <p className="ce-text-5 text-[#a6aab5]">
          {RESTAURANT_INFO.name} · {RESTAURANT_INFO.tagline}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigateHome();
            }}
            className="ce-btn-2"
          >
            <span className="ce-btn-2__icon" aria-hidden="true">
              <svg viewBox="0 0 20 20">
                <path d="M12 4l-6 6 6 6" />
              </svg>
            </span>
            <span className="ce-btn-2__label">Voltar ao início</span>
          </a>

          <a
            href={RESTAURANT_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ce-link mx-2"
          >
            <span className="ce-link__label">Google Maps</span>
            <ScrawlUnderline />
          </a>

          <button type="button" onClick={() => onOpenReserve()} className="ce-btn">
            <span className="ce-btn__label">Garantir Mesa</span>
            <svg className="ce-btn__icon" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M3 10h13M11 5l5 5-5 5" />
            </svg>
          </button>
        </div>
      </footer>
    </div>
  );
};
