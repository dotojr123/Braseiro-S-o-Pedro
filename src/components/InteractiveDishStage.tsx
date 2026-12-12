import React, { useEffect, useState } from 'react';
import { CalendarCheck, X } from 'lucide-react';
import { GENERATED_ASSETS } from '../data/menuData';
import { DishOrbitCarousel, type Dish } from './ui/dish-orbit-carousel';

interface InteractiveDishStageProps {
  onOpenReserveWithNotes: (notes: string) => void;
  onOpenCardapio: () => void;
}

const BRASEIRO_ORBIT_DISHES: Dish[] = [
  {
    title: 'Picanha',
    subtitle: 'Da Brasa',
    label: 'Picanha da Brasa',
    eyebrow: '#1 Mais pedido · R$ 119',
    image: GENERATED_ASSETS.specialChefPicanha,
    alt: 'Picanha fatiada na pedra vulcânica com arroz carreteiro e acompanhamentos',
    rating: 5.0,
    chef: 'Mesa do Chef',
    kitchen: 'Braseiro São Pedro · Petrópolis',
    description:
      'Corte nobre selado em alta temperatura na grelha de carvão, fatiado na pedra vulcânica com suculência preservada.',
    likes: 142,
    ingredients: ['Picanha 300g', 'Arroz São Pedro', 'Flor de Sal', 'Alecrim'],
    accent: '#b65132',
    priceLabel: 'R$ 119',
    videoSrc: '/assets/aistudio/v_deo_cinematogr_fico_2dc960fc_a14c287e.mp4',
  },
  {
    title: 'Baby Beef',
    subtitle: 'Gorgonzola',
    label: 'Baby Beef Gorgonzola',
    eyebrow: '#2 Clássico da serra · R$ 99',
    image: GENERATED_ASSETS.featuredBabyBeef,
    alt: 'Baby Beef fatiado com creme de gorgonzola e batata portuguesa',
    rating: 4.9,
    chef: 'Cozinha na Brasa',
    kitchen: 'Centro Histórico · Petrópolis',
    description:
      'Tiras macias de Baby Beef grelhadas na brasa (300g), banhadas em creme de gorgonzola suave com batata portuguesa crocante.',
    likes: 98,
    ingredients: ['Baby Beef 300g', 'Creme Gorgonzola', 'Batata Portuguesa', 'Tomilho'],
    accent: '#9a6829',
    priceLabel: 'R$ 99',
    videoSrc: '/assets/aistudio/4bf0a79f77afec1feb102d287533de35_a2932fa7.mp4',
  },
  {
    title: 'Cupim do',
    subtitle: 'Braseiro',
    label: 'Cupim do Braseiro',
    eyebrow: '#3 Cocção lenta · R$ 89',
    image: GENERATED_ASSETS.featuredCupim,
    alt: 'Cupim do Braseiro finalizado na manteiga com batatas crocantes',
    rating: 4.9,
    chef: 'Brasa Viva',
    kitchen: 'Braseiro São Pedro · Petrópolis',
    description:
      'Cupim casqueirado lentamente sobre brasa viva, finalizado na manteiga de garrafa e servido com batatas douradas.',
    likes: 116,
    ingredients: ['Cupim 300g', 'Manteiga de Garrafa', 'Batatas Douradas', 'Flor de Sal'],
    accent: '#8c3b2b',
    priceLabel: 'R$ 89',
    videoSrc: '/assets/aistudio/v_deo_cinematogr_fico_2dc960fc_a14c287e.mp4',
  },
  {
    title: 'Bife de',
    subtitle: 'Chorizo',
    label: 'Bife de Chorizo',
    eyebrow: '#4 Corte argentino · R$ 99',
    image: GENERATED_ASSETS.heroSteak,
    alt: 'Corte nobre de Chorizo na tábua de madeira com alecrim e flor de sal',
    rating: 4.9,
    chef: 'Grelha de Carvão',
    kitchen: 'Centro Histórico · Petrópolis',
    description:
      'Contrafilé argentino espesso com marmorização equilibrada, crosta caramelizada no fogo alto e ramo de alecrim fresco.',
    likes: 84,
    ingredients: ['Chorizo 300g', 'Chimichurri', 'Alecrim na Brasa', 'Alho Assado'],
    accent: '#a85c2a',
    priceLabel: 'R$ 99',
    videoSrc: '/assets/aistudio/4bf0a79f77afec1feb102d287533de35_a2932fa7.mp4',
  },
  {
    title: 'Pão de Alho',
    subtitle: 'Parmesão',
    label: 'Pão de Alho',
    eyebrow: '#5 Entrada artesanal · R$ 22',
    image: GENERATED_ASSETS.featuredPaoAlho,
    alt: 'Pão de alho artesanal gratinado com parmesão na brasa',
    rating: 5.0,
    chef: 'Forno & Brasa',
    kitchen: 'Braseiro São Pedro · Petrópolis',
    description:
      'Pão artesanal recheado com creme de alho assado e gratinado diretamente sobre a brasa com queijo parmesão curado.',
    likes: 164,
    ingredients: ['Pão Artesanal', 'Creme de Alho', 'Parmesão Curado', 'Ervas Finas'],
    accent: '#b2732c',
    priceLabel: 'R$ 22',
    videoSrc: '/assets/aistudio/v_deo_cinematogr_fico_2dc960fc_a14c287e.mp4',
  },
];

export const InteractiveDishStage: React.FC<InteractiveDishStageProps> = ({
  onOpenReserveWithNotes,
  onOpenCardapio,
}) => {
  const [videoDish, setVideoDish] = useState<Dish | null>(null);

  useEffect(() => {
    if (!videoDish) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVideoDish(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [videoDish]);

  return (
    <section
      id="degustacao"
      className="scroll-mt-20 relative bg-[#0c0d11] border-t border-[#d4a359]/10"
      aria-label="Degustação na Brasa"
    >
      <DishOrbitCarousel
        dishes={BRASEIRO_ORBIT_DISHES}
        backdrop={GENERATED_ASSETS.galleryDiningSalao}
        loop={false}
        onPlay={(dish) => setVideoDish(dish)}
        onOrder={(dish) =>
          onOpenReserveWithNotes(
            `Preferência gastronômica: ${dish.title} ${dish.subtitle}${
              dish.priceLabel ? ` · ${dish.priceLabel}` : ''
            }`
          )
        }
        onSearchClick={onOpenCardapio}
        onMenuClick={onOpenCardapio}
      />

      {videoDish && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dish-video-title"
          onClick={() => setVideoDish(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[680px] overflow-hidden rounded-2xl border border-[#d4a359]/30 bg-[#12141b] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#dfb774]">
                  Preparo na Brasa
                </p>
                <h3
                  id="dish-video-title"
                  className="font-serif text-xl font-semibold text-[#fbf1dc]"
                >
                  {videoDish.title} {videoDish.subtitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVideoDish(null)}
                aria-label="Fechar vídeo"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#eed4a3] transition-colors hover:bg-white/10"
              >
                <X size={18} />
              </button>
            </div>

            <div className="relative aspect-video w-full bg-black">
              <video
                src={videoDish.videoSrc ?? '/assets/aistudio/v_deo_cinematogr_fico_2dc960fc_a14c287e.mp4'}
                controls
                autoPlay
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <p className="text-xs text-[#b7bac4] max-w-md">{videoDish.description}</p>
              <button
                type="button"
                onClick={() => {
                  const chosen = videoDish;
                  setVideoDish(null);
                  onOpenReserveWithNotes(
                    `Preferência gastronômica: ${chosen.title} ${chosen.subtitle}${
                      chosen.priceLabel ? ` · ${chosen.priceLabel}` : ''
                    }`
                  );
                }}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] px-4 py-2 text-xs font-semibold text-[#14110b] whitespace-nowrap shrink-0"
              >
                <CalendarCheck size={15} aria-hidden="true" />
                Reservar com este prato
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
