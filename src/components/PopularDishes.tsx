import React from 'react';
import { GENERATED_ASSETS } from '../data/menuData';
import { NotchedProjectCard } from './ui/notched-project-card';

const POPULAR_CARDS = [
  {
    id: 'baby-beef',
    href: '/cardapio',
    title: 'Baby Beef Gorgonzola',
    description:
      'Cortes macios preparados na brasa (300g), banhados em creme suave de gorgonzola e acompanhados de batata portuguesa crocante.',
    image: GENERATED_ASSETS.featuredBabyBeef,
    imageAlt: 'Baby Beef fatiado com creme de gorgonzola e batata portuguesa',
    badge: 'R$ 99',
    tags: ['300g na Brasa', 'Mais Pedido'],
  },
  {
    id: 'picanha-brasa',
    href: '/cardapio',
    title: 'Picanha da Brasa',
    description:
      'Corte nobre selado em alta temperatura na grelha de carvão, servido na pedra vulcânica com arroz carreteiro cremoso.',
    image: GENERATED_ASSETS.specialChefPicanha,
    imageAlt: 'Picanha fatiada na pedra vulcânica com arroz carreteiro e acompanhamentos',
    badge: 'R$ 119',
    tags: ['Pedra Vulcânica', 'Mesa do Chef'],
  },
  {
    id: 'cupim-braseiro',
    href: '/cardapio',
    title: 'Cupim do Braseiro',
    description:
      'Cupim casqueirado lentamente sobre brasa viva (300g), finalizado na manteiga de garrafa e servido com batatas douradas.',
    image: GENERATED_ASSETS.featuredCupim,
    imageAlt: 'Cupim do Braseiro finalizado na manteiga com batatas crocantes',
    badge: 'R$ 89',
    tags: ['Cocção Lenta', 'Assinatura'],
  },
];

interface PopularDishesProps {
  onOpenCardapio: () => void;
}

export const PopularDishes: React.FC<PopularDishesProps> = ({ onOpenCardapio }) => {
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
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <header className="mb-10 sm:mb-12">
          <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
            Favoritos da Mesa
          </p>
          <h2
            id="popular-dishes-heading"
            className="font-serif font-semibold text-[clamp(1.85rem,4vw,2.75rem)] leading-[1.12] text-[#eed4a3]"
          >
            Pratos Populares
          </h2>
          <p className="text-sm text-[#9ca0ab] mt-2 max-w-xl">
            Os cortes e porções mais pedidos da casa, preparados no ponto exato sobre a brasa viva.
          </p>
        </header>

        <div className="grid w-full gap-x-6 gap-y-12 min-[700px]:grid-cols-3 lg:gap-x-8">
          {POPULAR_CARDS.map((card) => (
            <NotchedProjectCard
              key={card.id}
              href={card.href}
              title={card.title}
              description={card.description}
              image={card.image}
              imageAlt={card.imageAlt}
              badge={card.badge}
              tags={card.tags}
              monochrome
              surface="#0c0d11"
              accent="#dfb774"
              accentForeground="#14110b"
              onClick={handleCardClick}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
