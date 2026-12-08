import React, { useState } from 'react';
import { Flame, Sparkles, UtensilsCrossed } from 'lucide-react';
import { FEATURED_STARTERS } from '../data/menuData';
import FoldText from './reactbits/FoldText';
import RevealOnScroll from './reactbits/RevealOnScroll';

type PopularDish = (typeof FEATURED_STARTERS)[number];

const PopularBadge: React.FC<{ kind: 'popular' | 'signature' | 'chef' }> = ({
  kind,
}) => {
  const label = {
    popular: 'Popular',
    signature: 'Assinatura',
    chef: 'Sugestão do Chef',
  }[kind];
  const color = {
    popular: '#eed4a3',
    signature: '#dfb774',
    chef: '#c99748',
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
      return <Flame size={20} className="text-[#eed4a3]" />;
    case 'carreteiro':
      return <UtensilsCrossed size={20} className="text-[#eed4a3]" />;
    case 'pudim':
      return <Sparkles size={20} className="text-[#eed4a3]" />;
    case 'chopp':
      return <Flame size={20} className="text-[#eed4a3]" />;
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
            <RevealOnScroll direction="up" distance={30} duration={0.8} delay={60}>
              <FoldText
                text="Pratos Populares"
                splitBy="word"
                hinge="top"
                foldStyle="paper"
                duration={0.6}
                stagger={0.03}
                foldAngle={90}
                creaseShading={0.5}
                trigger="scroll"
                hoverRefold={true}
                refoldRadius={130}
                refoldAngle={34}
                fontSize="clamp(1.75rem,4vw,2.5rem)"
                fontWeight={600}
                color="#eed4a3"
                className="font-serif !tracking-[0.005em] !leading-[1.15]"
              />
            </RevealOnScroll>
            <p className="text-sm text-[#888b96] mt-2">
              Os mais pedidos da casa, preparados na brasa no ponto exato.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_STARTERS.map((item, idx) => {
            const badge = badges[item.id];
            return (
              <article
                key={item.id}
                className="group relative rounded-2xl border border-[#d4a359]/20 bg-[#14161e]/80 overflow-hidden hover:border-[#d4a359]/50 transition-all duration-300"
              >
                <RevealOnScroll
                  direction="up"
                  distance={20}
                  duration={0.6}
                  delay={idx * 80 + 100}
                >
                  <div className="relative h-[160px] overflow-hidden">
                    {!failedImages[item.id] ? (
                      <img
                        src={item.image}
                        alt={item.alt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#161820] text-[#dfb774]">
                        <Flame size={24} />
                      </div>
                    )}
                    {badge && <PopularBadge kind={badge} />}
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#0c0d11]/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    />
                  </div>
                  <div className="p-4 pt-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <h3 className="text-sm font-medium text-[#fbf1dc] group-hover:text-[#eed4a3] transition-colors leading-snug">
                        {item.title}
                      </h3>
                      <span className="text-xs font-bold text-[#dfb774] tabular-nums">
                        {item.price}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] text-[#dfb774]">
                      ★★★★★
                    </div>
                    <p className="text-xs text-[#888b96] mt-1.5 line-clamp-2">
                      {item.description}
                    </p>
                    <div className="mt-3 flex items-center gap-2 pt-2 border-t border-white/5">
                      <DishEmblem kind={'burger'} />
                      <span className="text-xs text-[#b7bac4]">
                        {item.description.split(' ').slice(0, 4).join(' ')}…
                      </span>
                    </div>
                  </div>
                </RevealOnScroll>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
