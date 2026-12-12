"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "../../lib/utils";

const COMPONENT_THEME = {
  "--ease-spring": "cubic-bezier(0.22, 1, 0.36, 1)",
  "--bubble-coral-from": "#ff6a45",
  "--bubble-coral-to": "#e53e22",
  "--bubble-coral-shadow": "rgba(229, 62, 34, 0.28)",
  "--bubble-ember-from": "#d4a359",
  "--bubble-ember-to": "#a6752d",
  "--bubble-ember-shadow": "rgba(212, 163, 89, 0.28)",
  "--bubble-emerald-from": "#10b981",
  "--bubble-emerald-to": "#047857",
  "--bubble-emerald-shadow": "rgba(4, 120, 87, 0.26)",
  "--bubble-violet-from": "#8b5cf6",
  "--bubble-violet-to": "#6d28d9",
  "--bubble-violet-shadow": "rgba(109, 40, 217, 0.28)",
} as React.CSSProperties;

const sectionVariants = cva(
  "relative mx-auto w-full max-w-[700px] select-none text-foreground antialiased",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        card: "rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-sm",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

const bubbleVariants = cva(
  "relative rounded-[18px] px-4 py-2.5 text-[12px] font-semibold leading-[1.4] tracking-[-0.01em] transition-shadow duration-300",
  {
    variants: {
      bubbleTone: {
        coral:
          "text-white shadow-[0_12px_26px_-6px_var(--bubble-coral-shadow),inset_0_1px_0_rgba(255,255,255,0.32)] [background:linear-gradient(180deg,var(--bubble-coral-from)_0%,var(--bubble-coral-to)_100%)]",
        ember:
          "text-[#14110b] shadow-[0_12px_26px_-6px_var(--bubble-ember-shadow),inset_0_1px_0_rgba(255,255,255,0.38)] [background:linear-gradient(180deg,var(--bubble-ember-from)_0%,var(--bubble-ember-to)_100%)]",
        emerald:
          "text-white shadow-[0_12px_26px_-6px_var(--bubble-emerald-shadow),inset_0_1px_0_rgba(255,255,255,0.28)] [background:linear-gradient(180deg,var(--bubble-emerald-from)_0%,var(--bubble-emerald-to)_100%)]",
        violet:
          "text-white shadow-[0_12px_26px_-6px_var(--bubble-violet-shadow),inset_0_1px_0_rgba(255,255,255,0.28)] [background:linear-gradient(180deg,var(--bubble-violet-from)_0%,var(--bubble-violet-to)_100%)]",
        primary:
          "bg-primary text-primary-foreground shadow-md ring-1 ring-border/20",
        surface: "bg-card text-card-foreground border border-border shadow-sm",
      },
    },
    defaultVariants: {
      bubbleTone: "coral",
    },
  }
);

export interface TestimonialBubbleItem {
  id: string;
  name: string;
  initials: string;
  avatar?: string;
  message: string;
  /** Desktop top offset in px inside the 445px canvas */
  top: number;
  /** Desktop left offset in px (supports negative overhang) */
  left?: number;
  /** Desktop right offset in px (supports negative overhang) */
  right?: number;
  /** Rotation angle in degrees */
  rotate: number;
  /** Maximum width of the message bubble in px */
  maxWidth?: number;
  /** Resting opacity (lower bubbles fade into the bottom mist until hovered) */
  restOpacity?: number;
  /** Resting z-index relative to the z-10 bottom mist overlay */
  restZIndex?: number;
  /** Subtle ambient float duration in seconds */
  floatDuration?: number;
}

export const DEFAULT_BRASEIRO_BUBBLES: TestimonialBubbleItem[] = [
  {
    id: "mariana",
    name: "Mariana",
    initials: "MR",
    message:
      "A picanha na pedra vulcânica no ponto exato e o Arroz São Pedro com nata são simplesmente imperdíveis.",
    top: 14,
    left: -24,
    rotate: -6.5,
    maxWidth: 222,
    restOpacity: 1,
    restZIndex: 15,
    floatDuration: 5.4,
  },
  {
    id: "rafael",
    name: "Rafael",
    initials: "RD",
    message:
      "Almoço executivo impecável no Centro de Petrópolis e chopp sempre trincando na temperatura certa.",
    top: 18,
    right: -22,
    rotate: 9.5,
    maxWidth: 228,
    restOpacity: 1,
    restZIndex: 15,
    floatDuration: 6.2,
  },
  {
    id: "camila",
    name: "Camila",
    initials: "CA",
    message:
      "Cardápio kids caprichado, espaço para as crianças no pula-pula e drinks autorais excelentes.",
    top: 126,
    left: 112,
    rotate: 8.5,
    maxWidth: 224,
    restOpacity: 0.98,
    restZIndex: 14,
    floatDuration: 5.8,
  },
  {
    id: "lucas",
    name: "Lucas",
    initials: "LF",
    message:
      "O cupim casqueirado na manteiga de garrafa virou parada obrigatória no fim de semana.",
    top: 174,
    right: -18,
    rotate: 0,
    maxWidth: 220,
    restOpacity: 0.94,
    restZIndex: 13,
    floatDuration: 6.6,
  },
  {
    id: "beatriz",
    name: "Beatriz",
    initials: "BM",
    message:
      "Pão de alho com parmesão na brasa e provoleta com melado para abrir o apetite antes dos cortes.",
    top: 206,
    left: -28,
    rotate: -5.5,
    maxWidth: 234,
    restOpacity: 0.78,
    restZIndex: 8,
    floatDuration: 5.9,
  },
  {
    id: "thiago",
    name: "Thiago",
    initials: "TP",
    message:
      "Carta de vinhos muito bem selecionada e atendimento atencioso do começo ao pudim da sobremesa.",
    top: 250,
    left: 332,
    rotate: 0,
    maxWidth: 236,
    restOpacity: 0.68,
    restZIndex: 7,
    floatDuration: 6.4,
  },
  {
    id: "gabriela",
    name: "Gabriela",
    initials: "GS",
    message:
      "Ambiente acolhedor, iluminação linda à noite e carnes preparadas na brasa viva com muita técnica.",
    top: 344,
    left: 16,
    rotate: 15.5,
    maxWidth: 222,
    restOpacity: 0.42,
    restZIndex: 5,
    floatDuration: 5.5,
  },
  {
    id: "vinicius",
    name: "Vinícius",
    initials: "VC",
    message:
      "Melhor experiência de brasa no Centro Histórico — saímos sempre planejando a próxima reserva.",
    top: 380,
    right: -10,
    rotate: -8.5,
    maxWidth: 224,
    restOpacity: 0.36,
    restZIndex: 5,
    floatDuration: 6.1,
  },
];

export interface PainPointTestimonialsProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof sectionVariants>,
    VariantProps<typeof bubbleVariants> {
  asChild?: boolean;
  /** Top banner question */
  heading?: string;
  /** Bottom card main reassurance heading */
  ctaHeading?: string;
  /** Subheading above the CTA button */
  ctaSubheading?: string;
  /** Primary button label */
  ctaLabel?: string;
  /** Click handler (opens reservation modal in Braseiro) */
  onCtaClick?: () => void;
  /** Array of scattered review messages */
  items?: TestimonialBubbleItem[];
  /** Renders subtle 3-column architectural hairline extensions top & bottom */
  showGridExtensions?: boolean;
}

function AvatarBadge({
  name,
  initials,
  src,
}: {
  name: string;
  initials: string;
  src?: string;
}) {
  const [imgError, setImgError] = React.useState(false);

  return (
    <div className="flex shrink-0 flex-col items-center">
      <div className="relative flex h-[36px] w-[36px] items-center justify-center overflow-hidden rounded-full border border-[#d4a359]/55 bg-[#161820] shadow-xs">
        {src && !imgError ? (
          <img
            src={src}
            alt={name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="font-serif text-[13px] font-semibold tracking-wide text-[#eed4a3]">
            {initials}
          </span>
        )}
      </div>
      <span className="mt-1 text-[10px] font-semibold leading-none text-[#9ca0ab]">
        {name}
      </span>
    </div>
  );
}

const PainPointTestimonials = React.forwardRef<
  HTMLElement,
  PainPointTestimonialsProps
>(
  (
    {
      className,
      variant,
      bubbleTone = "coral",
      asChild = false,
      style,
      heading = "Quem visita a nossa mesa recomenda",
      ctaHeading = "Sua mesa na brasa espera por você",
      ctaSubheading = "Reserve no Salão Principal, na Mesa do Chef ou próximo à Área Kids no Centro Histórico de Petrópolis.",
      ctaLabel = "Reservar Sua Mesa",
      onCtaClick,
      items = DEFAULT_BRASEIRO_BUBBLES,
      showGridExtensions = true,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "section";
    const shouldReduceMotion = useReducedMotion();
    const [activeId, setActiveId] = React.useState<string | null>(null);

    return (
      <Comp
        ref={ref}
        aria-label={heading}
        className={cn(sectionVariants({ variant }), className)}
        style={{ ...COMPONENT_THEME, ...style }}
        {...props}
      >
        {/* Optional Top 3-Column Architectural Grid Lead-In */}
        {showGridExtensions && (
          <div
            aria-hidden="true"
            className="grid h-7 w-full grid-cols-3 divide-x divide-border/70 border-x border-border/70 [mask-image:linear-gradient(to_bottom,transparent,black)]"
          >
            <div />
            <div />
            <div />
          </div>
        )}

        {/* Top Question Header Band */}
        <div className="relative z-20 border border-border/80 bg-[#0a0b0e] px-6 py-5 text-center">
          <p className="mb-1.5 text-[11px] uppercase tracking-[0.2em] text-[#dfb774]">
            Avaliações Reais · Petrópolis
          </p>
          <h2 className="font-serif text-[26px] font-semibold tracking-[0.005em] text-[#eed4a3] sm:text-[32px]">
            {heading}
          </h2>
        </div>

        {/* Middle Scattered Chat Field over 3-Column Hairline Grid */}
        <div className="relative sm:mx-[-44px] overflow-hidden sm:px-[44px]">
          <div className="relative w-full border-x border-border/70 bg-[#0a0b0e]">
            {/* 3-Column Architectural Grid Backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid grid-cols-3 divide-x divide-border/70"
            >
              <div />
              <div />
              <div />
            </div>

            {/* Desktop & Tablet 1:1 Scattered Tilted Canvas */}
            <div className="relative hidden h-[445px] w-full sm:block">
              {items.map((item, index) => {
                const isActive = activeId === item.id;
                const restOpacity = item.restOpacity ?? 1;
                const restZIndex = item.restZIndex ?? 12;

                return (
                  <motion.div
                    key={item.id}
                    tabIndex={0}
                    role="article"
                    aria-label={`Depoimento de ${item.name}: ${item.message}`}
                    onMouseEnter={() => setActiveId(item.id)}
                    onMouseLeave={() => setActiveId(null)}
                    onFocus={() => setActiveId(item.id)}
                    onBlur={() => setActiveId(null)}
                    initial={
                      shouldReduceMotion
                        ? { opacity: restOpacity, rotate: item.rotate }
                        : {
                            opacity: 0,
                            y: 22,
                            scale: 0.95,
                            rotate: item.rotate * 1.25,
                          }
                    }
                    whileInView={{
                      opacity: isActive ? 1 : restOpacity,
                      y: 0,
                      scale: isActive ? 1.035 : 1,
                      rotate: isActive ? item.rotate * 0.45 : item.rotate,
                    }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{
                      duration: 0.55,
                      delay: isActive ? 0 : index * 0.055,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      top: `${item.top}px`,
                      ...(item.left !== undefined ? { left: `${item.left}px` } : {}),
                      ...(item.right !== undefined ? { right: `${item.right}px` } : {}),
                      zIndex: isActive ? 30 : restZIndex,
                    }}
                    className="group absolute cursor-default rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <motion.div
                      animate={
                        shouldReduceMotion || isActive
                          ? { y: 0 }
                          : { y: [0, -4, 0] }
                      }
                      transition={{
                        duration: item.floatDuration ?? 5.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: index * 0.3,
                      }}
                      className="flex items-start gap-2.5"
                    >
                      <AvatarBadge
                        name={item.name}
                        initials={item.initials}
                        src={item.avatar}
                      />
                      <div
                        style={{ maxWidth: `${item.maxWidth ?? 225}px` }}
                        className={cn(
                          bubbleVariants({ bubbleTone }),
                          isActive && "shadow-lg"
                        )}
                      >
                        {item.message}
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>

            {/* Mobile Responsive Tilted Stream (< 640px) */}
            <div className="relative flex flex-col gap-4 px-4 py-7 sm:hidden">
              {items.slice(0, 6).map((item, index) => {
                const mobileTilt =
                  index % 2 === 0
                    ? Math.max(-4, Math.min(4, item.rotate))
                    : Math.max(-4, Math.min(4, item.rotate || 2.5));

                return (
                  <motion.div
                    key={item.id}
                    initial={
                      shouldReduceMotion
                        ? { opacity: item.restOpacity ?? 1 }
                        : { opacity: 0, y: 14 }
                    }
                    whileInView={{ opacity: item.restOpacity ?? 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: index * 0.05 }}
                    style={{
                      transform: `rotate(${mobileTilt}deg)`,
                      zIndex: item.restZIndex ?? 12,
                    }}
                    className={cn(
                      "flex items-start gap-2.5",
                      index % 2 === 1 ? "self-end" : "self-start"
                    )}
                  >
                    <AvatarBadge
                      name={item.name}
                      initials={item.initials}
                      src={item.avatar}
                    />
                    <div
                      className={cn(
                        bubbleVariants({ bubbleTone }),
                        "max-w-[235px]"
                      )}
                    >
                      {item.message}
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Bottom Atmospheric Mist Fade */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44 bg-gradient-to-t from-[#0a0b0e] via-[#0a0b0e]/85 to-transparent"
            />
          </div>
        </div>

        {/* Bottom Reassurance & CTA Band */}
        <div className="relative z-20 border border-border/80 bg-[#0a0b0e] px-6 py-9 text-center">
          <h3 className="font-serif text-[25px] font-semibold tracking-[0.005em] text-[#fbf1dc] sm:text-[30px]">
            {ctaHeading}
          </h3>
          {ctaSubheading && (
            <p className="mx-auto mt-2 max-w-[460px] text-[13px] font-normal leading-relaxed text-[#9ca0ab] sm:text-[13.5px]">
              {ctaSubheading}
            </p>
          )}

          {ctaLabel && (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={onCtaClick}
                className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#e53e22] px-6 py-2.5 text-[13px] font-bold text-white shadow-[0_10px_24px_-6px_rgba(229,62,34,0.45)] transition-all duration-200 hover:bg-[#d4351a] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0b0e] whitespace-nowrap"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          )}
        </div>

        {/* Optional Bottom 3-Column Architectural Grid Lead-Out */}
        {showGridExtensions && (
          <div
            aria-hidden="true"
            className="grid h-7 w-full grid-cols-3 divide-x divide-border/70 border-x border-border/70 [mask-image:linear-gradient(to_top,transparent,black)]"
          >
            <div />
            <div />
            <div />
          </div>
        )}
      </Comp>
    );
  }
);

PainPointTestimonials.displayName = "PainPointTestimonials";

export { PainPointTestimonials, sectionVariants, bubbleVariants };
