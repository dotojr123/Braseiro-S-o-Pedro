"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ARC_SWEEP,
  arcPath,
  arcRest,
  fitSize,
  scrollSteps,
  segmentFor,
  stepDirection,
  stripStart,
  wrapIndex,
} from "../../utils/dishOrbitLogic";

gsap.registerPlugin(ScrollTrigger);

export type Dish = {
  /** The thin first title line, e.g. "Picanha". */
  title: string;
  /** The heavy second title line, e.g. "Da Brasa". */
  subtitle: string;
  /** Plate photo (local verified WebP). */
  image: string;
  alt?: string;
  /** Small line above the title. */
  eyebrow?: string;
  /** Two-line label under the thumbnail. Defaults to title + subtitle. */
  label?: string;
  rating: number;
  chef: string;
  /** Kitchen or restaurant, under the chef's name. */
  kitchen?: string;
  description: string;
  likes: number;
  ingredients?: string[];
  /** Badge and band colour: hex or rgb(), so the band can morph between dishes. */
  accent: string;
  /** Optional price display in details or notes */
  priceLabel?: string;
  /** Optional local video url */
  videoSrc?: string;
};

export type DishOrbitCarouselLabels = {
  overviewTab?: string;
  ingredientsTab?: string;
  playVideo?: string;
  orderFood?: string;
  likesPlural?: string;
  likeAria?: string;
  dislikeAria?: string;
  searchAria?: string;
  menuAria?: string;
  prevAria?: string;
  nextAria?: string;
  carouselAria?: string;
};

export type DishOrbitCarouselProps = {
  dishes: Dish[];
  /** Root height. A definite length: percentages collapse on a host page. */
  height?: string;
  /** Optional photo behind the display. Washed by the theme background. */
  backdrop?: string;
  /** Scroll on forever: pass false when embedded inside a multi-section landing page. */
  loop?: boolean;
  /** Optional external font URL; pass null to use loaded page fonts (recommended for accents). */
  fontSrc?: string | null;
  labels?: DishOrbitCarouselLabels;
  onPlay?: (dish: Dish, index: number) => void;
  onOrder?: (dish: Dish, index: number) => void;
  onSearchClick?: () => void;
  onMenuClick?: () => void;
  onChange?: (index: number) => void;
  className?: string;
};

const ORBIT_X = 299;
const ORBIT_Y = -450;
const ORBIT_R = 650;
const SCROLL_PER_DISH = 0.65;
const SWING = 50;
const ITEM = 118;
const VISIBLE = 4;

const FONT = "Outfit, 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif";

const CSS =
  ".dsh-trk{position:relative;width:100%}" +
  ".dsh-root{position:sticky;top:0;overflow:hidden;width:100%;background:var(--color-background);color:var(--color-foreground);" +
  "font-family:" +
  FONT +
  ";container-type:inline-size;-webkit-tap-highlight-color:transparent}" +
  ".dsh-root *{box-sizing:border-box}" +
  ".dsh-bd{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:cover;pointer-events:none;opacity:.36}" +
  ".dsh-wash{position:absolute;inset:0;background:radial-gradient(ellipse 75% 65% at 50% 45%, color-mix(in oklab,var(--color-background) 42%,transparent) 0%, var(--color-background) 92%);pointer-events:none}" +
  ".dsh-dim{position:absolute;inset:0;background:var(--color-background);mix-blend-mode:multiply;opacity:.7;pointer-events:none}" +
  ".dsh-root:focus-visible{outline:2px solid var(--color-primary);outline-offset:-4px}" +
  ".dsh-canvas{position:absolute;left:50%;top:50.5%;width:960px;height:520px;transform:translate(-50%,-50%) scale(var(--dsh-s,1));transform-origin:50% 50%}" +
  ".dsh-arc{position:absolute;left:0;top:0;width:960px;height:520px;overflow:visible;pointer-events:none}" +
  ".dsh-btn{appearance:none;border:0;background:none;color:inherit;font:inherit;padding:0;margin:0;cursor:pointer}" +
  ".dsh-btn:focus-visible{outline:2px solid var(--color-primary);outline-offset:3px;border-radius:10px}" +
  ".dsh-ico{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}" +
  ".dsh-top{position:absolute;left:800px;top:46px;display:flex;gap:14px;z-index:20}" +
  ".dsh-top .dsh-btn{width:38px;height:38px;display:grid;place-items:center;border-radius:10px;border:1px solid rgba(212,163,89,0.2);background:rgba(15,16,20,0.55);color:#eed4a3;transition:border-color .2s,background-color .2s}" +
  ".dsh-top .dsh-btn:hover{border-color:rgba(212,163,89,0.55);background:rgba(24,26,34,0.85)}" +
  ".dsh-pager{position:absolute;left:76px;top:172px;display:flex;flex-direction:column;align-items:center;gap:7px;z-index:20}" +
  ".dsh-dot{width:18px;height:14px;display:grid;place-items:center;transition:height .45s cubic-bezier(.3,.7,.2,1)}" +
  ".dsh-dot i{display:block;width:3px;height:3px;border-radius:3px;background:var(--color-foreground);opacity:.45;transition:height .45s cubic-bezier(.3,.7,.2,1),opacity .3s,background-color .3s}" +
  ".dsh-dot[aria-current] i{height:22px;opacity:1;background:#eed4a3}" +
  ".dsh-dot[aria-current]{height:26px}" +
  ".dsh-plates{position:absolute;left:126px;top:80px;width:248px;height:248px;touch-action:pan-y;z-index:10}" +
  ".dsh-orbit{position:absolute;inset:0;transform-origin:69% -217%;visibility:hidden;will-change:transform}" +
  ".dsh-orbit>img{display:block;width:248px;height:248px;max-width:none;object-fit:cover;border-radius:9999px;border:3px solid rgba(223,183,116,0.38);user-select:none;-webkit-user-drag:none;" +
  "box-shadow:0 22px 46px rgba(0,0,0,0.72),0 0 0 8px rgba(12,13,17,0.55)}" +
  ".dsh-head{position:absolute;left:386px;top:92px;width:324px;height:156px;z-index:12}" +
  ".dsh-hd{position:absolute;inset:0;visibility:hidden}" +
  ".dsh-eye{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#dfb774;margin:0 0 6px 2px}" +
  ".dsh-t1,.dsh-t2{display:block;white-space:nowrap;line-height:.98;text-transform:uppercase;margin:0}" +
  ".dsh-t1{font-weight:200;letter-spacing:-.015em;margin-top:4px;color:#fbf1dc}" +
  ".dsh-t2{font-weight:800;letter-spacing:-.025em;margin-top:6px;color:#eed4a3}" +
  ".dsh-acts{position:absolute;left:396px;top:276px;display:flex;align-items:center;gap:30px;font-size:12.5px;font-weight:500;z-index:20}" +
  ".dsh-acts .dsh-btn{display:inline-flex;align-items:center;gap:9px;padding:8px 14px;border-radius:9999px;border:1px solid rgba(212,163,89,0.28);background:rgba(16,18,24,0.72);color:#fbf1dc;white-space:nowrap;flex-shrink:0;transition:border-color .2s,background-color .2s,color .2s}" +
  ".dsh-acts .dsh-btn:hover{border-color:rgba(238,212,163,0.7);background:rgba(212,163,89,0.16);color:#eed4a3}" +
  ".dsh-acts .dsh-btn-primary{background:linear-gradient(135deg,#f6deb0 0%,#d4a154 100%);color:#14110b;border-color:transparent;font-weight:600}" +
  ".dsh-acts .dsh-btn-primary:hover{background:linear-gradient(135deg,#fbf1dc 0%,#dfb774 100%);color:#14110b}" +
  ".dsh-acts .dsh-ico{width:13px;height:13px}" +
  ".dsh-acts .dsh-fill{fill:currentColor;stroke:none}" +
  ".dsh-card{position:absolute;left:722px;top:128px;width:228px;padding:18px 20px 20px;border-radius:20px;border:1px solid rgba(212,163,89,0.2);" +
  "background:rgba(15,17,23,0.82);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);z-index:15;" +
  "box-shadow:0 1px 0 rgba(255,255,255,0.06) inset,0 24px 48px -20px rgba(0,0,0,0.75)}" +
  ".dsh-tabs{display:flex;justify-content:space-between;padding:0 8px 0 12px;font-size:12px;margin-bottom:18px;gap:12px}" +
  ".dsh-tab{color:var(--color-muted-foreground);font-weight:500;padding:4px 0;white-space:nowrap;flex-shrink:0;border-bottom:2px solid transparent;transition:color .2s,border-color .2s}" +
  ".dsh-tab[aria-selected=true]{color:#eed4a3;font-weight:600;border-color:#d4a359}" +
  ".dsh-bodies{display:grid}" +
  ".dsh-body{grid-area:1/1;visibility:hidden}" +
  ".dsh-rate{position:relative;height:62px;margin:0 0 14px 4px}" +
  ".dsh-badge{position:absolute;left:0;top:0;width:48px;height:62px;border-radius:10px;box-shadow:0 10px 22px rgba(0,0,0,0.4)}" +
  ".dsh-badge svg{position:absolute;left:18px;bottom:8px;width:12px;height:12px;fill:#fbf1dc;opacity:.92}" +
  ".dsh-num{position:absolute;left:10px;top:5px;font-size:34px;font-weight:700;letter-spacing:-.04em;line-height:1;color:#fbf1dc;font-variant-numeric:tabular-nums;text-shadow:0 2px 10px rgba(0,0,0,0.65)}" +
  ".dsh-chef{font-size:18px;font-weight:600;letter-spacing:-.01em;margin:0;color:#fbf1dc}" +
  ".dsh-kit{font-size:10.5px;color:#dfb774;margin:3px 0 12px}" +
  ".dsh-desc{font-size:12px;line-height:1.42;color:#b7bac4;margin:0;min-height:66px}" +
  ".dsh-ing{display:flex;flex-wrap:wrap;gap:5px;margin:0;padding:0;list-style:none;min-height:66px;align-content:flex-start}" +
  ".dsh-ing li{font-size:10.5px;padding:4px 9px;border-radius:99px;color:#eed4a3;border:1px solid rgba(212,163,89,0.22);background:rgba(212,163,89,0.08)}" +
  ".dsh-react{display:flex;gap:10px;margin-top:16px}" +
  ".dsh-like{display:flex;align-items:center;gap:8px;height:34px;padding:0 14px 0 10px;border-radius:99px;font-size:11px;white-space:nowrap;font-variant-numeric:tabular-nums;" +
  "border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.05);color:#f5efe6;transition:background .25s,border-color .25s}" +
  ".dsh-like[aria-pressed=true]{border-color:rgba(212,163,89,0.55);background:rgba(212,163,89,0.18);color:#eed4a3}" +
  ".dsh-meh{width:34px;height:34px;display:grid;place-items:center;border-radius:99px;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.05);color:#9ca0ab}" +
  ".dsh-meh[aria-pressed=true]{border-color:rgba(212,163,89,0.45);color:#eed4a3}" +
  ".dsh-react .dsh-ico{width:15px;height:15px}" +
  ".dsh-react [aria-pressed=true] .dsh-ico{fill:currentColor}" +
  ".dsh-strip{position:absolute;left:126px;top:362px;width:554px;height:122px;display:flex;align-items:center;z-index:20}" +
  ".dsh-arrow{width:36px;height:36px;display:grid;place-items:center;flex:none;color:#dfb774;border-radius:9999px;transition:color .2s,background-color .2s}" +
  ".dsh-arrow:hover{color:#fbf1dc;background:rgba(212,163,89,0.12)}" +
  ".dsh-arrow svg{width:12px;height:16px;fill:currentColor}" +
  ".dsh-win{position:relative;width:" +
  ITEM * VISIBLE +
  "px;height:122px;overflow:hidden;flex:none;margin:0 2px;" +
  "-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}" +
  ".dsh-track{position:absolute;left:0;top:0;display:flex;transition:transform .6s cubic-bezier(.65,0,.35,1)}" +
  ".dsh-th{width:" +
  ITEM +
  "px;height:122px;display:flex;justify-content:center;padding-top:3px}" +
  ".dsh-th .dsh-btn{width:84px;height:116px;border-radius:14px;display:flex;flex-direction:column;align-items:center;gap:7px;padding:9px 4px 4px;border:1px solid transparent;transition:background .45s,border-color .45s}" +
  ".dsh-th .dsh-btn[aria-current]{background:rgba(16,18,24,0.82);border-color:rgba(212,163,89,0.35);box-shadow:0 12px 26px -14px rgba(0,0,0,0.8)}" +
  ".dsh-th img{width:56px;height:56px;max-width:none;object-fit:cover;border-radius:9999px;border:1.5px solid rgba(223,183,116,0.32);filter:drop-shadow(0 6px 10px rgba(0,0,0,0.45));transition:transform .45s,border-color .45s}" +
  ".dsh-th .dsh-btn[aria-current] img{transform:scale(1.06);border-color:rgba(238,212,163,0.75)}" +
  ".dsh-th span{font-size:10px;line-height:1.25;text-align:center;font-weight:500;color:#b7bac4;max-width:78px}" +
  ".dsh-th .dsh-btn[aria-current] span{color:#eed4a3}" +
  ".dsh-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  "@container (max-width:639px){" +
  ".dsh-canvas{position:relative;left:auto;top:auto;width:100%;height:100%;transform:none;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:74px 16px 76px}" +
  ".dsh-arc{width:200%;height:auto;left:-60%;top:10px}" +
  ".dsh-top{display:none}" +
  ".dsh-pager{left:14px;top:138px}" +
  ".dsh-plates{position:relative;left:auto;top:auto;width:min(38vw,18svh);height:min(38vw,18svh);margin-top:0;flex:none}" +
  ".dsh-orbit>img{width:100%;height:100%}" +
  ".dsh-head{position:relative;left:auto;top:auto;width:100%;height:92px;margin-top:8px;flex:none}" +
  ".dsh-hd{text-align:center}" +
  ".dsh-eye{font-size:11px;margin:0 0 2px}" +
  ".dsh-t1{font-size:clamp(24px,6.8vw,32px) !important;margin-top:2px}" +
  ".dsh-t2{font-size:clamp(28px,8vw,38px) !important;margin-top:2px}" +
  ".dsh-acts{position:relative;left:auto;top:auto;margin-top:8px;gap:10px;flex:none}" +
  ".dsh-acts .dsh-btn{padding:7px 12px;font-size:12px}" +
  ".dsh-card{position:relative;left:auto;top:auto;width:100%;max-width:420px;margin-top:12px;padding:12px 14px 14px;flex:none}" +
  ".dsh-tabs{margin-bottom:10px}" +
  ".dsh-rate{height:50px;margin:0 0 8px 2px}" +
  ".dsh-badge{width:42px;height:50px}" +
  ".dsh-badge svg{left:15px;bottom:6px}" +
  ".dsh-num{font-size:28px;left:8px;top:4px}" +
  ".dsh-chef{font-size:16px}" +
  ".dsh-kit{margin:2px 0 8px}" +
  ".dsh-desc,.dsh-ing{min-height:46px;font-size:11.5px;line-height:1.35}" +
  ".dsh-react{margin-top:10px}" +
  ".dsh-strip{display:none}" +
  "}" +
  "@media (prefers-reduced-motion:reduce){.dsh-track,.dsh-dot,.dsh-dot i,.dsh-th .dsh-btn,.dsh-th img,.dsh-like{transition:none}}";

const HIDE_1 = "inset(0% 0% 0% 100%)";
const HIDE_2 = "inset(0% 100% 0% 0%)";
const SHOW = "inset(0% 0% 0% 0%)";

const Icon = {
  search: (
    <svg className="dsh-ico" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </svg>
  ),
  menu: (
    <svg className="dsh-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 6.5h16M4 12h16M4 17.5h16" />
    </svg>
  ),
  play: (
    <svg className="dsh-ico dsh-fill" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3.5v17l14-8.5z" />
    </svg>
  ),
  order: (
    <svg className="dsh-ico dsh-fill" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5 3 15h18zM3 18h18v2.5H3z" />
    </svg>
  ),
  up: (
    <svg className="dsh-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 10v10H3.5V10zM7 10l4-7c1.6 0 2.6 1.2 2.2 2.8L12.6 9H19a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 17.7 20H7" />
    </svg>
  ),
  down: (
    <svg className="dsh-ico" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17 14V4h3.5v10zM17 14l-4 7c-1.6 0-2.6-1.2-2.2-2.8l.6-3.2H5a2 2 0 0 1-2-2.3l1.3-7A2 2 0 0 1 6.3 4H17" />
    </svg>
  ),
};

export function DishOrbitCarousel({
  dishes,
  height = "100svh",
  backdrop,
  loop = false,
  fontSrc = null,
  labels,
  onPlay,
  onOrder,
  onSearchClick,
  onMenuClick,
  onChange,
  className,
}: DishOrbitCarouselProps) {
  const n = dishes.length;
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<"overview" | "ingredients">("overview");
  const [liked, setLiked] = useState<Record<number, boolean>>({});
  const [disliked, setDisliked] = useState<Record<number, boolean>>({});

  const copy = {
    overviewTab: labels?.overviewTab ?? "Resumo",
    ingredientsTab: labels?.ingredientsTab ?? "Ingredientes",
    playVideo: labels?.playVideo ?? "Ver vídeo",
    orderFood: labels?.orderFood ?? "Reservar prato",
    likesPlural: labels?.likesPlural ?? "curtidas",
    likeAria: labels?.likeAria ?? "Curtir prato",
    dislikeAria: labels?.dislikeAria ?? "Não é para mim",
    searchAria: labels?.searchAria ?? "Explorar cardápio completo",
    menuAria: labels?.menuAria ?? "Ver opções do menu",
    prevAria: labels?.prevAria ?? "Prato anterior",
    nextAria: labels?.nextAria ?? "Próximo prato",
    carouselAria: labels?.carouselAria ?? "Destaques na Brasa",
  };

  const trackRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const segRef = useRef(0);
  const indexRef = useRef(0);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const orbits = useRef<(HTMLDivElement | null)[]>([]);
  const heads = useRef<(HTMLDivElement | null)[]>([]);
  const bodies = useRef<(HTMLDivElement | null)[]>([]);
  const arcRef = useRef<SVGPathElement | null>(null);
  const arc = useRef({ a0: 0, a1: 0 });
  const shown = useRef(-1);
  const dirRef = useRef<1 | -1>(1);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const reducedRef = useRef(false);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      el.style.setProperty("--dsh-s", String(Math.min(w / 960, h / 520, 1.48)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => {
      reducedRef.current = mq.matches;
    };
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useLayoutEffect(() => {
    const from = shown.current;
    const to = index;
    const parts = (i: number) => {
      const head = heads.current[i];
      return {
        orbit: orbits.current[i],
        head,
        eye: head && head.querySelector(".dsh-eye"),
        t1: head && head.querySelector(".dsh-t1"),
        t2: head && head.querySelector(".dsh-t2"),
        body: bodies.current[i],
      };
    };
    const drawArc = () =>
      arcRef.current?.setAttribute(
        "d",
        arcPath(arc.current.a0, arc.current.a1, ORBIT_X, ORBIT_Y, ORBIT_R, 118)
      );
    const rest = arcRest(to);
    const tint = dishes[to] ? dishes[to].accent : "transparent";
    if (tlRef.current) tlRef.current.progress(1).kill();
    const b = parts(to);
    if (from === -1 || from === to || reducedRef.current) {
      for (let i = 0; i < n; i++) {
        if (i !== to) {
          const p = parts(i);
          gsap.set([p.orbit, p.head, p.body], { autoAlpha: 0 });
        }
      }
      gsap.set([b.orbit, b.head, b.body, b.eye], { autoAlpha: 1, rotation: 0, y: 0 });
      if (b.t1) gsap.set(b.t1, { clipPath: SHOW });
      if (b.t2) gsap.set(b.t2, { clipPath: SHOW });
      arc.current.a0 = rest[0];
      arc.current.a1 = rest[1];
      drawArc();
      if (arcRef.current) gsap.set(arcRef.current, { fill: tint });
      shown.current = to;
      return;
    }
    const a = parts(from);
    const d = dirRef.current;
    const tl = gsap.timeline({
      onComplete: () => {
        tlRef.current = null;
      },
    });
    tlRef.current = tl;
    tl.to(a.orbit, { rotation: SWING * d, duration: 0.62, ease: "power2.in" }, 0)
      .set(a.orbit, { autoAlpha: 0, rotation: 0 }, 0.62)
      .fromTo(
        b.orbit,
        { autoAlpha: 1, rotation: -SWING * d },
        { rotation: 0, duration: 0.95, ease: "power3.out" },
        0.3
      );
    tl.to(a.t1, { clipPath: HIDE_1, duration: 0.42, ease: "power2.in" }, 0)
      .to(a.t2, { clipPath: HIDE_2, duration: 0.42, ease: "power2.in" }, 0.06)
      .to(a.eye, { autoAlpha: 0, duration: 0.25 }, 0)
      .set(a.head, { autoAlpha: 0 }, 0.5)
      .set(b.head, { autoAlpha: 1 }, 0.5)
      .fromTo(
        b.eye,
        { autoAlpha: 0, y: 6 },
        { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" },
        0.55
      )
      .fromTo(
        b.t1,
        { clipPath: HIDE_1 },
        { clipPath: SHOW, duration: 0.7, ease: "power3.out" },
        0.55
      )
      .fromTo(
        b.t2,
        { clipPath: HIDE_2 },
        { clipPath: SHOW, duration: 0.7, ease: "power3.out" },
        0.62
      );
    tl.to(a.body, { autoAlpha: 0, y: -6, duration: 0.3, ease: "power1.in" }, 0.05)
      .set(b.body, { autoAlpha: 1, y: 0 }, 0.4);
    if (b.body) {
      tl.fromTo(
        b.body.children,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power2.out" },
        0.4
      );
    }
    tl.to(
      arc.current,
      { a0: ARC_SWEEP[0], a1: ARC_SWEEP[1], duration: 0.6, ease: "power2.inOut", onUpdate: drawArc },
      0
    ).to(
      arc.current,
      { a0: rest[0], a1: rest[1], duration: 0.85, ease: "power3.out", onUpdate: drawArc },
      0.6
    );
    if (arcRef.current) {
      tl.to(arcRef.current, { fill: tint, duration: 1.1, ease: "power1.inOut" }, 0.1);
    }
    shown.current = to;
  }, [index, n, dishes]);

  useEffect(() => () => { tlRef.current?.kill(); }, []);

  const select = (next: number, dir: 1 | -1) => {
    if (next === indexRef.current) return;
    dirRef.current = dir;
    indexRef.current = next;
    setIndex(next);
    onChangeRef.current?.(next);
  };

  const steps = scrollSteps(n, loop);
  useEffect(() => {
    const track = trackRef.current;
    if (!track || steps < 1) return;
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      snap: {
        snapTo: 1 / steps,
        duration: { min: 0.25, max: 0.65 },
        delay: 0.08,
        ease: "power2.inOut",
      },
      onUpdate: (self) => {
        if (loop && self.progress >= 1 && self.direction > 0) {
          segRef.current = 0;
          self.scroll(self.start + 1);
          select(0, 1);
          return;
        }
        const seg = Math.round(self.progress * steps);
        if (seg === segRef.current) return;
        const dir = seg > segRef.current ? 1 : -1;
        segRef.current = seg;
        select(wrapIndex(seg, n), dir);
      },
    });

    let raf = 0;
    const onWheel = (e: WheelEvent) => {
      const y = trigger.scroll();
      if (!loop || e.deltaY >= 0 || y < trigger.start - 1 || y > trigger.start + 1) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        segRef.current = n - 1;
        trigger.scroll(trigger.start + ((trigger.end - trigger.start) * (n - 1)) / steps);
        select(n - 1, -1);
      });
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    stRef.current = trigger;
    ScrollTrigger.refresh();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", onWheel);
      trigger.kill();
      stRef.current = null;
    };
  }, [steps, loop, n]);

  const go = (to: number, dir?: 1 | -1) => {
    if (n < 2) return;
    const next = wrapIndex(to, n);
    if (next === index) return;
    const st = stRef.current;
    const y = st ? st.scroll() : 0;
    if (st && y >= st.start - 1 && y <= st.end + 1 && steps > 0) {
      const seg = segmentFor(next, segRef.current, n, loop);
      segRef.current = seg;
      st.scroll(st.start + ((st.end - st.start) * seg) / steps);
    }
    select(next, dir ?? stepDirection(index, next, n));
  };
  const step = (d: 1 | -1) => go(index + d, d);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };
  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.4) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const start = stripStart(index, n, VISIBLE);
  const dish = dishes[index];

  return (
    <div
      ref={trackRef}
      className={"dsh-trk" + (className ? " " + className : "")}
      style={{ height: "calc(" + height + " * " + (1 + steps * SCROLL_PER_DISH) + ")" }}
    >
      <div
        ref={rootRef}
        className="dsh-root"
        style={{ height }}
        role="region"
        aria-roledescription="carousel"
        aria-label={copy.carouselAria}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <style>
          {(fontSrc
            ? "@font-face{font-family:dsh-face;src:url(" +
              fontSrc +
              ") format('woff2');font-weight:100 900;font-display:swap}"
            : "") + CSS}
        </style>
        {backdrop ? (
          <img className="dsh-bd" src={backdrop} alt="" width={1200} height={900} />
        ) : null}
        {backdrop ? <div className="dsh-dim" /> : null}
        {backdrop ? <div className="dsh-wash" /> : null}

        <div className="dsh-canvas">
          <svg className="dsh-arc" viewBox="0 0 960 520" aria-hidden="true">
            <path ref={arcRef} style={{ opacity: 0.42 }} />
          </svg>

          <div className="dsh-top">
            <button
              type="button"
              className="dsh-btn"
              aria-label={copy.searchAria}
              onClick={onSearchClick}
            >
              {Icon.search}
            </button>
            <button
              type="button"
              className="dsh-btn"
              aria-label={copy.menuAria}
              onClick={onMenuClick}
            >
              {Icon.menu}
            </button>
          </div>

          <div className="dsh-pager" role="tablist" aria-label={copy.carouselAria}>
            {dishes.map((d, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                className="dsh-btn dsh-dot"
                aria-selected={i === index}
                aria-current={i === index ? "true" : undefined}
                aria-label={`${d.title} ${d.subtitle}`}
                onClick={() => go(i)}
              >
                <i />
              </button>
            ))}
          </div>

          <div
            className="dsh-plates"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => (swipe.current = null)}
          >
            {dishes.map((d, i) => (
              <div
                key={i}
                ref={(el) => {
                  orbits.current[i] = el;
                }}
                className="dsh-orbit"
                aria-hidden={i !== index}
              >
                <img
                  src={d.image}
                  alt={d.alt ?? `${d.title} ${d.subtitle}`}
                  width={248}
                  height={248}
                  draggable={false}
                />
              </div>
            ))}
          </div>

          <div className="dsh-head" aria-live="polite">
            {dishes.map((d, i) => (
              <div
                key={i}
                ref={(el) => {
                  heads.current[i] = el;
                }}
                className="dsh-hd"
                aria-hidden={i !== index}
              >
                <p className="dsh-eye">
                  {d.eyebrow ?? `#${i + 1} Destaque na Brasa`}
                </p>
                <h2 style={{ margin: 0, font: "inherit" }}>
                  <span
                    className="dsh-t1"
                    style={{ fontSize: fitSize(d.title.length, 50, 312, 0.64) + "px" }}
                  >
                    {d.title}
                  </span>
                  <span
                    className="dsh-t2"
                    style={{ fontSize: fitSize(d.subtitle.length, 54, 312, 0.8) + "px" }}
                  >
                    {d.subtitle}
                  </span>
                </h2>
              </div>
            ))}
          </div>

          <div className="dsh-acts">
            <button
              type="button"
              className="dsh-btn"
              onClick={() => dish && onPlay?.(dish, index)}
            >
              {Icon.play}
              {copy.playVideo}
            </button>
            <button
              type="button"
              className="dsh-btn dsh-btn-primary"
              onClick={() => dish && onOrder?.(dish, index)}
            >
              {Icon.order}
              {copy.orderFood}
            </button>
          </div>

          <div className="dsh-card">
            <div className="dsh-tabs" role="tablist" aria-label="Detalhes do prato">
              {(["overview", "ingredients"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  className="dsh-btn dsh-tab"
                  aria-selected={tab === t}
                  onClick={() => setTab(t)}
                >
                  {t === "overview" ? copy.overviewTab : copy.ingredientsTab}
                </button>
              ))}
            </div>
            <div className="dsh-bodies">
              {dishes.map((d, i) => (
                <div
                  key={i}
                  ref={(el) => {
                    bodies.current[i] = el;
                  }}
                  className="dsh-body"
                  aria-hidden={i !== index}
                >
                  <div className="dsh-rate">
                    <div className="dsh-badge" style={{ background: d.accent }}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="m12 2.5 2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
                      </svg>
                    </div>
                    <span
                      className="dsh-num"
                      aria-label={`Nota ${d.rating.toFixed(1)} de 5`}
                    >
                      {d.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="dsh-chef">{d.chef}</p>
                  <p className="dsh-kit">{d.kitchen ?? "\u00a0"}</p>
                  {tab === "overview" || !d.ingredients?.length ? (
                    <p className="dsh-desc">{d.description}</p>
                  ) : (
                    <ul className="dsh-ing">
                      {d.ingredients.map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  )}
                  <div className="dsh-react">
                    <button
                      type="button"
                      className="dsh-btn dsh-like"
                      aria-pressed={!!liked[i]}
                      aria-label={`${copy.likeAria}: ${d.likes + (liked[i] ? 1 : 0)} ${copy.likesPlural}`}
                      tabIndex={i === index ? 0 : -1}
                      onClick={() => {
                        setLiked((s) => ({ ...s, [i]: !s[i] }));
                        setDisliked((s) => ({ ...s, [i]: false }));
                      }}
                    >
                      {Icon.up}
                      {d.likes + (liked[i] ? 1 : 0)} {copy.likesPlural}
                    </button>
                    <button
                      type="button"
                      className="dsh-btn dsh-meh"
                      aria-pressed={!!disliked[i]}
                      aria-label={copy.dislikeAria}
                      tabIndex={i === index ? 0 : -1}
                      onClick={() => {
                        setDisliked((s) => ({ ...s, [i]: !s[i] }));
                        setLiked((s) => ({ ...s, [i]: false }));
                      }}
                    >
                      {Icon.down}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="dsh-strip">
            <button
              type="button"
              className="dsh-btn dsh-arrow"
              aria-label={copy.prevAria}
              onClick={() => step(-1)}
            >
              <svg viewBox="0 0 12 16" aria-hidden="true">
                <path d="M11 0v16L0 8z" />
              </svg>
            </button>
            <div className="dsh-win">
              <div
                className="dsh-track"
                style={{ transform: "translateX(" + -start * ITEM + "px)" }}
              >
                {dishes.map((d, i) => (
                  <div key={i} className="dsh-th">
                    <button
                      type="button"
                      className="dsh-btn"
                      aria-current={i === index ? "true" : undefined}
                      onClick={() => go(i)}
                    >
                      <img src={d.image} alt="" width={56} height={56} draggable={false} />
                      <span>{d.label ?? `${d.title} ${d.subtitle}`}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <button
              type="button"
              className="dsh-btn dsh-arrow"
              aria-label={copy.nextAria}
              onClick={() => step(1)}
            >
              <svg viewBox="0 0 12 16" aria-hidden="true">
                <path d="M1 0v16l11-8z" />
              </svg>
            </button>
          </div>
        </div>
        <p className="dsh-sr" aria-live="polite">
          {dish ? `Prato ${index + 1} de ${n}: ${dish.title} ${dish.subtitle}` : ""}
        </p>
      </div>
    </div>
  );
}

export default DishOrbitCarousel;
