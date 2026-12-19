import React, { useState } from 'react';
import { Beer, Flame, Sparkles, UtensilsCrossed } from 'lucide-react';
import {
  GENERATED_ASSETS,
  HOUSE_FAVORITES,
} from '../data/menuData';
import CircularGallery, { CircularGalleryItem } from './ui/circular-gallery';

import { CardapioFilterId } from '../utils/menuFilter';

const ENTRADAS_GALLERY_ITEMS: CircularGalleryItem[] = [
  {
    image: GENERATED_ASSETS.featuredBabyBeef,
    text: 'Baby Beef · R$ 99',
    description:
      'Baby Beef com Creme de Gorgonzola — Cortes preparados na brasa (300g), finalizados com creme de gorgonzola suave e batata portuguesa crocante.',
    alt: 'Baby Beef fatiado com creme de gorgonzola e batata portuguesa',
  },
  {
    image: GENERATED_ASSETS.featuredPaoAlho,
    text: 'Pão de Alho · R$ 22',
    description:
      'Dupla de Pão de Alho com Parmesão — Crocante por fora e cremoso por dentro, gratinado na brasa com queijo parmesão. (Individual: R$ 13)',
    alt: 'Pão de alho artesanal gratinado com parmesão na brasa',
  },
  {
    image: GENERATED_ASSETS.featuredCupim,
    text: 'Cupim · R$ 89',
    description:
      'Cupim do Braseiro — Cupim casqueirado (300g) lentamente na brasa, finalizado na manteiga e servido com batata frita.',
    alt: 'Cupim do Braseiro finalizado na manteiga com batatas crocantes',
  },
  {
    image: GENERATED_ASSETS.specialChefPicanha,
    text: 'Picanha · R$ 119',
    description:
      'Picanha da Brasa — Corte nobre selado em alta temperatura na grelha de carvão, servido na pedra vulcânica com arroz carreteiro cremoso.',
    alt: 'Picanha fatiada na pedra vulcânica com arroz carreteiro',
  },
  {
    image: GENERATED_ASSETS.heroSteak,
    text: 'Cortes na Brasa',
    description:
      'Seleção diária de cortes nobres preparados no calor do carvão e finalizados com flor de sal e alecrim.',
    alt: 'Corte nobre selado na brasa com flor de sal',
  },
  {
    image: GENERATED_ASSETS.galleryDiningSalao,
    text: 'Salão Principal',
    description:
      'Ambiente acolhedor no Centro Histórico de Petrópolis, com área kids e chopp trincando todos os dias.',
    alt: 'Salão principal do Braseiro São Pedro',
  },
];

interface FeaturedSectionProps {
  onOpenReserve: () => void;
  onOpenCardapio: (categoria?: CardapioFilterId) => void;
}

const FavoriteEmblem: React.FC<{ kind: 'burger' | 'carreteiro' | 'pudim' | 'chopp' }> = ({
  kind,
}) => {
  switch (kind) {
    case 'burger':
      return <Flame size={22} className="text-[#eed4a3]" aria-hidden="true" />;
    case 'carreteiro':
      return <UtensilsCrossed size={22} className="text-[#eed4a3]" aria-hidden="true" />;
    case 'pudim':
      return <Sparkles size={22} className="text-[#eed4a3]" aria-hidden="true" />;
    case 'chopp':
      return <Beer size={22} className="text-[#eed4a3]" aria-hidden="true" />;
  }
};

export const FeaturedSection: React.FC<FeaturedSectionProps> = ({
  onOpenReserve,
  onOpenCardapio,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <>
      {/* 1. DESTAQUES PARA COMEÇAR */}
      <section
        id="destaques"
        className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-gradient-to-b from-[#14161c]/65 to-[#0c0d11]/85"
      >
        <div className="w-full max-w-[1440px] mx-auto px-2 sm:px-6">
          <header className="text-center mb-6 sm:mb-8 px-4">
            <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
              Para Começar
            </p>
            <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
              Entradas da Brasa
            </h2>
            <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
            <p className="text-xs sm:text-sm text-[#9ca0ab] mt-3.5 max-w-md mx-auto">
              Arraste para os lados ou clique em um prato para ver os detalhes.
            </p>
          </header>

          <div className="relative w-full h-[450px] sm:h-[520px]">
            <CircularGallery
              items={ENTRADAS_GALLERY_ITEMS}
              bend={2.5}
              textColor="#eed4a3"
              borderRadius={0.05}
              scrollSpeed={2}
              scrollEase={0.06}
              itemSize={0.94}
              itemAspect={0.92}
              gap={0.28}
              wave={0.8}
              fadeEdges={0.12}
              shadow={0.35}
              autoScroll={0.22}
              openOnClick
              intro
            />
          </div>
        </div>
      </section>

      {/* 2. FAVORITOS DO BRASEIRO */}
      <section id="favoritos" className="py-16 sm:py-24">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <header className="text-center mb-10 sm:mb-14">
            <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
              Clássicos do Salão
            </p>
            <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
              Favoritos do Braseiro
            </h2>
            <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HOUSE_FAVORITES.map((fav) => (
              <article
                key={fav.id}
                className="rounded-[18px] border border-[#d4a359]/25 bg-gradient-to-b from-[#171921] to-[#11131a] p-5 sm:p-6 flex flex-col justify-between gap-3.5 shadow-[0_16px_40px_rgba(0,0,0,0.4)] transition-colors duration-200 hover:border-[#d4a359]/45"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl border border-[#d4a359]/30 bg-[#121318] flex items-center justify-center shrink-0">
                      <FavoriteEmblem kind={fav.emblem} />
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-[#f5efe6] leading-snug">
                        {fav.title}
                      </h3>
                      <p className="text-xs text-[#888b96] mt-0.5">
                        {fav.category} · {fav.rating} ★
                      </p>
                    </div>
                  </div>
                  <span className="text-base font-semibold text-[#eed4a3] tabular-nums whitespace-nowrap shrink-0">
                    {fav.price}
                  </span>
                </div>

                <p className="text-sm font-light text-[#b7bac4] leading-relaxed">
                  {fav.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SUGESTÕES DO CHEF */}
      <section
        id="especiais"
        className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-gradient-to-b from-[#14161c]/65 to-[#0c0d11]/85"
      >
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <header className="text-center mb-10 sm:mb-14">
            <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
              Fogo &amp; Brasa
            </p>
            <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
              Sugestões do Chef
            </h2>
            <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
          </header>

          <div className="flex flex-col gap-6">
            {/* Banner 1 */}
            <article className="relative min-h-[300px] rounded-[18px] overflow-hidden border border-[#d4a359]/25 bg-[#121318] grid grid-cols-1 lg:grid-cols-12 items-center shadow-[0_18px_46px_rgba(0,0,0,0.5)]">
              <div className="relative z-10 lg:col-span-6 p-7 sm:p-10">
                <p className="text-xs tracking-[0.18em] uppercase text-[#d4a359] mb-2">
                  Experiência Completa · R$ 240
                </p>
                <h3 className="font-serif font-medium text-[clamp(1.6rem,2.8vw,2.2rem)] leading-tight text-[#fbf1dc] mb-3">
                  Sugestão do Chef para 2 Pessoas
                </h3>
                <ul className="space-y-1.5 text-sm font-light text-[#b7bac4] mb-6">
                  <li>
                    <strong className="text-[#eed4a3] font-medium">Entrada:</strong> Coração da Brasa
                  </li>
                  <li>
                    <strong className="text-[#eed4a3] font-medium">Principal:</strong> Picanha da Brasa 300g + 3 acompanhamentos à escolha
                  </li>
                  <li>
                    <strong className="text-[#eed4a3] font-medium">Sobremesa:</strong> Pudim Tradicional com calda dourada de caramelo artesanal
                  </li>
                </ul>
                <button
                  type="button"
                  onClick={onOpenReserve}
                  className="press-scale inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-[#16171d]/85 text-[#fbf1dc] border border-[#d4a359]/45 text-sm font-medium whitespace-nowrap hover:bg-[#d4a359]/15 hover:border-[#eed4a3]"
                >
                  Reservar Experiência
                </button>
              </div>

              <div className="relative lg:absolute lg:inset-0 h-56 lg:h-full z-0">
                {!failedImages['chef-special'] ? (
                  <img
                    src={GENERATED_ASSETS.specialChefPicanha}
                    alt="Picanha fatiada na pedra vulcânica com arroz carreteiro e pudim"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, 'chef-special': true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#161820]" />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-[#121318]/75 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#121318] lg:via-[#121318]/75 lg:to-transparent"
                />
              </div>
            </article>

            {/* Banner 2 */}
            <article className="relative rounded-[18px] border border-[#d4a359]/25 bg-gradient-to-r from-[#14161d] via-[#121318] to-[#191b24] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 shadow-[0_18px_46px_rgba(0,0,0,0.45)]">
              <div className="max-w-2xl">
                <p className="text-xs tracking-[0.18em] uppercase text-[#dfb774] mb-2">
                  Monte seu Banquete · + R$ 60
                </p>
                <h3 className="font-serif font-medium text-[clamp(1.6rem,2.8vw,2.15rem)] leading-tight text-[#fbf1dc] mb-2">
                  Combo Braseiro — Escolha 3 Acompanhamentos
                </h3>
                <p className="text-sm font-light text-[#b7bac4] leading-relaxed">
                  Combine qualquer Corte da Brasa (Meia 300g ou Inteira 600g) com{' '}
                  <strong className="text-[#eed4a3] font-medium">3 acompanhamentos à escolha</strong>{' '}
                  por apenas + R$ 60: Arroz São Pedro, Piamontese, Feijão Tropeiro, Farofa de Banana, Batata Portuguesa e mais.
                </p>
              </div>
              <a
                href="/cardapio?categoria=cortes"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenCardapio('cortes');
                }}
                className="press-scale inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-[#16171d]/85 text-[#fbf1dc] border border-[#d4a359]/45 text-sm font-medium whitespace-nowrap shrink-0 hover:bg-[#d4a359]/15 hover:border-[#eed4a3]"
              >
                Explorar Cortes &amp; Guarnições
              </a>
            </article>
          </div>
        </div>
      </section>
    </>
  );
};
