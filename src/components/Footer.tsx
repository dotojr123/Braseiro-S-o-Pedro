import React from 'react';
import { RESTAURANT_INFO, TESTIMONIALS } from '../data/menuData';
import Magnet from './reactbits/Magnet';
import GradientMarquee from './reactbits/GradientMarquee';

interface FooterProps {
  onOpenReserve: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenReserve }) => {
  return (
    <>
      {/* Announcements Marquee */}
      <section className="border-y border-[#d4a359]/10 bg-[#0f1014]/60 py-3">
        <GradientMarquee
          items={[
            { id: 'a1', label: 'Picanha da Brasa · R$ 119', href: '#cardapio-completo' },
            { id: 'a2', label: 'Baby Beef com Gorgonzola · R$ 99', href: '#cardapio-completo' },
            { id: 'a3', label: 'Cupim do Braseiro · R$ 89', href: '#cardapio-completo' },
            { id: 'a4', label: 'Arroz São Pedro (Nata) · R$ 29', href: '#cardapio-completo' },
            { id: 'a5', label: 'Dupla de Pão de Alho · R$ 22', href: '#cardapio-completo' },
            { id: 'a6', label: 'Área Kids aberta todos os dias', href: '#cardapio-completo' },
          ]}
          speed={50}
          className="pt-1 pb-1"
        />
      </section>

      {/* Depoimentos */}
      <section id="depoimentos" className="py-16 sm:py-24">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <header className="text-center mb-12">
            <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
              Experiências Reais
            </p>
            <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
              Quem Visita Recomenda
            </h2>
            <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
          </header>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <article
                key={item.name}
                className="rounded-[18px] border border-[#d4a359]/25 bg-gradient-to-b from-[#171921] to-[#11131a] p-6 sm:p-7 flex flex-col items-center justify-center text-center shadow-[0_18px_40px_rgba(0,0,0,0.45)] transition-colors duration-200 hover:border-[#d4a359]/45"
              >
                <div
                  aria-hidden="true"
                  className="mx-auto mb-3.5 w-14 h-14 rounded-full border-2 border-[#dfb774] bg-[#14161c] flex items-center justify-center font-serif text-lg font-semibold text-[#fbf1dc] shadow-[0_6px_20px_rgba(0,0,0,0.6)]"
                >
                  {item.initials}
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#fbf1dc]">
                  {item.name}
                </h3>
                <p className="text-xs text-[#888b96] mt-0.5 mb-2">{item.role}</p>
                <div className="text-xs tracking-widest text-[#dfb774] mb-3" aria-label="5 estrelas">
                  ★★★★★
                </div>
                <p className="text-sm font-light text-[#b7bac4] leading-relaxed">
                  “{item.quote}”
                </p>
              </article>
            ))}
          </div>
        </div>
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

      {/* Footer */}
      <footer id="contato" className="border-t border-[#d4a359]/15 bg-[#0a0b0e] pt-14 pb-8">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-9 pb-10">
            <div>
              <div className="font-serif text-xl tracking-[0.14em] uppercase text-[#fbf1dc] mb-3">
                {RESTAURANT_INFO.name}
              </div>
              <p className="text-sm text-[#888b96] max-w-[36ch] leading-relaxed">
                Fogo, brasa e hospitalidade no Centro Histórico de Petrópolis. Cortes selecionados, guarnições artesanais, vinhos e chopp gelado todos os dias.
              </p>
            </div>

            <div>
              <h4 className="font-serif text-lg text-[#eed4a3] mb-3.5">
                Endereço &amp; Horário
              </h4>
              <ul className="space-y-2 text-sm text-[#b7bac4]">
                <li>{RESTAURANT_INFO.address}</li>
                <li>{RESTAURANT_INFO.cityStateZip}</li>
                <li>{RESTAURANT_INFO.hours}</li>
                <li>
                  <a
                    href={RESTAURANT_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#eed4a3] hover:underline"
                  >
                    Ver rota no Google Maps →
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-serif text-lg text-[#eed4a3] mb-3.5">
                Contato &amp; Redes
              </h4>
              <ul className="space-y-2 text-sm text-[#b7bac4]">
                <li>
                  <a href={RESTAURANT_INFO.phoneHref} className="hover:text-[#eed4a3]">
                    Telefone: {RESTAURANT_INFO.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${RESTAURANT_INFO.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#eed4a3]"
                  >
                    WhatsApp: {RESTAURANT_INFO.whatsappDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${RESTAURANT_INFO.email}`}
                    className="hover:text-[#eed4a3]"
                  >
                    {RESTAURANT_INFO.email}
                  </a>
                </li>
                <li>
                  <a
                    href={RESTAURANT_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#eed4a3]"
                  >
                    Instagram: {RESTAURANT_INFO.instagramHandle}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-wrap justify-between gap-3 text-xs text-[#888b96]">
            <span>&copy; 2025–2026 Braseiro São Pedro. Todos os direitos reservados.</span>
            <span>Est. 2025 · Fogo &amp; Brasa — Petrópolis, RJ</span>
          </div>
        </div>
      </footer>
    </>
  );
};
