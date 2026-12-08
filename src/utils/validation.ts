import { Reservation, ReservationDraft, SeatingOption } from '../types';

/**
 * Schema constants synchronized verbatim with firebase-blueprint.json
 */
export const BLUEPRINT_LIMITS = {
  UID_MAX: 128,
  UID_PATTERN: /^[a-zA-Z0-9_\-]+$/,
  DISPLAY_NAME_MAX: 100,
  EMAIL_MAX: 160,
  PHOTO_URL_MAX: 500,
  GUEST_NAME_MIN: 2,
  GUEST_NAME_MAX: 100,
  GUEST_PHONE_MAX: 32,
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
  TIME_MAX: 16,
  PARTY_SIZE_MAX: 32,
  SEATING_MAX: 40,
  NOTES_MAX: 300,
  STATUS_MAX: 20,
  WORKSPACE_ID_MAX: 160,
  LOG_SUMMARY_MAX: 200,
} as const;

export const ALLOWED_SEATINGS: readonly SeatingOption[] = [
  'Salão Principal',
  'Próximo à Área Kids',
  'Almoço Executivo',
  'Mesa do Chef',
];

export function clampText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateReservationDraft(draft: ReservationDraft): {
  valid: boolean;
  errors: Partial<Record<keyof ReservationDraft, string>>;
  sanitized: ReservationDraft;
} {
  const errors: Partial<Record<keyof ReservationDraft, string>> = {};

  const guestName = clampText(draft.guestName, BLUEPRINT_LIMITS.GUEST_NAME_MAX);
  const guestEmail = clampText(draft.guestEmail, BLUEPRINT_LIMITS.EMAIL_MAX);
  const guestPhone = clampText(draft.guestPhone, BLUEPRINT_LIMITS.GUEST_PHONE_MAX);
  const date = clampText(draft.date, 10);
  const time = clampText(draft.time, BLUEPRINT_LIMITS.TIME_MAX);
  const partySize = clampText(draft.partySize, BLUEPRINT_LIMITS.PARTY_SIZE_MAX);
  const seating = ALLOWED_SEATINGS.includes(draft.seating)
    ? draft.seating
    : 'Salão Principal';
  const notes = clampText(draft.notes, BLUEPRINT_LIMITS.NOTES_MAX);

  if (guestName.length < BLUEPRINT_LIMITS.GUEST_NAME_MIN) {
    errors.guestName = 'Informe seu nome completo (mínimo 2 caracteres).';
  }

  if (guestEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
    errors.guestEmail = 'Informe um e-mail válido.';
  }

  if (!BLUEPRINT_LIMITS.DATE_PATTERN.test(date)) {
    errors.date = 'Selecione uma data válida (AAAA-MM-DD).';
  }

  if (!time) {
    errors.time = 'Selecione um horário.';
  }

  if (!partySize) {
    errors.partySize = 'Selecione o número de pessoas.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      guestName,
      guestEmail,
      guestPhone,
      date,
      time,
      partySize,
      seating,
      notes,
    },
  };
}

export function formatDateBR(isoDate: string): string {
  if (!BLUEPRINT_LIMITS.DATE_PATTERN.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-');
  return `${d}/${m}/${y}`;
}

export function buildWhatsAppReservationUrl(
  whatsappNumber: string,
  draft: ReservationDraft
): string {
  const formattedDate = formatDateBR(draft.date);
  const lines = [
    'Olá, Braseiro São Pedro! Gostaria de solicitar uma reserva:',
    `• Nome: ${draft.guestName}`,
    `• Data: ${formattedDate}`,
    `• Horário: ${draft.time}`,
    `• Pessoas: ${draft.partySize}`,
    `• Preferência: ${draft.seating}`,
  ];
  if (draft.guestPhone) lines.push(`• Telefone: ${draft.guestPhone}`);
  if (draft.notes) lines.push(`• Observações: ${draft.notes}`);

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildCalendarEventPayload(reservation: Reservation) {
  const [hourStr, minStr] = reservation.time.split(':');
  const parsedHour = Number.parseInt(hourStr ?? '', 10);
  const parsedMin = Number.parseInt(minStr ?? '', 10);
  const hour = Number.isNaN(parsedHour) ? 19 : parsedHour;
  const min = Number.isNaN(parsedMin) ? 30 : parsedMin;

  const startHour = String(hour).padStart(2, '0');
  const startMin = String(min).padStart(2, '0');
  const endHour = String((hour + 2) % 24).padStart(2, '0');
  const endDate = hour + 2 >= 24 ? incrementIsoDate(reservation.date) : reservation.date;

  return {
    summary: `Braseiro São Pedro — Reserva: ${reservation.guestName} (${reservation.partySize})`,
    location: 'Rua Dr. Nelson de Sá Earp, 307 - Centro, Petrópolis - RJ, 25680-195',
    description: [
      `Cliente: ${reservation.guestName}`,
      `Pessoas: ${reservation.partySize}`,
      `Preferência: ${reservation.seating}`,
      reservation.guestPhone ? `Telefone: ${reservation.guestPhone}` : '',
      reservation.notes ? `Observações: ${reservation.notes}` : '',
    ]
      .filter(Boolean)
      .join('\n'),
    start: {
      dateTime: `${reservation.date}T${startHour}:${startMin}:00-03:00`,
      timeZone: 'America/Sao_Paulo',
    },
    end: {
      dateTime: `${endDate}T${endHour}:${startMin}:00-03:00`,
      timeZone: 'America/Sao_Paulo',
    },
  };
}

function incrementIsoDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + 1));
  return next.toISOString().slice(0, 10);
}

export function encodeBase64UrlUtf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function buildRawGmailMessage(params: {
  to: string;
  subject: string;
  body: string;
}): string {
  const cleanTo = params.to.replace(/[\r\n]/g, '').trim();
  const cleanSubject = params.subject.replace(/[\r\n]/g, '').trim();
  const mime = [
    `To: ${cleanTo}`,
    `Subject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(cleanSubject)))}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: 8bit',
    '',
    params.body,
  ].join('\r\n');
  return encodeBase64UrlUtf8(mime);
}

export function formatReservationSheetRow(res: Reservation): string[] {
  return [
    res.id,
    res.guestName,
    res.guestEmail || '—',
    res.guestPhone || '—',
    formatDateBR(res.date),
    res.time,
    res.partySize,
    res.seating,
    res.status,
    res.notes || '—',
  ];
}

export function formatSheetA1Range(sheetTitle: string, range: string): string {
  const escaped = sheetTitle.replace(/'/g, "''");
  return `'${escaped}'!${range}`;
}
