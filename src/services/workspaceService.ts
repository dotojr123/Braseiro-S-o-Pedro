import {
  CalendarEventItem,
  GmailMessageItem,
  GoogleContactItem,
  Reservation,
  SheetRowPreview,
} from '../types';
import {
  buildCalendarEventPayload,
  buildRawGmailMessage,
  formatReservationSheetRow,
  formatSheetA1Range,
} from '../utils/validation';

async function fetchGoogleJson<T>(
  url: string,
  accessToken: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  if (!res.ok) {
    let message = `Erro Google API (${res.status})`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) {
        message = errJson.error.message;
      }
    } catch {
      // ignore non-json body
    }
    throw new Error(message);
  }

  if (res.status === 204) {
    return {} as T;
  }

  return res.json() as Promise<T>;
}

/* ================================
 * GOOGLE CALENDAR API
 * ================================ */
export async function listCalendarEvents(accessToken: string): Promise<CalendarEventItem[]> {
  const nowIso = new Date().toISOString();
  const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(
    nowIso
  )}&maxResults=10&singleEvents=true&orderBy=startTime`;

  const data = await fetchGoogleJson<{
    items?: Array<{
      id: string;
      summary?: string;
      location?: string;
      htmlLink?: string;
      start?: { dateTime?: string; date?: string };
      end?: { dateTime?: string; date?: string };
    }>;
  }>(url, accessToken);

  return (data.items || []).map((ev) => ({
    id: ev.id,
    summary: ev.summary || '(Sem título)',
    start: ev.start?.dateTime || ev.start?.date || '',
    end: ev.end?.dateTime || ev.end?.date || '',
    location: ev.location,
    htmlLink: ev.htmlLink,
  }));
}

export async function createCalendarReservationEvent(
  accessToken: string,
  reservation: Reservation
): Promise<CalendarEventItem> {
  const payload = buildCalendarEventPayload(reservation);
  const ev = await fetchGoogleJson<{
    id: string;
    summary?: string;
    location?: string;
    htmlLink?: string;
    start?: { dateTime?: string };
    end?: { dateTime?: string };
  }>('https://www.googleapis.com/calendar/v3/calendars/primary/events', accessToken, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  return {
    id: ev.id,
    summary: ev.summary || payload.summary,
    start: ev.start?.dateTime || payload.start.dateTime,
    end: ev.end?.dateTime || payload.end.dateTime,
    location: ev.location,
    htmlLink: ev.htmlLink,
  };
}

export async function deleteCalendarEvent(
  accessToken: string,
  eventId: string
): Promise<void> {
  await fetchGoogleJson(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(eventId)}`,
    accessToken,
    { method: 'DELETE' }
  );
}

/* ================================
 * GMAIL API
 * ================================ */
export async function listRecentGmailMessages(
  accessToken: string
): Promise<GmailMessageItem[]> {
  const listData = await fetchGoogleJson<{
    messages?: Array<{ id: string; threadId: string }>;
  }>(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=6',
    accessToken
  );

  const ids = listData.messages || [];
  if (ids.length === 0) return [];

  const details = await Promise.all(
    ids.map(async (item) => {
      const msg = await fetchGoogleJson<{
        id: string;
        threadId: string;
        snippet?: string;
        payload?: {
          headers?: Array<{ name: string; value: string }>;
        };
      }>(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(
          item.id
        )}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
        accessToken
      );

      const headers = msg.payload?.headers || [];
      const getHeader = (name: string) =>
        headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

      return {
        id: msg.id,
        threadId: msg.threadId,
        snippet: msg.snippet || '',
        subject: getHeader('Subject') || '(Sem assunto)',
        from: getHeader('From') || 'Desconhecido',
        date: getHeader('Date') || '',
      };
    })
  );

  return details;
}

export async function sendGmailConfirmation(
  accessToken: string,
  params: { to: string; subject: string; body: string }
): Promise<{ id: string }> {
  const raw = buildRawGmailMessage(params);
  return fetchGoogleJson<{ id: string }>(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ raw }),
    }
  );
}

/* ================================
 * GOOGLE PEOPLE (CONTACTS) API
 * ================================ */
export async function listGoogleContacts(
  accessToken: string
): Promise<GoogleContactItem[]> {
  const data = await fetchGoogleJson<{
    connections?: Array<{
      resourceName: string;
      names?: Array<{ displayName?: string }>;
      emailAddresses?: Array<{ value?: string }>;
      phoneNumbers?: Array<{ value?: string }>;
    }>;
  }>(
    'https://people.googleapis.com/v1/people/me/connections?pageSize=25&personFields=names,emailAddresses,phoneNumbers',
    accessToken
  );

  return (data.connections || [])
    .map((c) => ({
      resourceName: c.resourceName,
      name: c.names?.[0]?.displayName || 'Contato sem nome',
      email: c.emailAddresses?.[0]?.value || '',
      phone: c.phoneNumbers?.[0]?.value || '',
    }))
    .filter((c) => c.name || c.email || c.phone);
}

/* ================================
 * GOOGLE SHEETS API
 * ================================ */
export async function createReservationsSpreadsheet(
  accessToken: string,
  reservations: Reservation[]
): Promise<{ spreadsheetId: string; title: string; sheetName: string; spreadsheetUrl: string }> {
  const sheetTitle = 'Reservas Braseiro';
  const created = await fetchGoogleJson<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  }>('https://sheets.googleapis.com/v4/spreadsheets', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: { title: 'Braseiro São Pedro — Controle de Reservas' },
      sheets: [{ properties: { title: sheetTitle } }],
    }),
  });

  const headerRow = [
    'ID',
    'Cliente',
    'E-mail',
    'Telefone',
    'Data',
    'Horário',
    'Pessoas',
    'Preferência',
    'Status',
    'Observações',
  ];
  const rows = [headerRow, ...reservations.map(formatReservationSheetRow)];
  const range = formatSheetA1Range(sheetTitle, 'A1');

  await fetchGoogleJson(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      created.spreadsheetId
    )}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({ values: rows }),
    }
  );

  return {
    spreadsheetId: created.spreadsheetId,
    title: created.properties?.title || 'Braseiro São Pedro — Controle de Reservas',
    sheetName: created.sheets?.[0]?.properties?.title || sheetTitle,
    spreadsheetUrl: created.spreadsheetUrl,
  };
}

export async function readSpreadsheetPreview(
  accessToken: string,
  spreadsheetId: string
): Promise<SheetRowPreview> {
  // Always fetch spreadsheet metadata first to identify actual tab names (never hardcode Sheet1)
  const meta = await fetchGoogleJson<{
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=properties.title,sheets.properties.title`,
    accessToken
  );

  const firstSheetName = meta.sheets?.[0]?.properties?.title;
  if (!firstSheetName) {
    throw new Error('Nenhuma aba encontrada nesta planilha.');
  }

  const range = formatSheetA1Range(firstSheetName, 'A1:J25');
  const valuesData = await fetchGoogleJson<{ values?: string[][] }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(range)}`,
    accessToken
  );

  return {
    spreadsheetId,
    title: meta.properties?.title || 'Planilha Google',
    sheetName: firstSheetName,
    rows: valuesData.values || [],
  };
}

export async function appendReservationsToSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string,
  reservations: Reservation[]
): Promise<void> {
  const range = formatSheetA1Range(sheetName, 'A1');
  const rows = reservations.map(formatReservationSheetRow);
  await fetchGoogleJson(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ values: rows }),
    }
  );
}
