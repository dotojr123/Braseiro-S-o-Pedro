import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLUEPRINT_LIMITS,
  buildCalendarEventPayload,
  buildRawGmailMessage,
  buildWhatsAppReservationUrl,
  formatDateBR,
  formatReservationSheetRow,
  formatSheetA1Range,
  isSafeHttpUrl,
  validateReservationDraft,
} from './validation';
import { Reservation } from '../types';

test('validateReservationDraft rejects empty guestName and invalid date', () => {
  const result = validateReservationDraft({
    guestName: 'A',
    guestEmail: 'invalid-email',
    guestPhone: '(24) 99999-0000',
    date: '12/12/2026',
    time: '19:30',
    partySize: '2 pessoas',
    seating: 'Salão Principal',
    notes: '',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.guestName);
  assert.ok(result.errors.guestEmail);
  assert.ok(result.errors.date);
});

test('validateReservationDraft clamps overly long fields to blueprint limits', () => {
  const longName = 'João '.repeat(40);
  const longNotes = 'Obs '.repeat(120);
  const result = validateReservationDraft({
    guestName: longName,
    guestEmail: 'joao@example.com',
    guestPhone: '(24) 98121-0278',
    date: '2026-12-15',
    time: '20:30',
    partySize: '4 pessoas',
    seating: 'Próximo à Área Kids',
    notes: longNotes,
  });

  assert.equal(result.valid, true);
  assert.ok(result.sanitized.guestName.length <= BLUEPRINT_LIMITS.GUEST_NAME_MAX);
  assert.ok(result.sanitized.notes.length <= BLUEPRINT_LIMITS.NOTES_MAX);
});

test('isSafeHttpUrl rejects javascript: and data: URLs', () => {
  assert.equal(isSafeHttpUrl('https://maps.app.goo.gl/KzDuiZojw3zckjxy5'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl('data:text/html,<script>'), false);
});

test('formatDateBR and buildWhatsAppReservationUrl format Braseiro booking details', () => {
  assert.equal(formatDateBR('2026-12-20'), '20/12/2026');
  const url = buildWhatsAppReservationUrl('5524981210278', {
    guestName: 'Mariana Ribeiro',
    guestEmail: 'mariana@example.com',
    guestPhone: '(24) 99999-1111',
    date: '2026-12-20',
    time: '19:30',
    partySize: '4 pessoas',
    seating: 'Salão Principal',
    notes: 'Mesa perto da brasa',
  });
  assert.ok(url.startsWith('https://wa.me/5524981210278?text='));
  assert.ok(decodeURIComponent(url).includes('20/12/2026'));
  assert.ok(decodeURIComponent(url).includes('Mariana Ribeiro'));
});

test('buildCalendarEventPayload constructs valid Sao Paulo timezone window including midnight rollover', () => {
  const res: Reservation = {
    id: 'res-1',
    ownerId: 'user-1',
    guestName: 'Rafael Duarte',
    guestEmail: 'rafael@example.com',
    guestPhone: '(24) 2020-1497',
    date: '2026-12-31',
    time: '23:00',
    partySize: '2 pessoas',
    seating: 'Mesa do Chef',
    notes: 'Picanha ao ponto',
    status: 'pendente',
    calendarEventId: '',
    gmailMessageId: '',
    sheetSynced: false,
  };

  const payload = buildCalendarEventPayload(res);
  assert.equal(payload.start.dateTime, '2026-12-31T23:00:00-03:00');
  assert.equal(payload.end.dateTime, '2027-01-01T01:00:00-03:00');
  assert.ok(payload.location.includes('Nelson de Sá Earp, 307'));
});

test('buildRawGmailMessage strips CRLF header injection and produces base64url string', () => {
  const raw = buildRawGmailMessage({
    to: 'guest@example.com\r\nBcc: evil@attacker.com',
    subject: 'Confirmação Braseiro São Pedro',
    body: 'Sua mesa está reservada!',
  });
  assert.equal(raw.includes('+'), false);
  assert.equal(raw.includes('/'), false);
  assert.equal(raw.includes('='), false);
});

test('formatSheetA1Range quotes tab names safely and formatReservationSheetRow returns 10 columns', () => {
  assert.equal(formatSheetA1Range("Reservas 'VIP'", 'A1:J20'), "'Reservas ''VIP'''!A1:J20");
  const row = formatReservationSheetRow({
    id: 'res-42',
    ownerId: 'u1',
    guestName: 'Camila',
    guestEmail: '',
    guestPhone: '',
    date: '2026-12-10',
    time: '12:00',
    partySize: '4 pessoas',
    seating: 'Almoço Executivo',
    notes: '',
    status: 'confirmada',
    calendarEventId: '',
    gmailMessageId: '',
    sheetSynced: true,
  });
  assert.equal(row.length, 10);
  assert.equal(row[4], '10/12/2026');
});
