import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import stackSteakDoneness from '../../assets/images/stack_steak_doneness_1798191112818.jpg';
import stackEspetoBrasa from '../../assets/images/stack_espeto_brasa_1798191113157.jpg';
import heroSteak from '../../assets/images/hero_steak_brasa_1796708414768.webp';
import featuredBabyBeef from '../../assets/images/featured_baby_beef_1796708414286.webp';
import specialChefPicanha from '../../assets/images/special_chef_picanha_1796708414721.webp';
import stackFlatlayBanquete from '../../assets/images/stack_flatlay_banquete_1798191113586.jpg';
import stackPicanhaBoard from '../../assets/images/stack_picanha_board_1798191111558.jpg';
import galleryDiningSalao from '../../assets/images/gallery_dining_salao_1796708415860.webp';
import stackChefCorteRaw from '../../assets/images/stack_chef_corte_raw_1798191113837.jpg';

const FPS = 30;

function bez(x1: number, y1: number, x2: number, y2: number) {
  const A = (a: number, b: number) => 1 - 3 * b + 3 * a;
  const B = (a: number, b: number) => 3 * b - 6 * a;
  const C = (a: number) => 3 * a;
  const cal = (t: number, a: number, b: number) => ((A(a, b) * t + B(a, b)) * t + C(a)) * t;
  const slope = (t: number, a: number, b: number) =>
    3 * A(a, b) * t * t + 2 * B(a, b) * t + C(a);
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const s = slope(t, x1, x2);
      if (Math.abs(s) < 1e-6) break;
      t -= (cal(t, x1, x2) - x) / s;
    }
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 20 && Math.abs(cal(t, x1, x2) - x) > 1e-5; i++) {
      if (cal(t, x1, x2) < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return cal(t, y1, y2);
  };
}

const E = {
  io: bez(0.65, 0, 0.35, 1),
  out: bez(0.22, 1, 0.36, 1),
  in: bez(0.55, 0, 0.9, 0.5),
  lin: (t: number) => t,
  t0: bez(0.2, 0, 0.05, 1),
  t4: bez(0.75, 0, 0.15, 1),
} as const;

type EaseKey = keyof typeof E;
type Side = 'top' | 'bottom' | 'left' | 'right';
type TileId =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'card1'
  | 'card2'
  | 'card3'
  | 'wave'
  | 'portrait';

interface FracRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Segment {
  el: TileId;
  f0: number;
  f1: number;
  e: EaseKey;
  from?: Side | { dx?: number; dy?: number };
  to?: Side | { dx?: number; dy?: number };
}

interface Tie {
  el: TileId;
  to: TileId;
  side: Side;
  grow?: boolean;
  push?: boolean;
}

interface TextCue {
  k: TextKey;
  f0: number;
  f1: number;
}

interface TransitionSpec {
  seg: Segment[];
  tie?: Tie[];
  text: TextCue[];
}

type TextKey = 'card1' | 'stmt' | 'card2' | 'c2bodyFade' | 'num' | 'c3body' | 'para';

const G0 = { x: 60, y: 192, w: 1320, h: 595 };
const R = (x: number, y: number, w: number, h: number): FracRect => ({
  x: (x - G0.x) / G0.w,
  y: (y - G0.y) / G0.h,
  w: w / G0.w,
  h: h / G0.h,
});

const STATES: Array<Partial<Record<TileId, FracRect>>> = [
  {},
  { A: R(60, 192, 386, 595), B: R(467, 192, 477, 595), C: R(966, 192, 414, 595) },
  {
    A: R(60, 192, 386, 343),
    card1: R(60, 558, 386, 229),
    B: R(467, 192, 477, 595),
    D: R(966, 192, 414, 277),
    C: R(966, 488, 414, 299),
  },
  { D: R(60, 192, 1320, 277), C: R(60, 488, 1320, 299) },
  { C: R(60, 192, 1320, 595) },
  { E: R(60, 192, 1320, 595) },
  {
    card2: R(60, 192, 722, 205),
    E: R(60, 418, 722, 369),
    F: R(803, 192, 577, 595),
  },
  { F: R(60, 192, 392, 595), card3: R(473, 192, 494, 595), G: R(988, 192, 392, 595) },
  {
    wave: R(60, 192, 1320, 235),
    F: R(60, 448, 392, 339),
    card3: R(473, 448, 494, 339),
    G: R(988, 448, 392, 339),
  },
  { wave: R(60, 552, 1320, 235), portrait: R(1046, 192, 334, 331) },
  { wave: R(60, 800, 1320, 0), portrait: R(984, 559, 396, 228) },
];

const TRANSITIONS: Array<TransitionSpec | null> = [
  null,
  {
    seg: [
      { el: 'A', f0: 0, f1: 22, e: 't0', from: 'top' },
      { el: 'B', f0: 4, f1: 26, e: 't0', from: 'top' },
      { el: 'C', f0: 6, f1: 28, e: 't0', from: 'top' },
    ],
    text: [],
  },
  {
    seg: [
      { el: 'A', f0: 0, f1: 32, e: 'io' },
      { el: 'C', f0: 0, f1: 32, e: 'io' },
      { el: 'D', f0: 0, f1: 32, e: 'io', from: 'top' },
      { el: 'card1', f0: 0, f1: 32, e: 'io', from: 'bottom' },
    ],
    tie: [
      { el: 'D', to: 'C', side: 'top' },
      { el: 'card1', to: 'A', side: 'bottom' },
    ],
    text: [{ k: 'card1', f0: 14, f1: 32 }],
  },
  {
    seg: [
      { el: 'A', f0: 0, f1: 17, e: 'in', to: 'left' },
      { el: 'card1', f0: 0, f1: 17, e: 'in', to: 'left' },
      { el: 'B', f0: 0, f1: 29, e: 'io', to: 'left' },
      { el: 'D', f0: 0, f1: 41, e: 'io' },
      { el: 'C', f0: 0, f1: 41, e: 'io' },
    ],
    tie: [
      { el: 'A', to: 'B', side: 'left' },
      { el: 'card1', to: 'B', side: 'left' },
      { el: 'D', to: 'B', side: 'right', grow: true },
      { el: 'C', to: 'B', side: 'right', grow: true },
    ],
    text: [],
  },
  {
    seg: [
      { el: 'D', f0: 0, f1: 20, e: 'io', to: 'top' },
      { el: 'C', f0: 0, f1: 31, e: 'io' },
    ],
    text: [{ k: 'stmt', f0: 4, f1: 26 }],
  },
  {
    seg: [
      { el: 'E', f0: 0, f1: 39, e: 't4', from: { dx: 1434 } },
      { el: 'C', f0: 0, f1: 39, e: 't4', to: { dx: -1434 } },
    ],
    text: [],
  },
  {
    seg: [
      { el: 'E', f0: 0, f1: 34, e: 'io' },
      { el: 'card2', f0: 0, f1: 34, e: 'io', from: 'top' },
      { el: 'F', f0: 0, f1: 34, e: 'io', from: 'right' },
    ],
    tie: [{ el: 'card2', to: 'E', side: 'top' }],
    text: [
      { k: 'card2', f0: 13, f1: 31 },
      { k: 'c2bodyFade', f0: 31, f1: 34 },
    ],
  },
  {
    seg: [
      { el: 'card2', f0: 0, f1: 37, e: 'io', to: { dx: -1050 } },
      { el: 'E', f0: 0, f1: 37, e: 'io', to: { dx: -1050 } },
      { el: 'F', f0: 0, f1: 37, e: 'io' },
      { el: 'card3', f0: 0, f1: 37, e: 'io', from: { dx: 1100 } },
      { el: 'G', f0: 0, f1: 37, e: 'io', from: { dx: 1100 } },
    ],
    text: [
      { k: 'num', f0: 13, f1: 21 },
      { k: 'c3body', f0: 17, f1: 29 },
    ],
  },
  {
    seg: [
      { el: 'wave', f0: 0, f1: 34, e: 'io', from: 'top' },
      { el: 'F', f0: 0, f1: 34, e: 'io' },
      { el: 'card3', f0: 0, f1: 34, e: 'io' },
      { el: 'G', f0: 0, f1: 34, e: 'io' },
    ],
    tie: [{ el: 'wave', to: 'F', side: 'top' }],
    text: [],
  },
  {
    seg: [
      { el: 'F', f0: 0, f1: 18, e: 'in', to: 'bottom' },
      { el: 'card3', f0: 0, f1: 18, e: 'in', to: 'bottom' },
      { el: 'G', f0: 0, f1: 18, e: 'in', to: 'bottom' },
      { el: 'wave', f0: 0, f1: 39, e: 'io' },
      { el: 'portrait', f0: 10, f1: 39, e: 'out', from: 'top' },
    ],
    tie: [
      { el: 'portrait', to: 'wave', side: 'top' },
      { el: 'F', to: 'wave', side: 'bottom', push: true },
      { el: 'card3', to: 'wave', side: 'bottom', push: true },
      { el: 'G', to: 'wave', side: 'bottom', push: true },
    ],
    text: [{ k: 'para', f0: 25, f1: 55 }],
  },
  {
    seg: [
      { el: 'portrait', f0: 0, f1: 18, e: 'io' },
      { el: 'wave', f0: 0, f1: 18, e: 'io' },
    ],
    text: [],
  },
];

const TEXT_CONTENT: Record<Exclude<TextKey, 'c2bodyFade'>, string> = {
  card1: 'A brasa\né a nossa\nassinatura',
  stmt: 'Cada corte leva o nosso fogo',
  card2: 'Ponto exato\nna grelha',
  num: '+12k',
  c3body: 'Cortes servidos na brasa viva no coração de Petrópolis',
  para: 'No Braseiro São Pedro, cada corte nasce no calor do carvão e chega à mesa no ponto certo. Fogo alto, ingredientes frescos e hospitalidade da serra.',
};

const TEXT_STATE: Record<TextKey, number> = {
  card1: 2,
  stmt: 4,
  card2: 6,
  c2bodyFade: 6,
  num: 7,
  c3body: 7,
  para: 9,
};

const ALL_TILES: TileId[] = [
  'A',
  'B',
  'D',
  'card1',
  'C',
  'E',
  'card2',
  'F',
  'card3',
  'G',
  'wave',
  'portrait',
];

const SCENE_LABELS = [
  'Cortes na brasa',
  'Assinatura do fogo',
  'Detalhes e preparo',
  'Nosso fogo',
  'Picanha na pedra',
  'Ponto exato',
  'Mesa em Petrópolis',
  'Ambiente da casa',
  'A escolha do chef',
  'Experiência completa',
];

const TR_SIDE: Record<Side, Side> = {
  top: 'left',
  left: 'top',
  bottom: 'right',
  right: 'bottom',
};

const transitionFrames = (k: number): number => {
  const t = TRANSITIONS[k];
  if (!t) return 1;
  return Math.max(...t.seg.map((s) => s.f1), ...t.text.map((x) => x.f1), 1);
};

interface LayoutMetrics {
  cw: number;
  ch: number;
  gx: number;
  gy: number;
  gw: number;
  gh: number;
  sx: number;
  sy: number;
  phone: boolean;
}

export interface BentoMorphStudioProps {
  onOpenCardapio?: () => void;
  onOpenReserve?: (notes?: string) => void;
}

const NUM_SCROLL_TRANSITIONS = 9;
const SCENE_HOLD = 0.14;

export const BentoMorphStudio: React.FC<BentoMorphStudioProps> = ({
  onOpenCardapio,
  onOpenReserve,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<Partial<Record<TileId, HTMLDivElement | null>>>({});
  const paraRef = useRef<HTMLParagraphElement | null>(null);
  const stmtRef = useRef<HTMLParagraphElement | null>(null);
  const c2BodyRef = useRef<HTMLParagraphElement | null>(null);
  const textRefs = useRef<Partial<Record<Exclude<TextKey, 'c2bodyFade'>, HTMLElement | null>>>({});

  const layoutRef = useRef<LayoutMetrics>({
    cw: 1200,
    ch: 595,
    gx: 40,
    gy: 16,
    gw: 1120,
    gh: 560,
    sx: 1,
    sy: 1,
    phone: false,
  });

  const stateRef = useRef(1);
  const introRafRef = useRef<number | null>(null);
  const introDoneRef = useRef(false);
  const introStartedRef = useRef(false);
  const scrollRafRef = useRef<number | null>(null);
  const targetPRef = useRef(0);
  const displayPRef = useRef(0);
  const touchStartX = useRef<number | null>(null);

  const [currentScene, setCurrentScene] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

  const measure = useCallback(() => {
    const clipEl = clipRef.current;
    const gridEl = gridRef.current;
    if (!clipEl || !gridEl) return;
    const cb = clipEl.getBoundingClientRect();
    const gb = gridEl.getBoundingClientRect();
    const phone = window.innerWidth < 680;
    layoutRef.current = {
      cw: cb.width,
      ch: cb.height,
      gx: gb.left - cb.left,
      gy: gb.top - cb.top,
      gw: gb.width,
      gh: gb.height,
      sx: gb.width / G0.w,
      sy: gb.height / G0.h,
      phone,
    };
  }, []);

  const toPx = useCallback((f: FracRect): PxRect => {
    const L = layoutRef.current;
    const rect = L.phone ? { x: f.y, y: f.x, w: f.h, h: f.w } : f;
    return {
      x: L.gx + rect.x * L.gw,
      y: L.gy + rect.y * L.gh,
      w: rect.w * L.gw,
      h: rect.h * L.gh,
    };
  }, []);

  const offRect = useCallback((r: PxRect, side: Side): PxRect => {
    const L = layoutRef.current;
    const s = L.phone ? TR_SIDE[side] : side;
    const m = 6;
    if (s === 'top') return { ...r, y: -r.h - m };
    if (s === 'bottom') return { ...r, y: L.ch + m };
    if (s === 'left') return { ...r, x: -r.w - m };
    return { ...r, x: L.cw + m };
  }, []);

  const shiftRect = useCallback((r: PxRect, spec: { dx?: number; dy?: number }): PxRect => {
    const L = layoutRef.current;
    if (L.phone) {
      return {
        ...r,
        x: r.x + ((spec.dy ?? 0) / G0.h) * L.gw,
        y: r.y + ((spec.dx ?? 0) / G0.w) * L.gh,
      };
    }
    return {
      ...r,
      x: r.x + (spec.dx ?? 0) * L.sx,
      y: r.y + (spec.dy ?? 0) * L.sy,
    };
  }, []);

  const resolveRect = useCallback(
    (
      spec: Side | { dx?: number; dy?: number } | undefined,
      base: PxRect | null,
      other: PxRect | null
    ): PxRect | null => {
      if (spec === undefined) return base;
      const target = other ?? base;
      if (!target) return null;
      if (typeof spec === 'string') return offRect(target, spec);
      return shiftRect(target, spec);
    },
    [offRect, shiftRect]
  );

  const rectsFor = useCallback(
    (k: number, f: number): Partial<Record<TileId, PxRect | null>> => {
      const L = layoutRef.current;
      const tSpec = TRANSITIONS[k];
      if (!tSpec) return {};
      const from = STATES[k - 1] ?? {};
      const to = STATES[k] ?? {};
      const out: Partial<Record<TileId, PxRect | null>> = {};

      for (const el of ALL_TILES) {
        const a = from[el] ? toPx(from[el]!) : null;
        const b = to[el] ? toPx(to[el]!) : null;
        out[el] = a && b && !tSpec.seg.some((s) => s.el === el) ? b : null;
      }

      for (const s of tSpec.seg) {
        const a = from[s.el] ? toPx(from[s.el]!) : null;
        const b = to[s.el] ? toPx(to[s.el]!) : null;
        const r0 = resolveRect(s.from, a, b);
        const r1 = resolveRect(s.to, b, a);
        if (!r0 || !r1) continue;
        const lt = Math.min(1, Math.max(0, (f - s.f0) / (s.f1 - s.f0)));
        const p = E[s.e](lt);
        out[s.el] = {
          x: r0.x + (r1.x - r0.x) * p,
          y: r0.y + (r1.y - r0.y) * p,
          w: r0.w + (r1.w - r0.w) * p,
          h: r0.h + (r1.h - r0.h) * p,
        };
      }

      for (const t of tSpec.tie ?? []) {
        const me = out[t.el];
        const nb = out[t.to];
        if (!me || !nb) continue;
        const side = L.phone ? TR_SIDE[t.side] : t.side;
        const gx = 18 * (L.phone ? L.gw / G0.h : L.sx);
        const gy = 18 * (L.phone ? L.gh / G0.w : L.sy);

        if (t.grow) {
          const targetDef = to[t.el];
          if (!targetDef) continue;
          const tg = toPx(targetDef);
          if (side === 'right') {
            const far = me.x + me.w;
            const nx = Math.max(tg.x, nb.x + nb.w + gx);
            me.x = nx;
            me.w = Math.max(0, far - nx);
          } else {
            const far = me.y + me.h;
            const ny = Math.max(tg.y, nb.y + nb.h + gy);
            me.y = ny;
            me.h = Math.max(0, far - ny);
          }
          continue;
        }

        if (side === 'top') {
          const v = nb.y - gy - me.h;
          me.y = t.push ? Math.min(me.y, v) : v;
        } else if (side === 'bottom') {
          const v = nb.y + nb.h + gy;
          me.y = t.push ? Math.max(me.y, v) : v;
        } else if (side === 'left') {
          const v = nb.x - gx - me.w;
          me.x = t.push ? Math.min(me.x, v) : v;
        } else {
          const v = nb.x + nb.w + gx;
          me.x = t.push ? Math.max(me.x, v) : v;
        }
      }

      return out;
    },
    [resolveRect, toPx]
  );

  const textProgress = (key: TextKey, k: number, f: number): number => {
    const st = TEXT_STATE[key];
    if (k < st) return 0;
    if (k > st) return 1;
    const cue = TRANSITIONS[k]?.text.find((t) => t.k === key);
    if (!cue) return 1;
    return Math.min(1, Math.max(0, (f - cue.f0) / (cue.f1 - cue.f0)));
  };

  const draw = useCallback(
    (k: number, f: number) => {
      const L = layoutRef.current;
      const rs = rectsFor(k, f);

      for (const el of ALL_TILES) {
        const node = tileRefs.current[el];
        if (!node) continue;
        const r = rs[el];
        if (!r || r.w < 1 || r.h < 0.5 || r.x > L.cw || r.y > L.ch || r.x + r.w < 0 || r.y + r.h < 0) {
          node.style.visibility = 'hidden';
          continue;
        }
        node.style.visibility = 'visible';
        node.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;
        node.style.width = `${r.w}px`;
        node.style.height = `${r.h}px`;
      }

      (Object.keys(TEXT_CONTENT) as Array<Exclude<TextKey, 'c2bodyFade'>>).forEach((key) => {
        const node = textRefs.current[key];
        if (!node) return;
        const p = textProgress(key, k, f);
        const full = TEXT_CONTENT[key];
        const count = Math.round(p * full.length);
        const shown = full.slice(0, count);
        if (node.dataset.sig !== `${count}:${p > 0 && p < 1 ? 1 : 0}`) {
          node.dataset.sig = `${count}:${p > 0 && p < 1 ? 1 : 0}`;
          node.textContent = shown;
          if (p > 0 && p < 1) {
            const caret = document.createElement('span');
            caret.className = 'inline-block w-[0.45em] h-[0.9em] ml-[0.06em] align-[-0.1em] bg-current opacity-85';
            node.appendChild(caret);
          }
        }
      });

      const stmtP = textProgress('stmt', k, f);
      if (stmtRef.current) {
        stmtRef.current.style.opacity = stmtP > 0 ? '1' : '0';
      }

      if (c2BodyRef.current) {
        c2BodyRef.current.style.opacity = String(textProgress('c2bodyFade', k, f));
      }

      const paraP = textProgress('para', k, f);
      if (paraRef.current) {
        paraRef.current.style.visibility = paraP > 0 ? 'visible' : 'hidden';
        paraRef.current.style.opacity = paraP > 0 ? '1' : '0';
        if (L.phone) {
          paraRef.current.style.width = `${L.gw * 0.92}px`;
          paraRef.current.style.transform = `translate3d(${L.gx + L.gw * 0.04}px, ${L.gy + L.gh * 0.06}px, 0)`;
        } else {
          paraRef.current.style.width = `${L.gw * 0.62}px`;
          paraRef.current.style.transform = `translate3d(${L.gx}px, ${L.gy + L.gh * 0.08}px, 0)`;
        }
      }
    },
    [rectsFor]
  );

  const applyScrollProgress = useCallback(
    (p: number) => {
      const clamped = Math.min(1, Math.max(0, p));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${clamped})`;
      }

      let k = 1;
      let f = transitionFrames(1);
      let activeScene = 1;

      if (clamped >= 0.999) {
        k = 10;
        f = transitionFrames(10);
        activeScene = 10;
      } else if (clamped > 0.001) {
        const scaled = clamped * NUM_SCROLL_TRANSITIONS;
        const segIdx = Math.min(NUM_SCROLL_TRANSITIONS - 1, Math.floor(scaled));
        const local = scaled - segIdx;
        const norm = Math.min(1, Math.max(0, (local - SCENE_HOLD) / (1 - SCENE_HOLD * 2)));
        k = segIdx + 2;
        f = norm * transitionFrames(k);
        activeScene = norm >= 0.5 ? k : k - 1;
      }

      draw(k, f);

      if (activeScene !== stateRef.current) {
        stateRef.current = activeScene;
        setCurrentScene(activeScene);
      }
    },
    [draw]
  );

  const getRawScrollProgress = useCallback((): number => {
    const track = trackRef.current;
    if (!track) return 0;
    const rect = track.getBoundingClientRect();
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    return Math.min(1, Math.max(0, -rect.top / maxScroll));
  }, []);

  const stopIntro = useCallback(() => {
    if (introRafRef.current !== null) {
      cancelAnimationFrame(introRafRef.current);
      introRafRef.current = null;
    }
    introDoneRef.current = true;
  }, []);

  const scheduleScrollFrame = useCallback(() => {
    if (scrollRafRef.current !== null) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      const target = targetPRef.current;
      const cur = displayPRef.current;
      const diff = target - cur;

      if (prefersReduced || Math.abs(diff) < 0.0004) {
        displayPRef.current = target;
        scrollRafRef.current = null;
        if (introDoneRef.current || target > 0.001) {
          stopIntro();
          applyScrollProgress(target);
        }
        return;
      }

      const next = cur + diff * 0.14;
      displayPRef.current = next;
      if (introDoneRef.current || target > 0.001 || next > 0.001) {
        stopIntro();
        applyScrollProgress(next);
      }
      scrollRafRef.current = requestAnimationFrame(tick);
    };

    scrollRafRef.current = requestAnimationFrame(tick);
  }, [applyScrollProgress, stopIntro]);

  const scrollToScene = useCallback((target: number) => {
    const clamped = Math.min(10, Math.max(1, target));
    const track = trackRef.current;
    if (!track) return;
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    const targetP = clamped === 1 ? 0 : clamped === 10 ? 1 : (clamped - 1) / NUM_SCROLL_TRANSITIONS;
    window.scrollTo({
      top: trackTop + targetP * maxScroll,
      behavior: 'smooth',
    });
  }, []);

  const stepBy = useCallback(
    (dir: 1 | -1) => {
      const base = stateRef.current || 1;
      const next = base + dir;
      if (next < 1) return scrollToScene(10);
      if (next > 10) return scrollToScene(1);
      scrollToScene(next);
    },
    [scrollToScene]
  );

  // Measure, run opening entrance T0 when visible, and scrub continuously with native scroll
  useEffect(() => {
    measure();
    const initialP = getRawScrollProgress();
    targetPRef.current = initialP;
    displayPRef.current = initialP;

    if (initialP > 0.001) {
      introStartedRef.current = true;
      introDoneRef.current = true;
      applyScrollProgress(initialP);
    } else {
      draw(1, 0);
    }

    const onScroll = () => {
      const raw = getRawScrollProgress();
      targetPRef.current = raw;
      if (raw > 0.001 && !introDoneRef.current) {
        stopIntro();
      }
      scheduleScrollFrame();
    };

    const onResize = () => {
      measure();
      const raw = getRawScrollProgress();
      targetPRef.current = raw;
      displayPRef.current = raw;
      if (introDoneRef.current || raw > 0.001) {
        applyScrollProgress(raw);
      } else {
        draw(1, 0);
      }
    };

    const stopAutoOnManualInput = () => {
      setIsPlaying(false);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('wheel', stopAutoOnManualInput, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      onResize();
    });
    if (clipRef.current) resizeObserver.observe(clipRef.current);

    const track = trackRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !introStartedRef.current) {
          introStartedRef.current = true;
          const raw = getRawScrollProgress();
          if (raw > 0.001) {
            introDoneRef.current = true;
            applyScrollProgress(raw);
            return;
          }
          const prefersReduced =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          const n = transitionFrames(1);
          const dur = prefersReduced ? 0 : (n / FPS) * 1000;
          const t0 = performance.now();

          const stepIntro = (now: number) => {
            if (getRawScrollProgress() > 0.001) {
              stopIntro();
              scheduleScrollFrame();
              return;
            }
            const p = dur ? Math.min(1, (now - t0) / dur) : 1;
            draw(1, p * n);
            if (p < 1) {
              introRafRef.current = requestAnimationFrame(stepIntro);
            } else {
              introRafRef.current = null;
              introDoneRef.current = true;
              stateRef.current = 1;
              setCurrentScene(1);
            }
          };

          introRafRef.current = requestAnimationFrame(stepIntro);
        }
      },
      { threshold: 0.05 }
    );
    if (track) observer.observe(track);

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', stopAutoOnManualInput);
      resizeObserver.disconnect();
      observer.disconnect();
      if (introRafRef.current !== null) cancelAnimationFrame(introRafRef.current);
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
    };
  }, [applyScrollProgress, draw, getRawScrollProgress, measure, scheduleScrollFrame, stopIntro]);

  // Optional auto-play cycle advancing smoothly along the scroll runway
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      const next = stateRef.current >= 10 ? 1 : stateRef.current + 1;
      scrollToScene(next);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [isPlaying, scrollToScene]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(dx) > 42) {
      setIsPlaying(false);
      stepBy(dx > 0 ? 1 : -1);
    }
    touchStartX.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setIsPlaying(false);
      stepBy(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setIsPlaying(false);
      stepBy(-1);
    }
  };

  return (
    <div ref={trackRef} className="relative h-[540svh] w-full sm:h-[620svh]">
      <div
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="sticky top-0 mx-auto flex h-[100svh] w-full max-w-[1380px] items-center px-3 pt-[82px] pb-[82px] focus:outline-none sm:px-6 sm:pt-[90px] sm:pb-6"
      >
        <div className="relative flex h-full max-h-[680px] min-h-[470px] w-full flex-col overflow-hidden rounded-[24px] border border-[#dfb774]/22 bg-[#111217] shadow-[0_32px_90px_rgba(0,0,0,0.65)] sm:max-h-[800px] sm:min-h-[540px] sm:rounded-[34px]">
          {/* Continuous scroll progress hairline */}
          <div aria-hidden="true" className="absolute inset-x-0 top-0 z-20 h-[2px] bg-[#dfb774]/10">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-gradient-to-r from-[#c99748] via-[#eed4a3] to-[#fbf1dc] [transform:scaleX(0)] will-change-transform"
            />
          </div>
        {/* Top studio header bar */}
        <div className="relative z-10 flex items-center justify-between gap-4 px-5 pt-5 sm:px-10 sm:pt-7">
          <div className="flex items-baseline gap-3 min-w-0">
            <h2 className="font-serif text-[clamp(1.85rem,3.4vw,3.1rem)] font-light leading-none tracking-[-0.02em] text-[#fbf1dc] whitespace-nowrap">
              Experiência
            </h2>
            <span className="hidden text-xs uppercase tracking-[0.22em] text-[#dfb774] sm:inline whitespace-nowrap">
              · {String(currentScene).padStart(2, '0')} / 10 — {SCENE_LABELS[currentScene - 1]}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPlaying((prev) => !prev)}
              aria-label={isPlaying ? 'Pausar apresentação automática' : 'Iniciar apresentação automática'}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#dfb774]/30 bg-[#171920] px-3.5 text-xs font-medium text-[#eed4a3] transition-colors hover:border-[#eed4a3] hover:bg-[#1f222b] whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause size={14} /> : <Play size={14} />}
              <span className="hidden sm:inline">{isPlaying ? 'Pausar' : 'Auto'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                stepBy(-1);
              }}
              aria-label="Cena anterior"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#dfb774]/25 bg-[#171920] text-[#f5efe6] transition-colors hover:border-[#eed4a3] hover:text-[#eed4a3] shrink-0"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                stepBy(1);
              }}
              aria-label="Próxima cena"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eed4a3] text-[#14110b] transition-colors hover:bg-[#f6deb0] shrink-0"
            >
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* Mobile active scene caption */}
        <p className="relative z-10 px-5 pt-2 text-[11px] uppercase tracking-[0.2em] text-[#dfb774] sm:hidden">
          {String(currentScene).padStart(2, '0')} / 10 · {SCENE_LABELS[currentScene - 1]}
        </p>

        {/* Morphing Bento Stage */}
        <div ref={clipRef} className="relative my-3 flex-1 overflow-hidden sm:my-4">
          <div
            ref={gridRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 inset-y-1 sm:inset-x-10 sm:inset-y-2"
          />

          {/* Tile A — 5 pontos da carne */}
          <div
            ref={(el) => {
              tileRefs.current.A = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#191612] will-change-transform sm:rounded-[22px]"
          >
            <img
              src={stackSteakDoneness}
              alt="Cortes fatiados exibindo os cinco pontos da carne na ardósia"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Tile B — Espeto na brasa */}
          <div
            ref={(el) => {
              tileRefs.current.B = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#191612] will-change-transform sm:rounded-[22px]"
          >
            <img
              src={stackEspetoBrasa}
              alt="Espeto artesanal na brasa com legumes grelhados"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Tile D — Baby Beef Gorgonzola */}
          <div
            ref={(el) => {
              tileRefs.current.D = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#191612] will-change-transform sm:rounded-[22px]"
          >
            <img
              src={featuredBabyBeef}
              alt="Baby Beef grelhado na brasa com creme de gorgonzola"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Accent Tile card1 */}
          <div
            ref={(el) => {
              tileRefs.current.card1 = el;
            }}
            onClick={() => onOpenCardapio?.()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenCardapio?.();
              }
            }}
            aria-label="A brasa é a nossa assinatura — ver cardápio"
            className="invisible absolute left-0 top-0 cursor-pointer overflow-hidden rounded-[16px] bg-[#eed4a3] text-[#14110b] will-change-transform sm:rounded-[22px]"
          >
            <p
              ref={(el) => {
                textRefs.current.card1 = el;
              }}
              className="absolute left-4 right-12 top-4 whitespace-pre-wrap font-serif text-[clamp(1.05rem,2.6vw,2.55rem)] font-medium leading-[1.02] tracking-[-0.015em] sm:left-8 sm:top-7"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#14110b] text-[#eed4a3] transition-transform hover:scale-105 sm:bottom-5 sm:right-5 sm:h-11 sm:w-11"
            >
              <ArrowUpRight size={18} />
            </span>
          </div>

          {/* Tile C — Hero steak + statement overlay */}
          <div
            ref={(el) => {
              tileRefs.current.C = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#191612] will-change-transform sm:rounded-[22px]"
          >
            <img
              src={heroSteak}
              alt="Corte nobre preparado sobre a brasa viva com alecrim"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
            <div
              ref={stmtRef}
              className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-black/82 via-black/35 to-transparent p-5 opacity-0 transition-opacity duration-300 sm:p-10"
            >
              <p
                ref={(el) => {
                  textRefs.current.stmt = el;
                }}
                className="font-serif text-[clamp(1.5rem,4.5vw,4rem)] font-light leading-[1.04] tracking-[-0.02em] text-[#fbf1dc] [text-wrap:balance]"
              />
            </div>
          </div>

          {/* Tile E — Picanha da Brasa */}
          <div
            ref={(el) => {
              tileRefs.current.E = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#191612] will-change-transform sm:rounded-[22px]"
          >
            <img
              src={specialChefPicanha}
              alt="Picanha fatiada na pedra vulcânica com arroz carreteiro"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Accent Tile card2 */}
          <div
            ref={(el) => {
              tileRefs.current.card2 = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#eed4a3] text-[#14110b] will-change-transform sm:rounded-[22px]"
          >
            <p
              ref={(el) => {
                textRefs.current.card2 = el;
              }}
              className="absolute left-4 right-4 top-4 whitespace-pre-wrap font-serif text-[clamp(1.05rem,2.4vw,2.3rem)] font-medium leading-[1.05] tracking-[-0.015em] sm:left-8 sm:top-7"
            />
            <p
              ref={c2BodyRef}
              className="absolute bottom-4 left-4 right-4 text-[11px] font-medium leading-snug text-[#14110b]/80 opacity-0 transition-opacity duration-300 sm:bottom-6 sm:left-8 sm:text-sm"
            >
              Selado no carvão vegetal e servido no ponto escolhido à mesa.
            </p>
          </div>

          {/* Tile F — Flatlay Banquete */}
          <div
            ref={(el) => {
              tileRefs.current.F = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#191612] will-change-transform sm:rounded-[22px]"
          >
            <img
              src={stackFlatlayBanquete}
              alt="Banquete na brasa com acompanhamentos artesanais"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Accent Tile card3 */}
          <div
            ref={(el) => {
              tileRefs.current.card3 = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#eed4a3] text-[#14110b] will-change-transform sm:rounded-[22px]"
          >
            <p
              ref={(el) => {
                textRefs.current.num = el;
              }}
              className="absolute left-4 top-3 font-serif text-[clamp(2.25rem,6.8vw,6.2rem)] font-light leading-none tracking-[-0.03em] [font-variant-numeric:lining-nums_tabular-nums] sm:left-8 sm:top-7"
            />
            <p
              ref={(el) => {
                textRefs.current.c3body = el;
              }}
              className="absolute bottom-4 left-4 right-4 whitespace-pre-wrap text-[11px] font-medium leading-snug text-[#14110b]/85 sm:bottom-7 sm:left-8 sm:right-8 sm:text-[15px]"
            />
          </div>

          {/* Tile G — Picanha na tábua */}
          <div
            ref={(el) => {
              tileRefs.current.G = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#191612] will-change-transform sm:rounded-[22px]"
          >
            <img
              src={stackPicanhaBoard}
              alt="Picanha fatiada na tábua de nogueira com alho assado e alecrim"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>

          {/* Tile wave — Salão Principal */}
          <div
            ref={(el) => {
              tileRefs.current.wave = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#191612] will-change-transform sm:rounded-[22px]"
          >
            <img
              src={galleryDiningSalao}
              alt="Salão principal do Braseiro São Pedro com iluminação aconchegante"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center"
            />
          </div>

          {/* Tile portrait — Chef com corte marmorizado */}
          <div
            ref={(el) => {
              tileRefs.current.portrait = el;
            }}
            className="invisible absolute left-0 top-0 overflow-hidden rounded-[16px] bg-[#191612] will-change-transform sm:rounded-[22px]"
          >
            <img
              src={stackChefCorteRaw}
              alt="Chef preparando corte nobre marmorizado sobre bancada de ardósia"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-[50%_22%]"
            />
          </div>

          {/* Editorial paragraph revealed in S9–S10 */}
          <p
            ref={paraRef}
            className="invisible absolute left-0 top-0 z-[2] font-serif text-[clamp(1.25rem,2.6vw,2.55rem)] font-light leading-[1.18] tracking-[-0.015em] text-[#fbf1dc] [text-wrap:balance]"
          >
            <span
              ref={(el) => {
                textRefs.current.para = el;
              }}
            />
          </p>
        </div>

        {/* Bottom controls & stepper */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-t border-[#dfb774]/15 px-4 py-3.5 sm:px-10 sm:py-5 md:pr-[164px]">
          <div className="flex flex-col gap-2 min-w-0">
            <p className="hidden text-xs leading-relaxed text-[#f5efe6]/70 lg:block">
              Cortes nobres, fogo alto e ambiente acolhedor. Todos os dias, das 11h00 às 01h00.
            </p>
            <div className="flex items-center gap-1 sm:gap-1.5" role="tablist" aria-label="Selecionar cena">
              {SCENE_LABELS.map((label, idx) => {
                const stepNum = idx + 1;
                const active = currentScene === stepNum;
                return (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Ir para cena ${stepNum}: ${label}`}
                    onClick={() => {
                      setIsPlaying(false);
                      scrollToScene(stepNum);
                    }}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      active
                        ? 'w-6 bg-[#eed4a3] sm:w-7'
                        : 'w-1.5 bg-[#f5efe6]/25 hover:bg-[#dfb774]/60 sm:w-2'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 sm:gap-2.5">
            {onOpenReserve && (
              <button
                type="button"
                onClick={() =>
                  onOpenReserve(`Interesse na experiência: ${SCENE_LABELS[currentScene - 1]}`)
                }
                className="hidden h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#dfb774] via-[#eed4a3] to-[#c99748] px-5 text-xs font-semibold text-[#14110b] transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0 sm:inline-flex"
              >
                Reservar Mesa
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenCardapio?.()}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#fbf1dc] px-3.5 text-[11px] font-semibold text-[#14110b] transition-colors hover:bg-[#eed4a3] whitespace-nowrap shrink-0 sm:h-10 sm:gap-2 sm:px-5 sm:text-xs"
            >
              Ver Cardápio
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#14110b] text-[#fbf1dc] sm:h-6 sm:w-6">
                <ArrowRight size={12} />
              </span>
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default BentoMorphStudio;
