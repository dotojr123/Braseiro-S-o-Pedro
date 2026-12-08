import React, { useState } from 'react';
import { Beer, Flame, Sparkles, UtensilsCrossed } from 'lucide-react';
import {
  FEATURED_STARTERS,
  GENERATED_ASSETS,
  HOUSE_FAVORITES,
} from '../data/menuData';
import FoldText from './reactbits/FoldText';
import ShinyText from './reactbits/ShinyText';
import TiltedCard from './reactbits/TiltedCard';

interface FeaturedSectionProps {
  onOpenReserve: () => void;
}

const FavoriteEmblem: React.FC<{ kind: 'burger' | 'carreteiro' | 'pudim' | 'chopp' }> = ({
  kind,
}) => {
  switch (kind) {
    case 'burger':
      return <Flame size={22} className="text-[#eed4a3]" />;
    case 'carreteiro':
      return <UtensilsCrossed size={22} className="text-[#eed4a3]" />;
    case 'pudim':
      return <Sparkles size={22} className="text-[#eed4a3]" />;
    case 'chopp':
      return <Beer size={22} className="text-[#eed4a3]" />;
  }
};

export const FeaturedSection: React.FC<FeaturedSectionProps> = ({ onOpenReserve }) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <>
      {/* 1. DESTAQUES PARA COMEÇAR (3-Column Grid with Overlapping Gold Price Pill) */}
      <section
        id="destaques"
        className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-gradient-to-b from-[#14161c]/65 to-[#0c0d11]/85"
      >
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <header className="text-center mb-10 sm:mb-14">
            <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
              Para Começar
            </p>
            <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] text-[#eed4a3]">
              <FoldText
                text="Entradas da Brasa"
                splitBy="char"
                hinge="top"
                foldStyle="paper"
                duration={0.65}
                stagger={0.03}
                foldAngle={90}
                creaseShading={0.5}
                trigger="scroll"
                hoverRefold={true}
                refoldRadius={130}
                refoldAngle={34}
                fontSize="clamp(2rem, 4vw, 2.85rem)"
                fontWeight={500}
                color="#eed4a3"
                className="font-serif !tracking-[0.005em] !leading-[1.15]"
              />
            </h2>
            <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURED_STARTERS.map((item) => (
              <article key={item.id}>
                <TiltedCard
                  containerWidth="100%"
                  imageWidth="100%"
                  containerHeight={420}
                  imageHeight={420}
                  radius={18}
                  rotateAmplitude={0}
                  scaleOnHover={1.04}
                  glare={0.2}
                  glareColor="#f6deb0"
                  shadow={0.55}
                  showTooltip={false}
                  flipOnClick={false}
                  style={
                    {
                      '--tc-rim-color': 'rgba(212, 163, 89, 0.25)',
                      '--tc-rim-light': 'rgba(238, 212, 163, 0.22)',
                      '--tc-shadow-color': 'rgba(0, 0, 0, 0.7)',
                    } as React.CSSProperties
                  }
                >
                  <div className="w-full h-full bg-gradient-to-b from-[#171921] to-[#11131a] p-3.5 pb-5 flex flex-col">
                    <div className="relative h-[220px] shrink-0 mb-5">
                      <div className="w-full h-full rounded-[14px] overflow-hidden bg-[#0d0e12] border border-white/5">
                        {!failedImages[item.id] ? (
                          <img
                            src={item.image}
                            alt={item.alt}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#161820] text-[#dfb774]">
                            <Flame size={28} />
                            <span className="font-serif text-base text-[#fbf1dc]">
                              {item.title}
                            </span>
                          </div>
                        )}
                      </div>
                      <span className="absolute right-3 -bottom-3.5 z-10 px-3.5 py-1.5 rounded-full bg-gradient-to-br from-[#f7dfaf] to-[#d39f4e] text-[#14110b] text-sm font-bold tabular-nums shadow-[0_6px_18px_rgba(0,0,0,0.55)]">
                        {item.price}
                      </span>
                    </div>

                    <div className="px-1.5 flex-1">
                      <h3 className="text-[1.04rem] font-medium text-[#f5efe6] leading-snug mb-2">
                        {item.title}
                      </h3>
                      <p className="text-[0.85rem] font-light text-[#888b96] leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </TiltedCard>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 2. FAVORITOS DO BRASEIRO (2x2 Clean Editorial Cards) */}
      <section id="favoritos" className="py-16 sm:py-24">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <header className="text-center mb-10 sm:mb-14">
            <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
              Clássicos do Salão
            </p>
            <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] text-[#eed4a3]">
              <FoldText
                text="Favoritos do Braseiro"
                splitBy="char"
                hinge="top"
                foldStyle="paper"
                duration={0.65}
                stagger={0.03}
                foldAngle={90}
                creaseShading={0.5}
                trigger="scroll"
                hoverRefold={true}
                refoldRadius={130}
                refoldAngle={34}
                fontSize="clamp(2rem, 4vw, 2.85rem)"
                fontWeight={500}
                color="#eed4a3"
                className="font-serif !tracking-[0.005em] !leading-[1.15]"
              />
            </h2>
            <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {HOUSE_FAVORITES.map((fav) => (
              <article key={fav.id}>
                <TiltedCard
                  containerWidth="100%"
                  imageWidth="100%"
                  containerHeight={215}
                  imageHeight={215}
                  radius={18}
                  rotateAmplitude={0}
                  scaleOnHover={1.04}
                  glare={0.2}
                  glareColor="#f6deb0"
                  shadow={0.5}
                  showTooltip={false}
                  flipOnClick={false}
                  style={
                    {
                      '--tc-rim-color': 'rgba(212, 163, 89, 0.25)',
                      '--tc-rim-light': 'rgba(238, 212, 163, 0.2)',
                      '--tc-shadow-color': 'rgba(0, 0, 0, 0.65)',
                    } as React.CSSProperties
                  }
                >
                  <div className="w-full h-full bg-gradient-to-b from-[#171921] to-[#11131a] p-5 sm:p-6 flex flex-col justify-between gap-3.5">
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
                  </div>
                </TiltedCard>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SUGESTÕES DO CHEF (Wide Horizontal Feature Banners) */}
      <section
        id="especiais"
        className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-gradient-to-b from-[#14161c]/65 to-[#0c0d11]/85"
      >
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <header className="text-center mb-10 sm:mb-14">
            <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
              Fogo &amp; Brasa
            </p>
            <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] text-[#eed4a3]">
              <FoldText
                text="Sugestões do Chef"
                splitBy="char"
                hinge="top"
                foldStyle="paper"
                duration={0.65}
                stagger={0.03}
                foldAngle={90}
                creaseShading={0.5}
                trigger="scroll"
                hoverRefold={true}
                refoldRadius={130}
                refoldAngle={34}
                fontSize="clamp(2rem, 4vw, 2.85rem)"
                fontWeight={500}
                color="#eed4a3"
                className="font-serif !tracking-[0.005em] !leading-[1.15]"
              />
            </h2>
            <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
          </header>

          <div className="flex flex-col gap-6">
            {/* Banner 1 */}
            <article
              className="relative min-h-[300px] rounded-[18px] overflow-hidden border border-[#d4a359]/25 bg-[#121318] grid grid-cols-1 lg:grid-cols-12 items-center shadow-[0_18px_46px_rgba(0,0,0,0.5)]"
            >
              <div className="relative z-10 lg:col-span-6 p-7 sm:p-10">
                <p className="text-xs tracking-[0.18em] uppercase mb-2">
                  <ShinyText
                    text="Experiência Completa · R$ 240"
                    color="#d4a359"
                    shineColor="#fff8eb"
                    speed={3}
                    delay={2}
                  />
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
                  className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-[#16171d]/85 text-[#fbf1dc] border border-[#d4a359]/45 text-sm font-medium whitespace-nowrap transition-[background-color,border-color,color,opacity,transform] hover:bg-[#d4a359]/15 hover:border-[#eed4a3]"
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
            <article
              className="relative rounded-[18px] border border-[#d4a359]/25 bg-gradient-to-r from-[#14161d] via-[#121318] to-[#191b24] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 shadow-[0_18px_46px_rgba(0,0,0,0.45)]"
            >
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
                href="#cardapio-completo"
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-full bg-[#16171d]/85 text-[#fbf1dc] border border-[#d4a359]/45 text-sm font-medium whitespace-nowrap shrink-0 transition-[background-color,border-color,color,opacity,transform] hover:bg-[#d4a359]/15 hover:border-[#eed4a3]"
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
