"use client";

import * as React from "react";
import { ArrowUpRight, Flame } from "lucide-react";
import { cn } from "../../lib/utils";

/**
 * NotchedProjectCard
 *
 * A card whose cover has a rounded notch cut out of its bottom-right corner,
 * with the action arrow disc nested inside it and filleted edges.
 */
export interface NotchedProjectCardProps {
  href: string;
  title: string;
  description?: string;
  /** cover photograph */
  image: string;
  imageAlt?: string;
  /** subtle highlight pill at the top of the cover, e.g. price */
  badge?: string;
  tags?: string[];
  /** an optional layered foreground screen over the cover photo */
  screen?: { src: string; alt: string; className?: string };
  /** dark wash between photo and screen, 0 to 1 */
  dim?: number;
  monochrome?: boolean;
  /** the colour behind the card; the notch is painted in it */
  surface?: string;
  /** the arrow disc's fill on hover (any CSS colour); defaults to theme primary */
  accent?: string;
  /** the arrow's colour on that fill; contrasts with accent */
  accentForeground?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}

const DISC = 64;
const BLOCK = 80;
const FILLET = 28;

export function NotchedProjectCard({
  href,
  title,
  description,
  image,
  imageAlt = "",
  badge,
  tags = [],
  screen,
  dim = screen ? 0.45 : 0,
  monochrome = false,
  surface = "var(--color-background)",
  accent,
  accentForeground = "#14110b",
  onClick,
  className,
}: NotchedProjectCardProps) {
  const [imgFailed, setImgFailed] = React.useState(false);

  const tone = monochrome
    ? "grayscale transition-[filter,transform] duration-500 group-hover:grayscale-0 group-focus-visible:grayscale-0"
    : "transition-transform duration-500";

  return (
    <a
      href={href}
      onClick={onClick}
      className={cn(
        "group flex flex-col rounded-[28px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className
      )}
    >
      <div className="relative">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-muted">
          {!imgFailed ? (
            <img
              src={image}
              alt={screen ? "" : imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className={cn(
                "absolute inset-0 h-full w-full object-cover",
                tone,
                !screen && "group-hover:scale-[1.04]"
              )}
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#161820] text-[#dfb774]">
              <Flame size={26} aria-hidden="true" />
              <span className="font-serif text-base text-[#fbf1dc]">{title}</span>
            </div>
          )}

          {dim > 0 && (
            <div
              aria-hidden
              className="absolute inset-0"
              style={{ backgroundColor: `rgb(0 0 0 / ${dim})` }}
            />
          )}

          {screen && (
            <img
              src={screen.src}
              alt={screen.alt}
              referrerPolicy="no-referrer"
              className={cn(
                "absolute bottom-0 right-0 w-[82%] origin-bottom-right drop-shadow-[0_18px_40px_rgba(0,0,0,0.5)] group-hover:scale-[1.07]",
                tone,
                screen.className
              )}
            />
          )}

          {badge && (
            <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center pt-4">
              <span className="rounded-full border border-white/35 bg-black/45 px-3 py-1 text-[11px] font-medium tabular-nums text-[#fbf1dc] backdrop-blur-md">
                {badge}
              </span>
            </div>
          )}
        </div>

        {/* Concave corner notch + top-right/bottom-left smooth radial fillets */}
        <div
          aria-hidden
          className="absolute bottom-0 right-0"
          style={{
            width: BLOCK,
            height: BLOCK,
            borderTopLeftRadius: BLOCK - DISC / 2,
            background: surface,
          }}
        />
        {[
          { bottom: BLOCK, right: 0 },
          { bottom: 0, right: BLOCK },
        ].map((pos, i) => (
          <div
            key={i}
            aria-hidden
            className="absolute"
            style={{
              ...pos,
              width: FILLET,
              height: FILLET,
              background: `radial-gradient(circle at top left, transparent ${FILLET - 0.5}px, ${surface} ${FILLET}px)`,
            }}
          />
        ))}

        {/* Arrow disc nested inside notch */}
        <span
          aria-hidden
          className={cn(
            "absolute bottom-0 right-0 flex items-center justify-center rounded-full bg-secondary text-secondary-foreground transition-[background-color,color,transform] duration-300 group-hover:scale-105",
            accent
              ? "group-hover:bg-[var(--card-accent)] group-hover:text-[var(--card-accent-fg)]"
              : "group-hover:bg-primary group-hover:text-primary-foreground"
          )}
          style={
            {
              width: DISC,
              height: DISC,
              "--card-accent": accent,
              "--card-accent-fg": accentForeground,
            } as React.CSSProperties
          }
        >
          <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>

      <h3 className="mt-5 font-serif text-2xl font-semibold tracking-tight text-[#fbf1dc] transition-colors group-hover:text-[#eed4a3]">
        {title}
      </h3>
      {description && (
        <p className="mt-2 text-sm leading-relaxed text-[#9ca0ab]">{description}</p>
      )}
      {tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {tags.map((t, i) => (
            <li
              key={`${t}-${i}`}
              className="rounded-md border border-[#d4a359]/15 bg-secondary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-secondary-foreground"
            >
              {t}
            </li>
          ))}
        </ul>
      )}
    </a>
  );
}

export default NotchedProjectCard;
