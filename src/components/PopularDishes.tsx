import React, { useState } from 'react';
import { Flame, Sparkles, UtensilsCrossed } from 'lucide-react';
import { FEATURED_STARTERS } from '../data/menuData';
import RevealOnScroll from './reactbits/RevealOnScroll';

const PopularBadge: React.FC<{ kind: 'popular' | 'signature' | 'chef' }> = ({
  kind,
}) => {
  const label = {
    popular: 'Popular',
    signature: 'Assinatura',
    chef: 'Sugestão do Chef',
  }[kind];
  return (
    <span className="absolute top-3 left-3 z-20 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-[#14110b] bg-[#f6deb0] shadow-sm">
      {label}
    </span>
  );
};

const DishEmblem: React.FC<{ kind: 'burger' | 'carreteiro' | 'pudim' | 'chopp' }> = ({
  kind,
}) => {
  switch (kind) {
    case 'burger':
      return <Flame size={18} className="text-[#eed4a3]" aria-hidden="true" />;
    case 'carreteiro':
      return <UtensilsCrossed size={18} className="text-[#eed4a3]" aria-hidden="true" />;
    case 'pudim':
      return <Sparkles size={18} className="text-[#eed4a3]" aria-hidden="true" />;
    case 'chopp':
      return <Flame size={18} className="text-[#eed4a3]" aria-hidden="true" />;
  }
};

export const PopularDishes: React.FC = () => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const badges: Record<string, 'popular' | 'signature' | 'chef'> = {
    'baby-beef-gorgonzola': 'popular',
    'cupim-braseiro': 'signature',
    'pao-de-alho': 'chef',
  };

  return (
    <section
      id="popular-dishes"
      className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-[#0c0d11]"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 mb-12">
          <div className="flex-1 min-w-0">
            <RevealOnScroll direction="up" distance={18} duration={0.4}>
              <h2 className="font-serif font-semibold text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
                Pratos Populares
              </h2>
            </RevealOnScroll>
            <p className="text-sm text-[#888b96] mt-2">
              Os mais pedidos da casa, preparados na brasa no ponto exato.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURED_STARTERS.map((item, idx) => {
            const badge = badges[item.id];
            return (
              <RevealOnScroll
                key={item.id}
                direction="up"
                distance={16}
                duration={0.4}
                delay={idx * 50}
              >
                <article className="group relative rounded-2xl border border-[#d4a359]/20 bg-[#14161e]/80 overflow-hidden hover:border-[#d4a359]/50 transition-[border-color,box-shadow] duration-200 h-full">
                  <div className="relative h-[180px] overflow-hidden">
                    {!failedImages[item.id] ? (
                      <img
                        src={item.image}
                        alt={item.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="hover-img-scale w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#161820] text-[#dfb774]">
                        <Flame size={24} />
                      </div>
                    )}
                    {badge && <PopularBadge kind={badge} />}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0c0d11]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    />
                  </div>
                  <div className="p-4 pt-3">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <h3 className="text-sm font-medium text-[#fbf1dc] group-hover:text-[#eed4a3] transition-colors duration-200 leading-snug">
                        {item.title}
                      </h3>
                      <span className="text-xs font-bold text-[#dfb774] tabular-nums shrink-0">
                        {item.price}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-[#dfb774]" aria-label="5 estrelas">
                      ★★★★★
                    </div>
                    <p className="text-xs text-[#888b96] mt-1.5 line-clamp-2">
                      {item.description}
                    </p>
                    <div className="mt-3 flex items-center gap-2 pt-2 border-t border-white/5">
                      <DishEmblem kind="burger" />
                      <span className="text-xs text-[#b7bac4]">
                        {item.description.split(' ').slice(0, 4).join(' ')}…
                      </span>
                    </div>
                  </div>
                </article>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
};
