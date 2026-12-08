import React from 'react';
import { Star } from 'lucide-react';
import RevealOnScroll from './reactbits/RevealOnScroll';

interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  initials: string;
  rating: number;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 'mr',
    name: 'Mariana Ribeiro',
    role: 'Cliente frequente · Petrópolis',
    quote:
      'A picanha no ponto exato e o Arroz São Pedro com nata são imperdíveis. Ambiente super agradável no Centro e atendimento impecável.',
    initials: 'MR',
    rating: 5,
  },
  {
    id: 'rd',
    name: 'Rafael Duarte',
    role: 'Almoço Executivo · Centro Histórico',
    quote:
      'Almoço executivo excelente durante a semana e chopp sempre trincando. O pudim tradicional fecha a experiência com chave de ouro.',
    initials: 'RD',
    rating: 5,
  },
  {
    id: 'ca',
    name: 'Camila Andrade',
    role: 'Jantar em Família · Área Kids',
    quote:
      'Fomos em família e foi perfeito: cardápio kids caprichado, espaço para as crianças brincarem no pula-pula e drinks maravilhosos.',
    initials: 'CA',
    rating: 5,
  },
];

export const CustomerTestimonials: React.FC = () => {
  return (
    <section id="testimonials" className="py-16 sm:py-24 border-y border-[#d4a359]/10 bg-[#0c0d11]">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <div className="text-center mb-14">
          <RevealOnScroll direction="up" distance={18} duration={0.4}>
            <h2 className="font-serif font-semibold text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
              Quem Visita Recomenda
            </h2>
          </RevealOnScroll>
          <p className="text-sm text-[#888b96] mt-3">
            Experiências reais de quem já se sentou à nossa mesa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((item, idx) => (
            <RevealOnScroll
              key={item.id}
              direction="up"
              distance={16}
              duration={0.4}
              delay={idx * 60}
            >
              <article className="group rounded-2xl border border-[#d4a359]/20 bg-[#14161e]/80 p-8 sm:p-10 transition-colors duration-200 hover:border-[#d4a359]/50 h-full">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-full border-2 border-[#dfb774] bg-[#14161c] flex items-center justify-center font-serif text-lg font-semibold text-[#fbf1dc]">
                    {item.initials}
                  </div>
                  <div>
                    <h4 className="text-base font-semibold text-[#fbf1dc]">{item.name}</h4>
                    <p className="text-xs text-[#888b96]">{item.role}</p>
                  </div>
                </div>

                <div className="flex items-start gap-1 text-[#dfb774] mb-6" aria-label="5 estrelas">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={i < item.rating ? 'fill-[#dfb774]' : 'text-[#334155]'}
                    />
                  ))}
                </div>

                <p className="text-sm font-light text-[#b7bac4] leading-relaxed italic">
                  “{item.quote}”
                </p>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
};
