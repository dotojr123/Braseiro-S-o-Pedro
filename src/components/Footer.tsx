import React from 'react';
import { RESTAURANT_INFO } from '../data/menuData';
import Magnet from './reactbits/Magnet';
import GradientMarquee from './reactbits/GradientMarquee';
import TuckPileFooter from './ui/tuck-pile-footer';

interface FooterProps {
  onOpenReserve: () => void;
  onOpenCardapio: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenReserve, onOpenCardapio }) => {
  return (
    <>
      {/* Announcements Marquee */}
      <section className="border-y border-[#d4a359]/10 bg-[#0f1014]/60 py-3">
        <GradientMarquee
          items={[
            { id: 'a1', label: 'Picanha da Brasa · R$ 119', href: '/cardapio' },
            { id: 'a2', label: 'Baby Beef com Gorgonzola · R$ 99', href: '/cardapio' },
            { id: 'a3', label: 'Cupim do Braseiro · R$ 89', href: '/cardapio' },
            { id: 'a4', label: 'Arroz São Pedro (Nata) · R$ 29', href: '/cardapio' },
            { id: 'a5', label: 'Dupla de Pão de Alho · R$ 22', href: '/cardapio' },
            { id: 'a6', label: 'Área Kids aberta todos os dias', href: '/cardapio' },
          ]}
          speed={50}
          className="pt-1 pb-1"
          onItemClick={onOpenCardapio}
        />
      </section>

      {/* Location & Reservation CTA */}
      <section
        id="reservas"
        className="py-16 sm:py-20 border-t border-[#d4a359]/10 bg-gradient-to-b from-[#14161c]/65 to-[#0c0d11]/85"
      >
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <div
            className="rounded-[18px] border border-[#d4a359]/25 p-8 sm:p-14 text-center shadow-[0_22px_50px_rgba(0,0,0,0.5)]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 50% 0%, rgba(212, 163, 89, 0.16) 0%, transparent 65%), linear-gradient(180deg, rgba(28, 30, 38, 0.9) 0%, rgba(15, 16, 21, 0.96) 100%)',
            }}
          >
            <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
              {RESTAURANT_INFO.hours}
            </p>
            <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
              Garanta Sua Mesa no Braseiro São Pedro
            </h2>
            <p className="max-w-xl mx-auto mt-3 mb-7 text-sm sm:text-base font-light text-[#b7bac4]">
              {RESTAURANT_INFO.address} — {RESTAURANT_INFO.cityStateZip}. Almoço executivo de segunda a sexta, jantar na brasa todas as noites e área kids para toda a família.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Magnet padding={52} magnetStrength={4} maxOffset={7} scale={1.02}>
                <button
                  type="button"
                  onClick={onOpenReserve}
                  className="hover-lift inline-flex items-center justify-center min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-sm font-semibold shadow-[0_8px_28px_rgba(212,163,89,0.35)]"
                >
                  Reservar Agora
                </button>
              </Magnet>
              <a
                href={RESTAURANT_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-lift inline-flex items-center justify-center min-h-[48px] px-7 py-3 rounded-full border border-[#d4a359]/45 bg-[#16171d]/85 text-[#fbf1dc] text-sm font-medium hover:border-[#eed4a3] hover:bg-[#d4a359]/12"
              >
                Abrir no Google Maps
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Tuck-Pile Footer */}
      <TuckPileFooter
        id="contato"
        columns={[
          {
            title: 'Braseiro',
            links: [
              { label: 'Início', href: '#top' },
              { label: 'Degustação', href: '#degustacao' },
              { label: 'Cardápio', onClick: onOpenCardapio, badge: '7' },
              { label: 'Ambiente', href: '#galeria' },
              { label: 'Reservar Mesa', onClick: onOpenReserve },
            ],
          },
          {
            title: 'Cardápio',
            links: [
              { label: 'Para Começar', href: '/cardapio?categoria=entradas' },
              { label: 'Cortes da Brasa', href: '/cardapio?categoria=cortes' },
              { label: 'Acompanhamentos', href: '/cardapio?categoria=acompanhamentos' },
              { label: 'Executivo & Kids', href: '/cardapio?categoria=executivo' },
              { label: 'Bebidas & Drinks', href: '/cardapio?categoria=bebidas' },
              { label: 'Carta de Vinhos', href: '/cardapio?categoria=vinhos' },
            ],
          },
          {
            title: 'Contato',
            links: [
              { label: RESTAURANT_INFO.address, href: RESTAURANT_INFO.mapsUrl, external: true },
              { label: RESTAURANT_INFO.hours, href: RESTAURANT_INFO.mapsUrl, external: true },
              { label: RESTAURANT_INFO.phoneDisplay, href: RESTAURANT_INFO.phoneHref },
              {
                label: `WhatsApp ${RESTAURANT_INFO.whatsappDisplay}`,
                href: `https://wa.me/${RESTAURANT_INFO.whatsappNumber}`,
                external: true,
              },
              {
                label: RESTAURANT_INFO.instagramHandle,
                href: RESTAURANT_INFO.instagramUrl,
                external: true,
              },
              { label: RESTAURANT_INFO.email, href: `mailto:${RESTAURANT_INFO.email}` },
            ],
          },
        ]}
      />
    </>
  );
};
