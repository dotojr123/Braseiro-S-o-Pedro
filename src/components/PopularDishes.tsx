import React, { useState } from 'react';
import { Flame } from 'lucide-react';
import { GENERATED_ASSETS } from '../data/menuData';

const POPULAR_CARDS = [
  {
    id: 'baby-beef',
    href: '/cardapio',
    title: 'Baby Beef Gorgonzola',
    description:
      'Cortes macios preparados na brasa (300g), banhados em creme suave de gorgonzola e acompanhados de batata portuguesa crocante.',
    image: GENERATED_ASSETS.featuredBabyBeef,
    imageAlt: 'Baby Beef fatiado com creme de gorgonzola e batata portuguesa',
    price: 'R$ 99',
  },
  {
    id: 'picanha-brasa',
    href: '/cardapio',
    title: 'Picanha da Brasa',
    description:
      'Corte nobre selado em alta temperatura na grelha de carvão, servido na pedra vulcânica com arroz carreteiro cremoso.',
    image: GENERATED_ASSETS.specialChefPicanha,
    imageAlt: 'Picanha fatiada na pedra vulcânica com arroz carreteiro e acompanhamentos',
    price: 'R$ 119',
  },
  {
    id: 'cupim-braseiro',
    href: '/cardapio',
    title: 'Cupim do Braseiro',
    description:
      'Cupim casqueirado lentamente sobre brasa viva (300g), finalizado na manteiga de garrafa e servido com batatas douradas.',
    image: GENERATED_ASSETS.featuredCupim,
    imageAlt: 'Cupim do Braseiro finalizado na manteiga com batatas crocantes',
    price: 'R$ 89',
  },
];

interface PopularDishesProps {
  onOpenCardapio: () => void;
}

export const PopularDishes: React.FC<PopularDishesProps> = ({ onOpenCardapio }) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleCardClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onOpenCardapio();
  };

  return (
    <section
      id="popular-dishes"
      aria-labelledby="popular-dishes-heading"
      className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-[#0c0d11]"
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <header className="text-center mb-10 sm:mb-14">
          <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
            Favoritos da Mesa
          </p>
          <h2
            id="popular-dishes-heading"
            className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]"
          >
            Pratos Populares
          </h2>
          <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
          <p className="text-sm text-[#9ca0ab] mt-3.5 max-w-xl mx-auto">
            Os cortes e porções mais pedidos da casa, preparados no ponto exato sobre a brasa viva.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {POPULAR_CARDS.map((card) => (
            <a
              key={card.id}
              href={card.href}
              onClick={handleCardClick}
              className="group rounded-[18px] border border-[#d4a359]/25 bg-gradient-to-b from-[#171921] to-[#11131a] p-3.5 pb-6 flex flex-col shadow-[0_18px_46px_rgba(0,0,0,0.45)] transition-colors duration-200 hover:border-[#d4a359]/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#dfb774]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d11]"
            >
              <div className="relative h-[220px] shrink-0 mb-5">
                <div className="w-full h-full rounded-[14px] overflow-hidden bg-[#0d0e12] border border-white/5">
                  {!failedImages[card.id] ? (
                    <img
                      src={card.image}
                      alt={card.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [card.id]: true }))
                      }
                      className="hover-img-scale w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#161820] text-[#dfb774]">
                      <Flame size={28} aria-hidden="true" />
                      <span className="font-serif text-base text-[#fbf1dc]">
                        {card.title}
                      </span>
                    </div>
                  )}
                </div>
                <span className="absolute right-3 -bottom-3.5 z-10 px-3.5 py-1.5 rounded-full bg-gradient-to-br from-[#f7dfaf] to-[#d39f4e] text-[#14110b] text-sm font-bold tabular-nums shadow-[0_6px_18px_rgba(0,0,0,0.55)]">
                  {card.price}
                </span>
              </div>

              <div className="px-1.5 flex-1">
                <h3 className="text-[1.04rem] font-medium text-[#f5efe6] leading-snug mb-2">
                  {card.title}
                </h3>
                <p className="text-[0.85rem] font-light text-[#888b96] leading-relaxed">
                  {card.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
