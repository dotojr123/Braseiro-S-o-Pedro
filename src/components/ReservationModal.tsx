import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { CheckCircle2, ExternalLink, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  PARTY_SIZE_OPTIONS,
  RESTAURANT_INFO,
  SEATING_OPTIONS,
  TIME_OPTIONS,
} from '../data/menuData';
import { Reservation, ReservationDraft, SeatingOption } from '../types';
import { createReservation } from '../services/firestoreService';
import { trackEvent } from '../utils/analytics';
import { buildWhatsAppReservationUrl, validateReservationDraft } from '../utils/validation';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  prefill?: Partial<ReservationDraft> | null;
  onReservationCreated: (reservation: Reservation) => void;
  onSignInRequest: () => Promise<void>;
}

function getTomorrowIso(): string {
  return new Date(Date.now() + 86400000).toISOString().slice(0, 10);
}

export const ReservationModal: React.FC<ReservationModalProps> = ({
  isOpen,
  onClose,
  user,
  prefill,
  onReservationCreated,
  onSignInRequest,
}) => {
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [date, setDate] = useState(getTomorrowIso);
  const [time, setTime] = useState('19:30');
  const [partySize, setPartySize] = useState('2 pessoas');
  const [seating, setSeating] = useState<SeatingOption>('Salão Principal');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Partial<Record<keyof ReservationDraft, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [whatsAppUrl, setWhatsAppUrl] = useState('');
  const [website, setWebsite] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setSubmitError('');
    setSuccessMessage('');
    setWhatsAppUrl('');
    if (prefill) {
      if (prefill.guestName !== undefined) setGuestName(prefill.guestName);
      if (prefill.guestEmail !== undefined) setGuestEmail(prefill.guestEmail);
      if (prefill.guestPhone !== undefined) setGuestPhone(prefill.guestPhone);
      if (prefill.date) setDate(prefill.date);
      if (prefill.time) setTime(prefill.time);
      if (prefill.partySize) setPartySize(prefill.partySize);
      if (prefill.seating) setSeating(prefill.seating);
      if (prefill.notes !== undefined) setNotes(prefill.notes);
    } else if (user) {
      setGuestName((prev) => prev || user.displayName || '');
      setGuestEmail((prev) => prev || user.email || '');
    }
  }, [isOpen, prefill, user]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSuccessMessage('');

    const draft: ReservationDraft = {
      guestName,
      guestEmail,
      guestPhone,
      date,
      time,
      partySize,
      seating,
      notes,
    };

    const validation = validateReservationDraft(draft);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    const waUrl = buildWhatsAppReservationUrl(
      RESTAURANT_INFO.whatsappNumber,
      validation.sanitized
    );
    setWhatsAppUrl(waUrl);

    if (website.trim()) {
      setSuccessMessage('Pedido de reserva enviado!');
      return;
    }
    try {
      const last = Number(window.localStorage.getItem('braseiro_last_reserva') || 0);
      if (Date.now() - last < 60_000) {
        setSubmitError('Aguarde um minuto para enviar outro pedido, ou fale pelo WhatsApp.');
        return;
      }
    } catch {
      /* sem localStorage, segue */
    }

    setSubmitting(true);
    try {
      const saved = await createReservation(user ? user.uid : 'guest', validation.sanitized);
      if (user) onReservationCreated(saved);
      try {
        window.localStorage.setItem('braseiro_last_reserva', String(Date.now()));
      } catch {
        /* ignora */
      }
      trackEvent('reserva_enviada', { pessoas: saved.partySize });
      setSuccessMessage(
        `Pedido de reserva enviado para ${saved.guestName} (${saved.partySize} às ${saved.time}). Para confirmar mais rápido, mande também pelo WhatsApp.`
      );
    } catch {
      setSubmitError(
        'Não conseguimos registrar agora. Sem problema: envie pelo WhatsApp e confirmamos com você.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reserve-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#06070a]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[520px] rounded-[18px] border border-[#d4a359]/40 bg-gradient-to-b from-[#1a1c24] to-[#111217] p-6 sm:p-8 shadow-[0_28px_70px_rgba(0,0,0,0.8)] my-auto"
          >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar modal de reserva"
          className="press-scale absolute top-4 right-4 w-9 h-9 rounded-full border border-[#d4a359]/30 text-[#eed4a3] flex items-center justify-center hover:border-[#eed4a3]"
        >
          <X size={18} />
        </button>

        <h3
          id="reserve-modal-title"
          className="font-serif text-3xl font-medium bg-gradient-to-b from-[#fff6e5] to-[#dfc088] bg-clip-text text-transparent"
        >
          Reservar Mesa
        </h3>
        <p className="text-xs text-[#888b96] mt-1">
          {RESTAURANT_INFO.name} · {RESTAURANT_INFO.address}
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
          <div>
            <label
              htmlFor="reserve-guest-name"
              className="block text-[0.72rem] tracking-[0.08em] uppercase text-[#eed4a3] mb-1"
            >
              Nome Completo *
            </label>
            <input
              id="reserve-guest-name"
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Ex.: Mariana Ribeiro"
              maxLength={100}
              required
              className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
            />
            {errors.guestName && (
              <p className="mt-1 text-xs text-red-400">{errors.guestName}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="reserve-guest-email"
                className="block text-[0.72rem] tracking-[0.08em] uppercase text-[#eed4a3] mb-1"
              >
                E-mail
              </label>
              <input
                id="reserve-guest-email"
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="cliente@email.com"
                maxLength={160}
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
              />
              {errors.guestEmail && (
                <p className="mt-1 text-xs text-red-400">{errors.guestEmail}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="reserve-guest-phone"
                className="block text-[0.72rem] tracking-[0.08em] uppercase text-[#eed4a3] mb-1"
              >
                Telefone / WhatsApp
              </label>
              <input
                id="reserve-guest-phone"
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="(24) 99999-0000"
                maxLength={32}
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="reserve-date"
                className="block text-[0.72rem] tracking-[0.08em] uppercase text-[#eed4a3] mb-1"
              >
                Data *
              </label>
              <input
                id="reserve-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
              />
              {errors.date && <p className="mt-1 text-xs text-red-400">{errors.date}</p>}
            </div>

            <div>
              <label
                htmlFor="reserve-time"
                className="block text-[0.72rem] tracking-[0.08em] uppercase text-[#eed4a3] mb-1"
              >
                Horário *
              </label>
              <select
                id="reserve-time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="reserve-guests"
                className="block text-[0.72rem] tracking-[0.08em] uppercase text-[#eed4a3] mb-1"
              >
                Pessoas *
              </label>
              <select
                id="reserve-guests"
                value={partySize}
                onChange={(e) => setPartySize(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
              >
                {PARTY_SIZE_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="reserve-seating"
                className="block text-[0.72rem] tracking-[0.08em] uppercase text-[#eed4a3] mb-1"
              >
                Preferência
              </label>
              <select
                id="reserve-seating"
                value={seating}
                onChange={(e) => setSeating(e.target.value as SeatingOption)}
                className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
              >
                {SEATING_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="reserve-notes"
              className="block text-[0.72rem] tracking-[0.08em] uppercase text-[#eed4a3] mb-1"
            >
              Observações (ponto da carne, aniversário, cadeirinha)
            </label>
            <input
              id="reserve-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex.: Picanha ao ponto, mesa próxima à área kids"
              maxLength={300}
              className="w-full px-3.5 py-2.5 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
            />
          </div>

          {submitError && (
            <div className="p-3 rounded-lg border border-red-500/35 bg-red-500/10 text-xs text-red-300">
              {submitError}
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-xl border border-[#d4a359]/35 bg-[#d4a359]/10 space-y-2.5">
              <div className="flex items-start gap-2 text-xs text-[#fbf1dc]">
                <CheckCircle2 size={16} className="text-[#eed4a3] shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {whatsAppUrl && (
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#16171d] border border-[#d4a359]/40 text-xs font-medium text-[#eed4a3] hover:border-[#eed4a3]"
                  >
                    Enviar no WhatsApp <ExternalLink size={12} />
                  </a>
                )}
              </div>
            </div>
          )}

          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            className="hidden"
          />
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="submit"
              disabled={submitting}
              className="hover-lift flex-1 inline-flex items-center justify-center min-h-[46px] px-6 py-2.5 rounded-full bg-gradient-to-br from-[#f6deb0] via-[#d4a154] to-[#b88135] text-[#14110b] text-sm font-semibold disabled:opacity-60"
            >
              {submitting
                ? 'Salvando Reserva...'
                : user
                  ? 'Confirmar e Salvar Reserva'
                  : 'Solicitar Reserva'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
      )}
    </AnimatePresence>
  );
};
