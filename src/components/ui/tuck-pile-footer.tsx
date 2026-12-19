'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as RPointerEvent,
} from 'react';
import { GENERATED_ASSETS, RESTAURANT_INFO } from '../../data/menuData';

export interface TuckLink {
  label: string;
  href?: string;
  external?: boolean;
  current?: boolean;
  badge?: string;
  onClick?: () => void;
}

export interface TuckColumn {
  title: string;
  links: TuckLink[];
}

export interface TuckPhoto {
  src: string;
  alt: string;
  position?: string;
}

export interface TuckPileFooterProps {
  id?: string;
  headline?: [string, string];
  intro?: string;
  photos?: TuckPhoto[];
  note?: string[];
  stickerHref?: string;
  stickerLabel?: string;
  columns?: TuckColumn[];
  tagline?: [string, string, string];
  copyright?: string;
  height?: string;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_PHOTOS: TuckPhoto[] = [
  {
    src: GENERATED_ASSETS.heroSteak,
    alt: 'Corte nobre selado na brasa com flor de sal e alecrim',
    position: '50% 50%',
  },
  {
    src: GENERATED_ASSETS.featuredBabyBeef,
    alt: 'Baby Beef com creme de gorgonzola e batata portuguesa',
    position: '50% 42%',
  },
  {
    src: GENERATED_ASSETS.galleryDiningSalao,
    alt: 'Salão principal do Braseiro São Pedro em Petrópolis',
    position: '50% 50%',
  },
  {
    src: GENERATED_ASSETS.specialChefPicanha,
    alt: 'Picanha da Brasa na pedra vulcânica com Arroz São Pedro',
    position: '50% 45%',
  },
];

const DEFAULT_COLUMNS: TuckColumn[] = [
  {
    title: 'Braseiro',
    links: [
      { label: 'Início', href: '/' },
      { label: 'Degustação', href: '/#degustacao' },
      { label: 'Cardápio', href: '/cardapio', badge: '7' },
      { label: 'Ambiente', href: '/#galeria' },
      { label: 'Localização', href: '/#reservas' },
    ],
  },
  {
    title: 'Cardápio',
    links: [
      { label: 'Para Começar', href: '/cardapio?categoria=entradas' },
      { label: 'Cortes da Brasa', href: '/cardapio?categoria=cortes' },
      { label: 'Acompanhamentos', href: '/cardapio?categoria=acompanhamentos' },
      { label: 'Executivo & Kids', href: '/cardapio?categoria=executivo' },
      { label: 'Bebidas & Drinks', href: '/cardapio?categoria=bebidas' },
      { label: 'Carta de Vinhos', href: '/cardapio?categoria=vinhos' },
    ],
  },
  {
    title: 'Contato',
    links: [
      { label: RESTAURANT_INFO.address, href: RESTAURANT_INFO.mapsUrl, external: true },
      { label: RESTAURANT_INFO.hours, href: RESTAURANT_INFO.mapsUrl, external: true },
      { label: RESTAURANT_INFO.phoneDisplay, href: RESTAURANT_INFO.phoneHref },
      {
        label: `WhatsApp ${RESTAURANT_INFO.whatsappDisplay}`,
        href: `https://wa.me/${RESTAURANT_INFO.whatsappNumber}`,
        external: true,
      },
      {
        label: RESTAURANT_INFO.instagramHandle,
        href: RESTAURANT_INFO.instagramUrl,
        external: true,
      },
      { label: RESTAURANT_INFO.email, href: `mailto:${RESTAURANT_INFO.email}` },
    ],
  },
];

export type CardKind = 'photo' | 'note' | 'sketch';

export interface PileCard {
  id: string;
  kind: CardKind;
  photo?: number;
  cx: number;
  ncx: number;
  rest: number;
  nrest: number;
  lift: number;
  nlift: number;
  rr: number;
  lr: number;
  dx: number;
  z: number;
}

export const PILE: PileCard[] = [
  { id: 'steak', kind: 'photo', photo: 0, cx: 0.137, ncx: 0.17, rest: 0.75, nrest: 0.62, lift: 1.56, nlift: 1.45, rr: 3, lr: -3, dx: 0, z: 1 },
  { id: 'baby', kind: 'photo', photo: 1, cx: 0.268, ncx: 0.31, rest: 0.42, nrest: 0.38, lift: 1.5, nlift: 1.4, rr: -14, lr: -5, dx: 0, z: 2 },
  { id: 'note', kind: 'note', cx: 0.44, ncx: 0.46, rest: 0.82, nrest: 0.98, lift: 1.52, nlift: 1.55, rr: 3, lr: 4, dx: 0, z: 3 },
  { id: 'sketch', kind: 'sketch', cx: 0.565, ncx: 0.6, rest: 0.54, nrest: 0.46, lift: 1.72, nlift: 1.5, rr: -3, lr: 5, dx: 0.02, z: 5 },
  { id: 'salao', kind: 'photo', photo: 2, cx: 0.703, ncx: 0.73, rest: 1.02, nrest: 0.86, lift: 2.0, nlift: 1.62, rr: -4, lr: 5, dx: 0.17, z: 4 },
  { id: 'picanha', kind: 'photo', photo: 3, cx: 0.872, ncx: 0.8, rest: 0.72, nrest: 0.6, lift: 1.55, nlift: 1.45, rr: 9, lr: 13, dx: -0.05, z: 6 },
];

export function leanFor(offset: number, cw: number) {
  const o = Math.max(-1, Math.min(1, offset));
  return { tilt: o * 2.4, shift: o * cw * 0.035 };
}

export function nextPin(pinned: number | null, clicked: number): number | null {
  return pinned === clicked ? null : clicked;
}

const CSS =
  '.tpf-root{position:relative;box-sizing:border-box;width:100%;display:flex;flex-direction:column;overflow:hidden;container-type:inline-size;scroll-margin-top:96px;' +
  "font-family:'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,sans-serif;-webkit-font-smoothing:antialiased;--cw:clamp(118px,17.9cqw,248px)}" +
  '.tpf-root *,.tpf-root *::before,.tpf-root *::after{box-sizing:border-box}' +
  '.tpf-top{position:relative;flex:1 0 auto;display:flex;flex-direction:column;min-height:calc(var(--cw) * 2.13)}' +
  '.tpf-copy{position:relative;z-index:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,40%);gap:32px;padding:48px 36px 0}' +
  ".tpf-h{margin:0;font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;font-size:clamp(30px,3.6cqw,52px);line-height:1.06;letter-spacing:-0.01em;color:#fbf1dc}" +
  '.tpf-h span{display:block}' +
  '.tpf-h span:last-child{color:#eed4a3}' +
  '.tpf-p{margin:0;max-width:460px;font-size:clamp(14px,1.25cqw,16.5px);line-height:1.58;color:#9ca0ab;font-weight:300}' +
  '.tpf-stage{position:relative;flex:1 0 auto;min-height:calc(var(--cw) * 1.18);clip-path:inset(-200vh -200vw 0 -200vw);z-index:1}' +
  '.tpf-card{--cx:var(--wcx);--rest:var(--wrest);--lift:var(--wlift);position:absolute;left:calc(var(--cx) * 100% - var(--cw) / 2);' +
  'bottom:calc((var(--rest) - 1.6) * var(--cw));width:var(--cw);height:calc(var(--cw) * 1.6);margin:0;padding:0;border:0;background:none;' +
  'cursor:pointer;z-index:var(--z);transform:translate(0,0) rotate(calc(var(--rr) * 1deg));' +
  'transition:transform .62s cubic-bezier(.22,.8,.24,1),opacity .5s ease;-webkit-tap-highlight-color:transparent;outline:none}' +
  '.tpf-root:not(.is-in) .tpf-card{transform:translate(0,calc((var(--rest) + .12) * var(--cw))) rotate(calc(var(--rr) * 1deg))}' +
  '.tpf-root.is-intro .tpf-card{transition-duration:.78s;transition-delay:calc(var(--i) * 95ms + 120ms)}' +
  '.tpf-card.is-up{z-index:30;transform:translate(calc(var(--dx) * var(--cw) + var(--shift,0px)),calc((var(--rest) - var(--lift)) * var(--cw))) rotate(calc(var(--lr) * 1deg + var(--tilt,0deg)))}' +
  '.tpf-card.is-settling{z-index:20}' +
  '.tpf-face{position:absolute;inset:0;display:block;padding:calc(var(--cw) * .03);background:#f3ede0;border-radius:3px;' +
  'box-shadow:0 1px 0 rgba(255,255,255,.06),0 14px 30px -10px rgba(0,0,0,.78);transition:box-shadow .6s ease}' +
  '.tpf-card.is-up .tpf-face{box-shadow:0 2px 0 rgba(238,212,163,.16),0 28px 52px -12px rgba(0,0,0,.88)}' +
  '.tpf-card:focus-visible .tpf-face{outline:2px solid #eed4a3;outline-offset:4px}' +
  '.tpf-img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;background:#1a1814;user-select:none;-webkit-user-drag:none}' +
  '.tpf-note .tpf-face{background:#181612;padding:0;box-shadow:inset 0 0 0 1px rgba(212,163,89,.28),0 14px 30px -10px rgba(0,0,0,.82)}' +
  '.tpf-holes{position:absolute;left:8%;right:8%;top:calc(var(--cw) * .05);display:flex;justify-content:space-between}' +
  '.tpf-holes i{display:block;width:calc(var(--cw) * .032);height:calc(var(--cw) * .032);border-radius:50%;background:#0a0b0e;box-shadow:inset 0 1px 1px rgba(0,0,0,.9),0 0 0 1px rgba(212,163,89,.22)}' +
  ".tpf-hand{position:absolute;left:8%;right:5%;top:calc(var(--cw) * .2);margin:0;transform:rotate(3deg);transform-origin:0 0;" +
  "font-family:'Gochi Hand','Comic Sans MS',cursive;font-size:calc(var(--cw) * .058);line-height:1.72;color:#eed4a3;text-align:left}" +
  '.tpf-hand span{display:block;white-space:nowrap}' +
  '.tpf-sketch .tpf-face{padding:0;background:#161918;box-shadow:inset 0 0 0 1px rgba(212,163,89,.24),0 14px 30px -10px rgba(0,0,0,.82)}' +
  '.tpf-sketch .tpf-face svg{display:block;width:100%;height:100%;max-width:none;background:#161918}' +
  '.tpf-sticker{position:absolute;z-index:31;left:calc(var(--cx) * 100% - var(--cw) * .42);width:calc(var(--cw) * .62);height:calc(var(--cw) * .62);' +
  'bottom:calc(var(--cw) * -.72);display:block;transform:translate(0,0) rotate(-14deg);transition:transform .55s cubic-bezier(.3,1.35,.5,1);' +
  '--cx:var(--wcx);outline:none;-webkit-tap-highlight-color:transparent}' +
  '.tpf-sticker.is-up{transform:translate(0,calc(var(--cw) * -.84)) rotate(-6deg);transition-delay:.12s}' +
  '.tpf-sticker.is-up:hover{transform:translate(0,calc(var(--cw) * -.92)) rotate(4deg);transition-delay:0s}' +
  '.tpf-sticker svg{display:block;width:100%;height:100%;max-width:none;overflow:visible;filter:drop-shadow(0 8px 14px rgba(0,0,0,.68))}' +
  '.tpf-sticker:focus-visible svg{outline:2px solid #eed4a3;outline-offset:4px;border-radius:8px}' +
  '.tpf-bottom{position:relative;z-index:2;display:grid;grid-template-columns:minmax(220px,38%) repeat(3,minmax(0,1fr));column-gap:24px;' +
  'padding:60px 36px 34px;background:#0f1014;border-top:1px solid rgba(212,163,89,.2)}' +
  '.tpf-brand{grid-column:1;grid-row:1;display:flex;flex-direction:column;justify-content:space-between;gap:36px;min-height:100%}' +
  '.tpf-mark{display:inline-flex;align-items:center;outline:none;border-radius:4px;width:fit-content}' +
  '.tpf-mark:focus-visible{outline:2px solid #eed4a3;outline-offset:4px}' +
  '.tpf-mark img{display:block;height:44px;width:auto;max-width:none;object-fit:contain}' +
  ".tpf-tag{margin:0;font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;font-size:clamp(22px,2.1cqw,28px);line-height:1.14;letter-spacing:-0.01em;color:#fbf1dc}" +
  '.tpf-tag span{display:block}' +
  '.tpf-tag span:last-child{color:#dfb774}' +
  '.tpf-col{min-width:0}' +
  '.tpf-ct{margin:0 0 14px;font-size:10.5px;line-height:14px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#dfb774}' +
  '.tpf-ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}' +
  '.tpf-a{position:relative;display:inline-flex;align-items:center;gap:7px;padding:2px 0;font-size:14px;line-height:19px;color:#e5dfd5;text-decoration:none;' +
  'background:none;border:0;cursor:pointer;text-align:left;font-family:inherit;outline:none;border-radius:2px;transition:color .3s ease}' +
  '.tpf-a>b{font-weight:inherit;position:relative}' +
  ".tpf-a>b::after{content:'';position:absolute;left:0;right:0;bottom:-2px;height:1px;background:#eed4a3;transform:scaleX(0);transform-origin:100% 50%;" +
  'transition:transform .45s cubic-bezier(.22,.8,.24,1)}' +
  '.tpf-a:hover,.tpf-a:focus-visible{color:#eed4a3}' +
  '.tpf-a:hover>b::after,.tpf-a:focus-visible>b::after{transform:scaleX(1);transform-origin:0 50%}' +
  '.tpf-a:focus-visible{outline:2px solid #eed4a3;outline-offset:3px}' +
  '.tpf-a[aria-current]{color:#9ca0ab}.tpf-a[aria-current]>b::after{transform:scaleX(1);opacity:.6}' +
  '.tpf-badge{display:inline-grid;place-items:center;min-width:18px;height:16px;padding:0 5px;border-radius:8px;background:rgba(212,163,89,.18);color:#eed4a3;font-size:10px;line-height:1;font-weight:600;border:1px solid rgba(212,163,89,.35)}' +
  '.tpf-legal{grid-column:1 / -1;margin-top:40px;padding-top:18px;padding-right:168px;border-top:1px solid rgba(255,255,255,.08);display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;font-size:12px;color:#888b96}' +
  '.tpf-copy,.tpf-bottom{transition:opacity .7s ease,transform .7s cubic-bezier(.22,.8,.24,1)}' +
  '.tpf-root:not(.is-in) .tpf-copy,.tpf-root:not(.is-in) .tpf-bottom .tpf-col,.tpf-root:not(.is-in) .tpf-brand{opacity:0;transform:translateY(14px)}' +
  '.tpf-bottom .tpf-col,.tpf-brand{transition:opacity .7s ease,transform .7s cubic-bezier(.22,.8,.24,1);transition-delay:calc(var(--i) * 80ms + 250ms)}' +
  '@container (max-width: 900px){.tpf-copy{grid-template-columns:minmax(0,1fr) minmax(0,46%);padding:36px 24px 0}.tpf-bottom{padding:48px 24px 32px}' +
  '.tpf-ul{gap:5px}.tpf-ct{margin-bottom:10px}.tpf-legal{padding-right:160px}}' +
  '@container (max-width: 759px){.tpf-root{--cw:clamp(100px,29cqw,180px)}' +
  '.tpf-card{--cx:var(--ncx);--rest:var(--nrest);--lift:var(--nlift)}.tpf-sticker{--cx:var(--ncx)}' +
  '.tpf-top{min-height:0}.tpf-copy{grid-template-columns:1fr;gap:14px;padding:48px 20px 18px}.tpf-note{z-index:7}.tpf-p{max-width:none}' +
  ".tpf-stage{min-height:calc(var(--cw) * 1.68)}.tpf-hand{font-size:max(9.5px,calc(var(--cw) * .07));line-height:1.55;left:7%;right:3%;top:calc(var(--cw) * .16)}" +
  '.tpf-bottom{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:20px;row-gap:30px;padding:40px 20px 96px}' +
  '.tpf-brand{grid-column:1 / -1;grid-row:auto;min-height:0;gap:22px;order:9}.tpf-legal{order:10;margin-top:8px;padding-right:0}}' +
  '@media (prefers-reduced-motion: reduce){.tpf-card,.tpf-sticker,.tpf-copy,.tpf-bottom .tpf-col,.tpf-brand,.tpf-a>b::after,.tpf-face{transition:none!important}}';

function Sketch() {
  return (
    <svg viewBox="0 0 200 320" aria-hidden="true">
      <g fill="none" stroke="#eed4a3" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" opacity=".88">
        {/* Grill / Braseiro outline */}
        <path d="M24 98 L176 98" strokeWidth="2.8" />
        <path d="M36 98 L40 124 L160 124 L164 98" />
        <path d="M56 98 L56 124 M84 98 L84 124 M112 98 L112 124 M140 98 L140 124" strokeWidth="1.4" opacity=".6" />
        {/* Flame curls */}
        <path d="M68 88 C62 72 78 66 72 48 C82 58 84 74 78 88" />
        <path d="M100 88 C92 66 112 58 104 34 C116 48 118 70 110 88" stroke="#dfb774" />
        <path d="M132 88 C126 74 140 68 134 52 C144 62 146 76 138 88" />
        {/* Guide arrow down */}
        <path d="M100 144 C98 164 102 178 98 194 M90 184 L98 196 L107 185" opacity=".78" />
      </g>
      <ellipse cx="64" cy="236" rx="46" ry="24" fill="none" stroke="#fbf1dc" strokeWidth="2" transform="rotate(-5 64 236)" opacity=".9" />
      <ellipse cx="148" cy="226" rx="34" ry="20" fill="none" stroke="#c97a3d" strokeWidth="2" transform="rotate(4 148 226)" opacity=".88" />
      <path d="M124 214 L172 238 M172 212 L124 240" stroke="#c97a3d" strokeWidth="2.2" strokeLinecap="round" opacity=".82" />
      <g fontFamily="'Gochi Hand','Comic Sans MS',cursive" fill="#f5efe6">
        <text x="34" y="242" fontSize="16" transform="rotate(-5 64 236)">ao ponto</text>
        <text x="128" y="232" fontSize="14" opacity=".72">frio</text>
        <text x="110" y="166" fontSize="13" opacity=".8">brasa</text>
        <text x="28" y="290" fontSize="18" transform="rotate(-3 28 290)">flor de sal &#8594;</text>
      </g>
    </svg>
  );
}

function Sticker() {
  // Die-cut steakhouse emblem sticker: flame & gold envelope inviting to reserve
  return (
    <svg viewBox="0 0 150 150" aria-hidden="true">
      <g stroke="#f3ede0" strokeWidth="14" strokeLinejoin="round" strokeLinecap="round" fill="#f3ede0">
        <path d="M75 18 C92 44 114 58 114 86 C114 110 96 128 75 128 C54 128 36 110 36 86 C36 62 54 46 66 34 C66 46 72 52 75 18 Z" />
        <rect x="44" y="76" width="62" height="40" rx="6" />
      </g>
      <path
        d="M75 18 C92 44 114 58 114 86 C114 110 96 128 75 128 C54 128 36 110 36 86 C36 62 54 46 66 34 C66 46 72 52 75 18 Z"
        fill="#d4a359"
        stroke="#14110b"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="44" y="76" width="62" height="40" rx="6" fill="#fbf1dc" stroke="#14110b" strokeWidth="3" />
      <path d="M46 80 L75 100 L104 80" fill="none" stroke="#14110b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="75" cy="58" r="4.5" fill="#14110b" />
    </svg>
  );
}

export default function TuckPileFooter({
  id = 'contato',
  headline = ['Puxe uma cadeira.', 'A brasa está sempre acesa.'],
  intro = 'No coração histórico de Petrópolis, cada corte nasce no calor do carvão e chega à mesa no ponto exato. Pão de alho gratinado, Arroz São Pedro com nata, área kids e chopp trincando todos os dias das 11h00 às 01h00.',
  photos = DEFAULT_PHOTOS,
  note = ['Braseiro São Pedro', 'Petrópolis · Est. 2025', 'Levante o bilhete,', 'fale no WhatsApp'],
  stickerHref = `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent('Olá! Gostaria de fazer uma reserva no Braseiro São Pedro.')}`,
  stickerLabel = `Falar no WhatsApp ${RESTAURANT_INFO.whatsappDisplay}`,
  columns = DEFAULT_COLUMNS,
  tagline = ['Fogo alto.', 'Ponto exato.', 'Petrópolis, RJ.'],
  copyright = '© 2025–2026 Braseiro São Pedro. Todos os direitos reservados.',
  height = 'auto',
  className,
  style,
}: TuckPileFooterProps) {
  const root = useRef<HTMLElement | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const [inView, setInView] = useState(false);
  const [arriving, setArriving] = useState(true);
  const [hover, setHover] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [settling, setSettling] = useState<number[]>([]);
  const timers = useRef<Map<number, number>>(new Map());
  const prevUp = useRef<Set<number>>(new Set());

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      setArriving(false);
      return;
    }
    let t = 0;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
          t = window.setTimeout(() => setArriving(false), 1500);
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);

  const isUp = (i: number) => inView && (hover === i || focus === i || pinned === i);

  const upKey = PILE.map((_, i) => (isUp(i) ? 1 : 0)).join('');
  useEffect(() => {
    const now = new Set<number>();
    PILE.forEach((_, i) => {
      if (upKey[i] === '1') now.add(i);
    });
    prevUp.current.forEach((i) => {
      if (now.has(i)) return;
      setSettling((s) => (s.includes(i) ? s : [...s, i]));
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const old = timers.current.get(i);
      if (old) window.clearTimeout(old);
      timers.current.set(
        i,
        window.setTimeout(() => {
          setSettling((s) => s.filter((x) => x !== i));
          timers.current.delete(i);
        }, 60)
      );
    });
    now.forEach((i) => {
      const old = timers.current.get(i);
      if (old) window.clearTimeout(old);
      timers.current.delete(i);
      const el = cards.current[i];
      if (el) {
        el.style.setProperty('--tilt', '0deg');
        el.style.setProperty('--shift', '0px');
      }
    });
    if (now.size) setSettling((s) => s.filter((x) => !now.has(x)));
    prevUp.current = now;
  }, [upKey]);

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((t) => window.clearTimeout(t));
  }, []);

  const onMove = (e: RPointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const i = hover ?? pinned;
    if (i == null) return;
    const el = cards.current[i];
    if (!el) return;
    const r = el.getBoundingClientRect();
    const cw = el.offsetWidth;
    const { tilt, shift } = leanFor((e.clientX - (r.left + r.width / 2)) / cw, cw);
    el.style.setProperty('--tilt', tilt.toFixed(2) + 'deg');
    el.style.setProperty('--shift', shift.toFixed(1) + 'px');
  };

  const enter = (i: number) => (e: RPointerEvent) => {
    if (e.pointerType === 'mouse') setHover(i);
  };
  const leave = (i: number) => (e: RPointerEvent) => {
    if (e.pointerType === 'mouse') setHover((h) => (h === i ? null : h));
  };

  const noteIndex = PILE.findIndex((c) => c.kind === 'note');
  const noteUp = isUp(noteIndex);
  const rootCls = [
    'tpf-root',
    inView ? 'is-in' : '',
    inView && arriving ? 'is-intro' : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <footer
      id={id}
      ref={root}
      className={rootCls}
      style={{
        minHeight: height,
        background: '#0a0b0e',
        color: '#f5efe6',
        borderTop: '1px solid rgba(212, 163, 89, 0.14)',
        ...style,
      }}
      aria-label="Rodapé do Braseiro São Pedro"
    >
      <style>{CSS}</style>

      <div className="tpf-top">
        <div className="tpf-copy">
          <h2 className="tpf-h">
            <span>{headline[0]}</span>
            <span>{headline[1]}</span>
          </h2>
          <p className="tpf-p">{intro}</p>
        </div>

        <div className="tpf-stage" ref={stage} onPointerMove={onMove}>
          {PILE.map((c, i) => {
            const vars = {
              '--wcx': c.cx,
              '--ncx': c.ncx,
              '--wrest': c.rest,
              '--nrest': c.nrest,
              '--wlift': c.lift,
              '--nlift': c.nlift,
              '--rr': c.rr,
              '--lr': c.lr,
              '--dx': c.dx,
              '--z': c.z,
              '--i': i,
            } as CSSProperties;
            const up = isUp(i);
            const cls = [
              'tpf-card',
              'tpf-' + c.kind,
              up ? 'is-up' : '',
              !up && settling.includes(i) ? 'is-settling' : '',
            ]
              .filter(Boolean)
              .join(' ');
            const ph = c.kind === 'photo' ? photos[c.photo ?? 0] : null;
            const label =
              c.kind === 'note'
                ? 'Bilhete: ' + note.join(', ')
                : c.kind === 'sketch'
                ? 'Esboço em giz da brasa e do ponto ideal'
                : ph
                ? ph.alt
                : 'Foto';
            return (
              <button
                key={c.id}
                type="button"
                ref={(el) => {
                  cards.current[i] = el;
                }}
                className={cls}
                style={vars}
                aria-pressed={pinned === i}
                aria-label={label}
                onPointerEnter={enter(i)}
                onPointerLeave={leave(i)}
                onFocus={() => setFocus(i)}
                onBlur={() => setFocus((f) => (f === i ? null : f))}
                onClick={() => setPinned((p) => nextPin(p, i))}
                onTransitionEnd={(e) => {
                  if (
                    e.target === e.currentTarget &&
                    e.propertyName === 'transform' &&
                    !e.currentTarget.classList.contains('is-up')
                  ) {
                    setSettling((s) => (s.includes(i) ? s.filter((x) => x !== i) : s));
                  }
                }}
              >
                <span className="tpf-face">
                  {c.kind === 'photo' && ph ? (
                    <img
                      className="tpf-img"
                      src={ph.src}
                      alt=""
                      width={420}
                      height={672}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      style={{ maxWidth: 'none', objectPosition: ph.position || '50% 50%' }}
                    />
                  ) : null}
                  {c.kind === 'note' ? (
                    <>
                      <span className="tpf-holes" aria-hidden="true">
                        {Array.from({ length: 9 }, (_, k) => (
                          <i key={k} />
                        ))}
                      </span>
                      <span className="tpf-hand" aria-hidden="true">
                        {note.map((l, k) => (
                          <span key={k}>{l}</span>
                        ))}
                      </span>
                    </>
                  ) : null}
                  {c.kind === 'sketch' ? <Sketch /> : null}
                </span>
              </button>
            );
          })}
          <a
            className={'tpf-sticker' + (noteUp ? ' is-up' : '')}
            style={{ '--wcx': PILE[noteIndex].cx, '--ncx': PILE[noteIndex].ncx } as CSSProperties}
            href={stickerHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={stickerLabel}
            tabIndex={noteUp ? 0 : -1}
            onPointerEnter={enter(noteIndex)}
            onPointerLeave={leave(noteIndex)}
            onFocus={() => setFocus(noteIndex)}
            onBlur={() => setFocus((f) => (f === noteIndex ? null : f))}
          >
            <Sticker />
          </a>
        </div>
      </div>

      <div className="tpf-bottom">
        <div className="tpf-brand" style={{ '--i': 0 } as CSSProperties}>
          <a className="tpf-mark" href="#top" aria-label="Braseiro São Pedro, voltar ao início">
            <img
              src="/assets/aistudio/teste__1080_x_1920_px___500_x_500_px___247_x_95_px___1__89f3571a.png"
              alt="Braseiro São Pedro"
              width={114}
              height={44}
            />
          </a>
          <p className="tpf-tag">
            <span>{tagline[0]}</span>
            <span>{tagline[1]}</span>
            <span>{tagline[2]}</span>
          </p>
        </div>
        {columns.map((col, ci) => (
          <nav
            className="tpf-col"
            key={col.title}
            aria-label={col.title}
            style={{ '--i': ci + 1 } as CSSProperties}
          >
            <p className="tpf-ct">{col.title}</p>
            <ul className="tpf-ul">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.onClick ? (
                    <button type="button" className="tpf-a" onClick={l.onClick}>
                      <b>{l.label}</b>
                      {l.badge ? <span className="tpf-badge">{l.badge}</span> : null}
                    </button>
                  ) : (
                    <a
                      className="tpf-a"
                      href={l.href}
                      aria-current={l.current ? 'page' : undefined}
                      target={l.external ? '_blank' : undefined}
                      rel={l.external ? 'noopener noreferrer' : undefined}
                    >
                      <b>{l.label}</b>
                      {l.badge ? <span className="tpf-badge">{l.badge}</span> : null}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="tpf-legal">
          <span>{copyright}</span>
          <span>Est. 2025 · Fogo &amp; Brasa — Petrópolis, RJ</span>
        </div>
      </div>
    </footer>
  );
}
