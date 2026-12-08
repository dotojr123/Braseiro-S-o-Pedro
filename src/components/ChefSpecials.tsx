import React, { useState } from 'react';
import { Flame, Sparkles, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { GENERATED_ASSETS } from '../data/menuData';
import RevealOnScroll from './reactbits/RevealOnScroll';

interface SpecialDish {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  alt: string;
  price?: string;
  badge?: 'signature' | 'chef' | 'ocean';
}

interface ChefSpecialsProps {
  onOpenReserveWithDish?: (notes: string) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const SPECIAL_DISHES: SpecialDish[] = [
  {
    id: 'grand-seafood-platter',
    title: 'The Grand Seafood Platter',
    subtitle: "Ocean's Finest Selection",
    description:
      'Lagosta, camarão, vieira e polvo grelhados na brasa, servidos com molho de manteiga de ervas e limão siciliano.',
    image: GENERATED_ASSETS.featuredBabyBeef,
    alt: 'Grand Seafood Platter com lagosta, camarão e vieira',
    price: 'R$ 240',
    badge: 'signature',
  },
  {
    id: 'signature-omakase',
    title: 'Signature Omakase',
    subtitle: "Chef's Artistic Vision",
    description:
      'Sequência de 8 peças selecionadas pelo chef, com peixes frescos do dia e arroz temperado com vinagre de arroz.',
    image: GENERATED_ASSETS.featuredCupim,
    alt: 'Signature Omakase com 8 peças de sushi',
    price: 'R$ 180',
    badge: 'chef',
  },
  {
    id: 'seafood-tower',
    title: 'Seafood Tower',
    subtitle: 'Ocean Platter',
    description:
      'Ostras, vieiras, lagosta e camarão sobre gelo, com molhos mignonette e de pimenta.',
    image: GENERATED_ASSETS.heroSteak,
    alt: 'Seafood Tower com ostras e frutos do mar',
    price: 'R$ 260',
    badge: 'ocean',
  },
];

const Badge: React.FC<{ kind: NonNullable<SpecialDish['badge']> }> = ({ kind }) => {
  const label = {
    signature: 'Assinatura',
    chef: 'Sugestão do Chef',
    ocean: 'Oceano',
  }[kind];
  return (
    <span className="absolute top-3 left-3 z-20 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-[#14110b] bg-[#f6deb0] shadow-sm">
      {label}
    </span>
  );
};

export const ChefSpecials: React.FC<ChefSpecialsProps> = ({ onOpenReserveWithDish }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const active = SPECIAL_DISHES[selectedIndex];

  return (
    <section id="chef-specials" className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-[#0c0d11]">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: text + selection */}
          <div className="lg:col-span-5 space-y-6">
            <RevealOnScroll direction="up" distance={18} duration={0.4}>
              <h2 className="font-serif font-semibold text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
                Chef&apos;s Specials
              </h2>
            </RevealOnScroll>

            <div className="space-y-3">
              {SPECIAL_DISHES.map((dish, idx) => (
                <button
                  key={dish.id}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  aria-pressed={selectedIndex === idx}
                  className={`press-scale w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl border ${
                    selectedIndex === idx
                      ? 'border-[#d4a359]/50 bg-[#14161e]/60 text-[#fbf1dc] shadow-[0_0_0_1px_rgba(212,163,89,0.25)]'
                      : 'border-[#d4a359]/15 bg-transparent text-[#888b96] hover:border-[#d4a359]/40 hover:text-[#eed4a3]'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full border border-[#d4a359]/30 flex items-center justify-center shrink-0">
                    <Star size={12} className={selectedIndex === idx ? 'text-[#d4a359]' : 'text-transparent'} />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[#fbf1dc]">{dish.title}</div>
                    <div className="text-[10px] text-[#888b96]">{dish.subtitle}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right: featured dish */}
          <div className="lg:col-span-7 relative">
            <RevealOnScroll direction="up" distance={18} duration={0.4} delay={60}>
              <div className="relative h-[520px] lg:h-[640px] rounded-2xl overflow-hidden border border-[#d4a359]/20 group">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0.25 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.2, ease: EASE_OUT }}
                    className="w-full h-full"
                  >
                    {!failedImages[active.id] ? (
                      <img
                        src={active.image}
                        alt={active.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [active.id]: true }))
                        }
                        className="hover-img-scale w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#161820] text-[#dfb774]">
                        <Flame size={40} />
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
                {active.badge && <Badge kind={active.badge} />}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d11]/95 via-[#0c0d11]/25 to-transparent flex flex-col justify-end p-8 sm:p-12 pointer-events-none">
                  <div className="pointer-events-auto">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles size={16} className="text-[#dfb774]" />
                      <span className="text-xs font-bold uppercase tracking-wider text-[#dfb774]">
                        {active.badge === 'signature'
                          ? 'Prato de assinatura'
                          : active.badge === 'chef'
                            ? 'Sugestão do chef'
                            : 'Seleção do oceano'}
                      </span>
                    </div>
                    <h3 className="font-serif text-[clamp(1.75rem,3vw,2.5rem)] font-medium text-[#fbf1dc] leading-tight mb-3">
                      {active.title}
                    </h3>
                    <p className="text-sm text-[#b7bac4] leading-relaxed mb-5 max-w-[45ch]">
                      {active.description}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="font-serif text-2xl font-bold text-[#eed4a3] tabular-nums">
                        {active.price}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenReserveWithDish?.(
                            `Sugestão Especial: ${active.title} (${active.price})`
                          )
                        }
                        className="press-scale ml-6 inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#d4a359]/40 text-xs font-medium text-[#eed4a3] hover:bg-[#d4a359]/15"
                      >
                        Reservar este prato
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
};
