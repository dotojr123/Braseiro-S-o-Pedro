export type MenuTabId =
  | 'entradas'
  | 'cortes'
  | 'acompanhamentos'
  | 'executivo'
  | 'sobremesas'
  | 'bebidas'
  | 'vinhos';

export type SeatingOption =
  | 'Salão Principal'
  | 'Próximo à Área Kids'
  | 'Almoço Executivo'
  | 'Mesa do Chef';

export type ReservationStatus = 'pendente' | 'confirmada' | 'cancelada';

export type WorkspaceAppName = 'gmail' | 'calendar' | 'contacts' | 'sheets';

export interface Reservation {
  id: string;
  ownerId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  date: string;
  time: string;
  partySize: string;
  seating: SeatingOption;
  notes: string;
  status: ReservationStatus;
  calendarEventId: string;
  gmailMessageId: string;
  sheetSynced: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReservationDraft {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  date: string;
  time: string;
  partySize: string;
  seating: SeatingOption;
  notes: string;
}

export interface WorkspaceLogEntry {
  id: string;
  ownerId: string;
  workspaceApp: WorkspaceAppName;
  summary: string;
  createdAt?: unknown;
}

export interface CalendarEventItem {
  id: string;
  summary: string;
  start: string;
  end: string;
  location?: string;
  htmlLink?: string;
}

export interface GmailMessageItem {
  id: string;
  threadId: string;
  snippet: string;
  subject: string;
  from: string;
  date: string;
}

export interface GoogleContactItem {
  resourceName: string;
  name: string;
  email: string;
  phone: string;
}

export interface SheetRowPreview {
  spreadsheetId: string;
  title: string;
  sheetName: string;
  rows: string[][];
}
