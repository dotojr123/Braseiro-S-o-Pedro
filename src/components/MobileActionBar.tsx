import React from 'react';
import { CalendarDays, MessageCircle, Phone } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/menuData';
import { trackEvent } from '../utils/analytics';

const WA_URL = `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(
  'Olá! Gostaria de fazer uma reserva no Braseiro São Pedro.'
)}`;

interface Props {
  onOpenReserve: () => void;
}

export const MobileActionBar: React.FC<Props> = ({ onOpenReserve }) => (
  <>
    <nav
      aria-label="Ações rápidas"
      className="md:hidden fixed inset-x-0 bottom-0 z-40 border-t border-[#d4a359]/25 bg-[#0f1014]/95 backdrop-blur px-3 pt-2.5"
      style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}
    >
      <div className="grid grid-cols-[1fr_1fr_1.5fr] gap-2">
        <a
          href={WA_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent('whatsapp_click', { origem: 'barra_mobile' })}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-full border border-[#d4a359]/45 text-[#eed4a3] text-sm font-medium active:scale-[0.97] transition-transform"
        >
          <MessageCircle size={16} /> WhatsApp
        </a>
        <a
          href={RESTAURANT_INFO.phoneHref}
          onClick={() => trackEvent('ligar_click', { origem: 'barra_mobile' })}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-full border border-[#d4a359]/45 text-[#eed4a3] text-sm font-medium active:scale-[0.97] transition-transform"
        >
          <Phone size={16} /> Ligar
        </a>
        <button
          type="button"
          onClick={() => {
            trackEvent('reservar_abrir', { origem: 'barra_mobile' });
            onOpenReserve();
          }}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-sm font-semibold active:scale-[0.97] transition-transform"
        >
          <CalendarDays size={16} /> Reservar
        </button>
      </div>
    </nav>
    <a
      href={WA_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      onClick={() => trackEvent('whatsapp_click', { origem: 'botao_flutuante' })}
      className="hidden md:inline-flex fixed right-5 bottom-5 z-40 items-center gap-2 px-4 min-h-[48px] rounded-full bg-[#16171d]/95 border border-[#d4a359]/50 text-[#eed4a3] text-sm font-medium shadow-[0_8px_24px_rgba(0,0,0,0.45)] hover:border-[#eed4a3] transition-colors"
    >
      <MessageCircle size={18} /> WhatsApp
    </a>
  </>
);
