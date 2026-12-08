import React, { useCallback, useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Calendar,
  Check,
  ExternalLink,
  FileSpreadsheet,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import {
  CalendarEventItem,
  GmailMessageItem,
  GoogleContactItem,
  Reservation,
  ReservationDraft,
  SheetRowPreview,
  WorkspaceAppName,
  WorkspaceLogEntry,
} from '../types';
import {
  cancelReservation,
  listReservationsForPanel,
  listWorkspaceLogs,
  logWorkspaceAction,
  updateReservationSync,
} from '../services/firestoreService';
import {
  appendReservationsToSheet,
  createCalendarReservationEvent,
  createReservationsSpreadsheet,
  deleteCalendarEvent,
  listCalendarEvents,
  listGoogleContacts,
  listRecentGmailMessages,
  readSpreadsheetPreview,
  sendGmailConfirmation,
} from '../services/workspaceService';
import { formatDateBR, isSafeHttpUrl } from '../utils/validation';
import { plural } from '../utils/plural';

interface WorkspaceConciergeProps {
  authReady: boolean;
  user: User | null;
  accessToken: string | null;
  reservations: Reservation[];
  onReservationsChange: (items: Reservation[]) => void;
  onGoogleSignIn: () => Promise<void>;
  onLogout: () => Promise<void>;
  onOpenReserveWithPrefill: (prefill?: Partial<ReservationDraft>) => void;
}

type ConciergeTab = 'reservas' | 'calendar' | 'gmail' | 'contacts' | 'sheets';

interface PendingConfirmation {
  title: string;
  description: string;
  details: string[];
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => Promise<void>;
}

const GoogleSignInButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}> = ({ onClick, disabled, label = 'Sign in with Google' }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="gsi-material-button"
  >
    <div className="gsi-material-button-state" />
    <div className="gsi-material-button-content-wrapper">
      <div className="gsi-material-button-icon">
        <svg
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 48 48"
          style={{ display: 'block' }}
        >
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
      </div>
      <span className="gsi-material-button-contents">{label}</span>
    </div>
  </button>
);

export const WorkspaceConcierge: React.FC<WorkspaceConciergeProps> = ({
  authReady,
  user,
  accessToken,
  reservations,
  onReservationsChange,
  onGoogleSignIn,
  onLogout,
  onOpenReserveWithPrefill,
}) => {
  const [activeTab, setActiveTab] = useState<ConciergeTab>('reservas');
  const [statusBanner, setStatusBanner] = useState<string>('');
  const [errorBanner, setErrorBanner] = useState<string>('');
  const [loadingState, setLoadingState] = useState<boolean>(false);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmation | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // Calendar state
  const [calendarEvents, setCalendarEvents] = useState<CalendarEventItem[]>([]);
  // Gmail state
  const [gmailMessages, setGmailMessages] = useState<GmailMessageItem[]>([]);
  const [emailTo, setEmailTo] = useState('');
  const [emailSubject, setEmailSubject] = useState(
    'Confirmação de Reserva — Braseiro São Pedro'
  );
  const [emailBody, setEmailBody] = useState(
    'Olá! Sua mesa no Braseiro São Pedro (Rua Dr. Nelson de Sá Earp, 307 — Centro, Petrópolis/RJ) está aguardando por você. Qualquer alteração, responda este e-mail ou fale conosco pelo WhatsApp (24) 8121-0278.'
  );
  // Contacts state
  const [contacts, setContacts] = useState<GoogleContactItem[]>([]);
  const [contactFilter, setContactFilter] = useState('');
  // Sheets state
  const [spreadsheetIdInput, setSpreadsheetIdInput] = useState('');
  const [sheetPreview, setSheetPreview] = useState<SheetRowPreview | null>(null);
  const [createdSheetUrl, setCreatedSheetUrl] = useState('');
  // Audit logs
  const [logs, setLogs] = useState<WorkspaceLogEntry[]>([]);

  const recordLog = useCallback(
    async (app: WorkspaceAppName, summary: string) => {
      if (!user) return;
      try {
        const entry = await logWorkspaceAction(user.uid, app, summary);
        setLogs((prev) => [entry, ...prev].slice(0, 10));
      } catch {
        // non-blocking audit log
      }
    },
    [user]
  );

  const refreshReservationsAndLogs = useCallback(async () => {
    if (!user) return;
    setLoadingState(true);
    setErrorBanner('');
    try {
      const [resList, logList] = await Promise.all([
        listReservationsForPanel(user.uid),
        listWorkspaceLogs(user.uid),
      ]);
      onReservationsChange(resList);
      setLogs(logList);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Erro ao carregar dados do Firestore.'
      );
    } finally {
      setLoadingState(false);
    }
  }, [user, onReservationsChange]);

  useEffect(() => {
    if (authReady && user) {
      void refreshReservationsAndLogs();
    } else if (authReady && !user) {
      onReservationsChange([]);
      setLogs([]);
      setCalendarEvents([]);
      setGmailMessages([]);
      setContacts([]);
      setSheetPreview(null);
    }
  }, [authReady, user, refreshReservationsAndLogs, onReservationsChange]);

  useEffect(() => {
    if (!pendingConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmBusy) {
        setPendingConfirm(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingConfirm, confirmBusy]);

  const loadCalendar = async () => {
    if (!accessToken) return;
    setLoadingState(true);
    setErrorBanner('');
    try {
      const items = await listCalendarEvents(accessToken);
      setCalendarEvents(items);
      setStatusBanner(`${plural(items.length, 'evento carregado', 'eventos carregados')} do Google Calendar.`);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Erro ao consultar Google Calendar.'
      );
    } finally {
      setLoadingState(false);
    }
  };

  const loadGmail = async () => {
    if (!accessToken) return;
    setLoadingState(true);
    setErrorBanner('');
    try {
      const items = await listRecentGmailMessages(accessToken);
      setGmailMessages(items);
      setStatusBanner(`${plural(items.length, 'mensagem recente carregada', 'mensagens recentes carregadas')} do Gmail.`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao consultar Gmail.');
    } finally {
      setLoadingState(false);
    }
  };

  const loadContacts = async () => {
    if (!accessToken) return;
    setLoadingState(true);
    setErrorBanner('');
    try {
      const items = await listGoogleContacts(accessToken);
      setContacts(items);
      setStatusBanner(`${plural(items.length, 'contato carregado', 'contatos carregados')} do Google Contacts.`);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Erro ao carregar Google Contacts.'
      );
    } finally {
      setLoadingState(false);
    }
  };

  const handleLoadSpreadsheet = async () => {
    if (!accessToken || !spreadsheetIdInput.trim()) {
      setErrorBanner('Informe o ID da planilha Google Sheets.');
      return;
    }
    setLoadingState(true);
    setErrorBanner('');
    try {
      const preview = await readSpreadsheetPreview(
        accessToken,
        spreadsheetIdInput.trim()
      );
      setSheetPreview(preview);
      setStatusBanner(`Planilha "${preview.title}" (${preview.sheetName}) carregada.`);
      await recordLog('sheets', `Leitura da planilha ${preview.title}`);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Erro ao ler planilha Google Sheets.'
      );
    } finally {
      setLoadingState(false);
    }
  };

  const executeConfirmedAction = async () => {
    if (!pendingConfirm) return;
    setConfirmBusy(true);
    setErrorBanner('');
    try {
      await pendingConfirm.onConfirm();
      setPendingConfirm(null);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Erro ao executar operação.');
      setPendingConfirm(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  const requestCancelReservation = (res: Reservation) => {
    setPendingConfirm({
      title: 'Cancelar Reserva no Firestore?',
      description: `Deseja cancelar a reserva de ${res.guestName} para o dia ${formatDateBR(
        res.date
      )} às ${res.time}?`,
      details: [
        `Cliente: ${res.guestName} (${res.partySize})`,
        `Preferência: ${res.seating}`,
        'Esta alteração atualizará o status da reserva para "cancelada".',
      ],
      confirmLabel: 'Confirmar Cancelamento',
      destructive: true,
      onConfirm: async () => {
        await cancelReservation(res.id);
        onReservationsChange(
          reservations.map((r) => (r.id === res.id ? { ...r, status: 'cancelada' } : r))
        );
        setStatusBanner(`Reserva de ${res.guestName} cancelada.`);
      },
    });
  };

  const requestScheduleCalendarEvent = (res: Reservation) => {
    if (!accessToken) {
      setErrorBanner('Conecte sua conta Google Workspace para agendar no Calendar.');
      return;
    }
    setPendingConfirm({
      title: 'Agendar Reserva no Google Calendar?',
      description: `Será criado um evento na sua agenda principal para a reserva de ${res.guestName}.`,
      details: [
        `Evento: Braseiro São Pedro — Reserva: ${res.guestName} (${res.partySize})`,
        `Data e Hora: ${formatDateBR(res.date)} às ${res.time}`,
        'Local: Rua Dr. Nelson de Sá Earp, 307 — Centro, Petrópolis/RJ',
      ],
      confirmLabel: 'Criar Evento no Calendar',
      onConfirm: async () => {
        const created = await createCalendarReservationEvent(accessToken, res);
        await updateReservationSync(res.id, { calendarEventId: created.id });
        onReservationsChange(
          reservations.map((r) =>
            r.id === res.id ? { ...r, calendarEventId: created.id } : r
          )
        );
        setCalendarEvents((prev) => [created, ...prev]);
        await recordLog('calendar', `Agendada reserva de ${res.guestName} no Calendar`);
        setStatusBanner(`Evento criado no Google Calendar para ${res.guestName}.`);
      },
    });
  };

  const requestDeleteCalendarEvent = (ev: CalendarEventItem) => {
    if (!accessToken) return;
    setPendingConfirm({
      title: 'Remover Evento do Google Calendar?',
      description: `Você está prestes a excluir permanentemente o evento "${ev.summary}" do seu Google Calendar.`,
      details: [
        `Evento: ${ev.summary}`,
        `Início: ${ev.start}`,
        'Esta ação não pode ser desfeita.',
      ],
      confirmLabel: 'Excluir Evento',
      destructive: true,
      onConfirm: async () => {
        await deleteCalendarEvent(accessToken, ev.id);
        setCalendarEvents((prev) => prev.filter((item) => item.id !== ev.id));
        await recordLog('calendar', `Excluído evento ${ev.summary} do Calendar`);
        setStatusBanner(`Evento "${ev.summary}" removido do Google Calendar.`);
      },
    });
  };

  const requestSendGmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) {
      setErrorBanner('Conecte sua conta Google Workspace para enviar e-mails.');
      return;
    }
    const to = emailTo.trim();
    if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      setErrorBanner('Informe um endereço de e-mail destinatário válido.');
      return;
    }
    setPendingConfirm({
      title: 'Enviar E-mail pelo Gmail?',
      description: 'Confirme os dados antes de disparar o e-mail em seu nome pelo Gmail.',
      details: [
        `Para: ${to}`,
        `Assunto: ${emailSubject}`,
        `Prévia: ${emailBody.slice(0, 120)}${emailBody.length > 120 ? '...' : ''}`,
      ],
      confirmLabel: 'Enviar E-mail Agora',
      onConfirm: async () => {
        const sent = await sendGmailConfirmation(accessToken, {
          to,
          subject: emailSubject,
          body: emailBody,
        });
        await recordLog('gmail', `E-mail de confirmação enviado para ${to}`);
        setStatusBanner(`E-mail enviado via Gmail (ID: ${sent.id}).`);
        setEmailTo('');
      },
    });
  };

  const prefillEmailFromReservation = (res: Reservation) => {
    setActiveTab('gmail');
    setEmailTo(res.guestEmail || user?.email || '');
    setEmailSubject(`Confirmação de Mesa — Braseiro São Pedro (${formatDateBR(res.date)})`);
    setEmailBody(
      `Olá ${res.guestName},\n\nSua reserva no Braseiro São Pedro está registrada!\n• Data: ${formatDateBR(
        res.date
      )} às ${res.time}\n• Pessoas: ${res.partySize}\n• Preferência: ${
        res.seating
      }\n• Endereço: Rua Dr. Nelson de Sá Earp, 307 — Centro, Petrópolis/RJ\n\nAguardamos você para uma experiência na brasa!`
    );
  };

  const requestCreateSpreadsheet = () => {
    if (!accessToken) return;
    setPendingConfirm({
      title: 'Criar Planilha no Google Sheets?',
      description: `Será criada uma nova planilha no Google Sheets com ${plural(reservations.length, 'reserva salva', 'reservas salvas')}.`,
      details: [
        'Título: Braseiro São Pedro — Controle de Reservas',
        'Aba: Reservas Braseiro',
        `Total de linhas a exportar: ${reservations.length + 1}`,
      ],
      confirmLabel: 'Criar e Exportar Planilha',
      onConfirm: async () => {
        const created = await createReservationsSpreadsheet(accessToken, reservations);
        setSpreadsheetIdInput(created.spreadsheetId);
        setCreatedSheetUrl(created.spreadsheetUrl);
        const preview = await readSpreadsheetPreview(accessToken, created.spreadsheetId);
        setSheetPreview(preview);
        await recordLog('sheets', `Planilha criada: ${created.title}`);
        setStatusBanner(`Planilha "${created.title}" criada e sincronizada.`);
      },
    });
  };

  const requestAppendToSheet = () => {
    if (!accessToken || !sheetPreview) return;
    if (reservations.length === 0) {
      setErrorBanner('Crie pelo menos uma reserva antes de exportar para a planilha.');
      return;
    }
    setPendingConfirm({
      title: 'Adicionar Reservas ao Google Sheets?',
      description: `${reservations.length === 1 ? 'Será adicionada 1 linha' : `Serão adicionadas ${reservations.length} linhas`} na aba "${sheetPreview.sheetName}" da planilha "${sheetPreview.title}".`,
      details: [
        `Planilha: ${sheetPreview.title}`,
        `Aba: ${sheetPreview.sheetName}`,
        `Reservas incluídas: ${reservations.length}`,
      ],
      confirmLabel: 'Confirmar Exportação',
      onConfirm: async () => {
        await appendReservationsToSheet(
          accessToken,
          sheetPreview.spreadsheetId,
          sheetPreview.sheetName,
          reservations
        );
        const updatedPreview = await readSpreadsheetPreview(
          accessToken,
          sheetPreview.spreadsheetId
        );
        setSheetPreview(updatedPreview);
        await recordLog(
          'sheets',
          `${plural(reservations.length, 'reserva exportada', 'reservas exportadas')} para ${sheetPreview.title}`
        );
        setStatusBanner(`Reservas adicionadas à planilha "${sheetPreview.title}".`);
      },
    });
  };

  const filteredContacts = contacts.filter((c) => {
    const q = contactFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
    );
  });

  return (
    <section id="concierge" className="py-16 sm:py-24">
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8">
        <header className="text-center mb-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#dfb774] mb-2">
            Concierge Digital &amp; Google Workspace
          </p>
          <h2 className="font-serif font-medium text-[clamp(2rem,4vw,2.85rem)] leading-[1.15] tracking-[0.005em] text-[#eed4a3]">
            Central de Reservas &amp; Workspace
          </h2>
          <p className="max-w-2xl mx-auto mt-2.5 text-sm font-light text-[#b7bac4]">
            Entre com sua conta Google para salvar reservas no banco de dados e sincronizar com Google Calendar, Gmail, Google Contacts e Google Sheets.
          </p>
          <div className="w-16 h-px mx-auto mt-3.5 bg-gradient-to-r from-transparent via-[#dfb774] to-transparent opacity-65" />
        </header>

        <div className="rounded-[18px] border border-[#d4a359]/25 bg-gradient-to-b from-[#1c1e26]/90 to-[#0f1015]/95 p-6 sm:p-8 shadow-[0_18px_44px_rgba(0,0,0,0.45)]">
          {/* Auth Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#d4a359]/20">
            <div>
              {user ? (
                <div className="flex items-center gap-3.5">
                  {user.photoURL && isSafeHttpUrl(user.photoURL) ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Usuário'}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full border border-[#dfb774]"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full border border-[#dfb774] bg-[#14161c] flex items-center justify-center font-serif text-base text-[#fbf1dc]">
                      {(user.displayName || user.email || 'U').slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="text-sm font-medium text-[#fbf1dc]">
                      {user.displayName || 'Convidado'}
                    </p>
                    <p className="text-xs text-[#888b96]">
                      {user.email} ·{' '}
                      {accessToken
                        ? 'Google Workspace conectado'
                        : 'Sessão Firestore ativa (reconecte para Workspace)'}
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-base font-medium text-[#fbf1dc]">
                    Acesse sua Conta Google para gerenciar reservas
                  </p>
                  <p className="text-xs text-[#888b96] mt-0.5">
                    Permissões solicitadas apenas mediante sua confirmação para Calendar, Gmail, Contatos e Planilhas.
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {(!user || !accessToken) && (
                <GoogleSignInButton
                  onClick={() => void onGoogleSignIn()}
                  label={user ? 'Reconectar Google Workspace' : 'Sign in with Google'}
                />
              )}
              {user && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenReserveWithPrefill()}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold whitespace-nowrap"
                  >
                    <Plus size={14} /> Nova Reserva
                  </button>
                  <button
                    type="button"
                    onClick={() => void onLogout()}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-full border border-[#d4a359]/30 text-xs text-[#b7bac4] hover:text-[#fbf1dc] hover:border-[#eed4a3]"
                  >
                    <LogOut size={14} /> Sair
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Feedback Banners */}
          {statusBanner && (
            <div className="mt-4 p-3 rounded-xl border border-[#d4a359]/30 bg-[#d4a359]/10 flex items-center gap-2 text-xs text-[#fbf1dc]">
              <Check size={15} className="text-[#eed4a3] shrink-0" />
              <span>{statusBanner}</span>
            </div>
          )}
          {errorBanner && (
            <div className="mt-4 p-3 rounded-xl border border-red-500/35 bg-red-500/10 flex items-center gap-2 text-xs text-red-300">
              <AlertTriangle size={15} className="shrink-0" />
              <span>{errorBanner}</span>
            </div>
          )}

          {/* Unauthenticated Preview Guide */}
          {!user ? (
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-[#d4a359]/18 bg-[#0c0d11]/75 p-4">
                <Calendar size={20} className="text-[#eed4a3] mb-2.5" />
                <h3 className="text-sm font-medium text-[#fbf1dc] mb-1">Google Calendar</h3>
                <p className="text-xs text-[#888b96] leading-relaxed">
                  Agende reservas de mesa diretamente na sua agenda com endereço e horário do Braseiro.
                </p>
              </div>
              <div className="rounded-xl border border-[#d4a359]/18 bg-[#0c0d11]/75 p-4">
                <Mail size={20} className="text-[#eed4a3] mb-2.5" />
                <h3 className="text-sm font-medium text-[#fbf1dc] mb-1">Gmail</h3>
                <p className="text-xs text-[#888b96] leading-relaxed">
                  Consulte mensagens recentes e envie confirmações de mesa personalizadas com sua aprovação.
                </p>
              </div>
              <div className="rounded-xl border border-[#d4a359]/18 bg-[#0c0d11]/75 p-4">
                <Users size={20} className="text-[#eed4a3] mb-2.5" />
                <h3 className="text-sm font-medium text-[#fbf1dc] mb-1">Google Contacts</h3>
                <p className="text-xs text-[#888b96] leading-relaxed">
                  Busque contatos salvos para preencher rapidamente nome, e-mail e telefone em reservas.
                </p>
              </div>
              <div className="rounded-xl border border-[#d4a359]/18 bg-[#0c0d11]/75 p-4">
                <FileSpreadsheet size={20} className="text-[#eed4a3] mb-2.5" />
                <h3 className="text-sm font-medium text-[#fbf1dc] mb-1">Google Sheets</h3>
                <p className="text-xs text-[#888b96] leading-relaxed">
                  Crie ou atualize planilhas com a lista completa de reservas salvas no Firestore.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Concierge Sub-Navigation */}
              <div
                role="tablist"
                aria-label="Ferramentas do Concierge"
                className="mt-6 flex flex-wrap gap-2 border-b border-white/10 pb-4"
              >
                {(
                  [
                    { id: 'reservas', label: `Minhas Reservas (${reservations.length})` },
                    { id: 'calendar', label: 'Google Calendar' },
                    { id: 'gmail', label: 'Gmail' },
                    { id: 'contacts', label: 'Google Contacts' },
                    { id: 'sheets', label: 'Google Sheets' },
                  ] as { id: ConciergeTab; label: string }[]
                ).map((t) => {
                  const isActive = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveTab(t.id)}
                      className={`press-scale relative px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap ${
                        isActive
                          ? 'text-[#14110b] font-semibold'
                          : 'bg-[#0c0d11]/80 text-[#b7bac4] border border-[#d4a359]/20 hover:text-[#fbf1dc]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="concierge-tab-pill"
                          aria-hidden="true"
                          transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                          className="absolute inset-0 rounded-full bg-[#eed4a3]"
                        />
                      )}
                      <span className="relative z-10">{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB: RESERVAS (FIRESTORE) */}
              {activeTab === 'reservas' && (
                <div className="mt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl text-[#eed4a3]">
                      Reservas Persistidas (Firestore)
                    </h3>
                    <button
                      type="button"
                      onClick={() => void refreshReservationsAndLogs()}
                      disabled={loadingState}
                      className="inline-flex items-center gap-1.5 text-xs text-[#b7bac4] hover:text-[#eed4a3]"
                    >
                      <RefreshCw size={13} className={loadingState ? 'animate-spin' : ''} />
                      Atualizar
                    </button>
                  </div>

                  {reservations.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#d4a359]/25 p-8 text-center">
                      <p className="text-sm text-[#b7bac4] mb-3">
                        Nenhuma reserva registrada ainda na sua conta.
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenReserveWithPrefill()}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold"
                      >
                        <Plus size={14} /> Criar Primeira Reserva
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {reservations.map((res) => (
                        <article
                          key={res.id}
                          className="rounded-xl border border-[#d4a359]/22 bg-[#0c0d11]/80 p-4 flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="text-base font-medium text-[#fbf1dc]">
                                  {res.guestName}
                                </h4>
                                <p className="text-xs text-[#888b96] tabular-nums">
                                  {formatDateBR(res.date)} · {res.time} · {res.partySize}
                                </p>
                              </div>
                              <span
                                className={`text-xs font-medium capitalize ${
                                  res.status === 'cancelada'
                                    ? 'text-red-400'
                                    : res.status === 'confirmada'
                                      ? 'text-emerald-400'
                                      : 'text-[#eed4a3]'
                                }`}
                              >
                                {res.status}
                              </span>
                            </div>
                            <p className="text-xs text-[#b7bac4] mt-2">
                              Preferência: {res.seating}
                              {res.notes ? ` · ${res.notes}` : ''}
                            </p>
                            {res.calendarEventId && (
                              <p className="text-[11px] text-[#dfb774] mt-1">
                                Sincronizado com Google Calendar
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                            <button
                              type="button"
                              onClick={() => requestScheduleCalendarEvent(res)}
                              disabled={res.status === 'cancelada'}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#d4a359]/30 text-xs text-[#eed4a3] hover:border-[#eed4a3] disabled:opacity-40"
                            >
                              <Calendar size={12} /> Agendar no Calendar
                            </button>
                            <button
                              type="button"
                              onClick={() => prefillEmailFromReservation(res)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#d4a359]/30 text-xs text-[#eed4a3] hover:border-[#eed4a3]"
                            >
                              <Mail size={12} /> Enviar Gmail
                            </button>
                            {res.status !== 'cancelada' && (
                              <button
                                type="button"
                                onClick={() => requestCancelReservation(res)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-red-500/30 text-xs text-red-300 hover:border-red-400 ml-auto"
                              >
                                <Trash2 size={12} /> Cancelar
                              </button>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}

                  {logs.length > 0 && (
                    <div className="pt-4 border-t border-white/10">
                      <h4 className="text-xs uppercase tracking-[0.12em] text-[#888b96] mb-2">
                        Atividade Recente do Concierge
                      </h4>
                      <ul className="space-y-1 text-xs text-[#b7bac4]">
                        {logs.slice(0, 5).map((l) => (
                          <li key={l.id}>
                            <span className="text-[#eed4a3] uppercase">{l.workspaceApp}</span> ·{' '}
                            {l.summary}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* TAB: GOOGLE CALENDAR */}
              {activeTab === 'calendar' && (
                <div className="mt-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl text-[#eed4a3]">
                        Google Calendar — Agenda Principal
                      </h3>
                      <p className="text-xs text-[#888b96]">
                        Consulte os próximos compromissos e agende reservas diretamente da aba Minhas Reservas.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void loadCalendar()}
                      disabled={!accessToken || loadingState}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold disabled:opacity-50"
                    >
                      <RefreshCw size={13} /> Carregar Eventos
                    </button>
                  </div>

                  {!accessToken ? (
                    <p className="text-xs text-[#b7bac4]">
                      Clique em “Reconectar Google Workspace” acima para autorizar a leitura da sua agenda.
                    </p>
                  ) : calendarEvents.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#d4a359]/25 p-6 text-center text-xs text-[#888b96]">
                      Clique em “Carregar Eventos” para listar os próximos eventos ou agende uma reserva na aba Minhas Reservas.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {calendarEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="rounded-xl border border-[#d4a359]/20 bg-[#0c0d11]/80 p-3.5 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-medium text-[#fbf1dc]">{ev.summary}</p>
                            <p className="text-xs text-[#888b96] tabular-nums">
                              {ev.start}
                              {ev.location ? ` · ${ev.location}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            {ev.htmlLink && isSafeHttpUrl(ev.htmlLink) && (
                              <a
                                href={ev.htmlLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#d4a359]/30 text-xs text-[#eed4a3]"
                              >
                                Abrir <ExternalLink size={12} />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() => requestDeleteCalendarEvent(ev)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-red-500/30 text-xs text-red-300 hover:border-red-400"
                            >
                              <Trash2 size={12} /> Excluir
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: GMAIL */}
              {activeTab === 'gmail' && (
                <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-serif text-xl text-[#eed4a3]">
                        Caixa de Entrada (Gmail)
                      </h3>
                      <button
                        type="button"
                        onClick={() => void loadGmail()}
                        disabled={!accessToken || loadingState}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#d4a359]/35 text-xs text-[#eed4a3] disabled:opacity-50"
                      >
                        <RefreshCw size={12} /> Carregar E-mails
                      </button>
                    </div>

                    {gmailMessages.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#d4a359]/25 p-6 text-center text-xs text-[#888b96]">
                        Clique em “Carregar E-mails” para visualizar as mensagens recentes do seu Gmail.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {gmailMessages.map((msg) => (
                          <article
                            key={msg.id}
                            className="rounded-xl border border-[#d4a359]/20 bg-[#0c0d11]/80 p-3.5"
                          >
                            <p className="text-sm font-medium text-[#fbf1dc] truncate">
                              {msg.subject}
                            </p>
                            <p className="text-[11px] text-[#dfb774] truncate">{msg.from}</p>
                            <p className="text-xs text-[#888b96] mt-1 line-clamp-2">
                              {msg.snippet}
                            </p>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-serif text-xl text-[#eed4a3] mb-3">
                      Enviar Confirmação de Reserva
                    </h3>
                    <form onSubmit={requestSendGmail} className="space-y-3">
                      <div>
                        <label
                          htmlFor="gmail-to"
                          className="block text-[0.72rem] uppercase tracking-[0.08em] text-[#eed4a3] mb-1"
                        >
                          Para (E-mail do Cliente)
                        </label>
                        <input
                          id="gmail-to"
                          type="email"
                          value={emailTo}
                          onChange={(e) => setEmailTo(e.target.value)}
                          placeholder="cliente@email.com"
                          required
                          className="w-full px-3.5 py-2 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="gmail-subject"
                          className="block text-[0.72rem] uppercase tracking-[0.08em] text-[#eed4a3] mb-1"
                        >
                          Assunto
                        </label>
                        <input
                          id="gmail-subject"
                          type="text"
                          value={emailSubject}
                          onChange={(e) => setEmailSubject(e.target.value)}
                          required
                          className="w-full px-3.5 py-2 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="gmail-body"
                          className="block text-[0.72rem] uppercase tracking-[0.08em] text-[#eed4a3] mb-1"
                        >
                          Mensagem
                        </label>
                        <textarea
                          id="gmail-body"
                          rows={4}
                          value={emailBody}
                          onChange={(e) => setEmailBody(e.target.value)}
                          required
                          className="w-full px-3.5 py-2 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-sm text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={!accessToken || loadingState}
                        className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold disabled:opacity-50"
                      >
                        <Send size={13} /> Revisar &amp; Enviar pelo Gmail
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* TAB: GOOGLE CONTACTS */}
              {activeTab === 'contacts' && (
                <div className="mt-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl text-[#eed4a3]">
                        Google Contacts — Clientes &amp; Convidados
                      </h3>
                      <p className="text-xs text-[#888b96]">
                        Selecione um contato para preencher automaticamente uma nova reserva.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void loadContacts()}
                      disabled={!accessToken || loadingState}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold disabled:opacity-50"
                    >
                      <RefreshCw size={13} /> Importar Contatos
                    </button>
                  </div>

                  {contacts.length > 0 && (
                    <div className="relative max-w-sm">
                      <Search
                        size={14}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#888b96]"
                      />
                      <input
                        type="text"
                        value={contactFilter}
                        onChange={(e) => setContactFilter(e.target.value)}
                        placeholder="Filtrar contatos..."
                        aria-label="Filtrar contatos"
                        className="w-full pl-9 pr-3.5 py-2 rounded-full bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-xs text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
                      />
                    </div>
                  )}

                  {filteredContacts.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#d4a359]/25 p-6 text-center text-xs text-[#888b96]">
                      {contacts.length === 0
                        ? 'Clique em “Importar Contatos” para listar seus contatos do Google.'
                        : 'Nenhum contato encontrado para este filtro.'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {filteredContacts.map((c) => (
                        <div
                          key={c.resourceName}
                          className="rounded-xl border border-[#d4a359]/20 bg-[#0c0d11]/80 p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#fbf1dc] truncate">
                              {c.name}
                            </p>
                            <p className="text-xs text-[#888b96] truncate">
                              {c.email || 'Sem e-mail'} {c.phone ? `· ${c.phone}` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              onOpenReserveWithPrefill({
                                guestName: c.name,
                                guestEmail: c.email,
                                guestPhone: c.phone,
                              })
                            }
                            className="px-3.5 py-1.5 rounded-full border border-[#d4a359]/35 text-xs text-[#eed4a3] whitespace-nowrap hover:border-[#eed4a3]"
                          >
                            Reservar
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB: GOOGLE SHEETS */}
              {activeTab === 'sheets' && (
                <div className="mt-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-xl text-[#eed4a3]">
                        Google Sheets — Planilha de Reservas
                      </h3>
                      <p className="text-xs text-[#888b96]">
                        Crie uma nova planilha com suas reservas ou conecte um ID de planilha existente.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={requestCreateSpreadsheet}
                      disabled={!accessToken || loadingState}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b] text-xs font-semibold disabled:opacity-50"
                    >
                      <FileSpreadsheet size={13} /> Criar Nova Planilha
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      value={spreadsheetIdInput}
                      onChange={(e) => setSpreadsheetIdInput(e.target.value)}
                      placeholder="Cole o ID da Planilha Google Sheets"
                      aria-label="ID da Planilha Google Sheets"
                      className="flex-1 px-3.5 py-2.5 rounded-[10px] bg-[#0a0b0e]/80 border border-[#d4a359]/25 text-xs text-[#f5efe6] focus:border-[#dfb774] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleLoadSpreadsheet()}
                      disabled={!accessToken || loadingState}
                      className="px-4 py-2.5 rounded-full border border-[#d4a359]/40 text-xs font-medium text-[#eed4a3] hover:border-[#eed4a3] disabled:opacity-50"
                    >
                      Ler Planilha
                    </button>
                    {sheetPreview && (
                      <button
                        type="button"
                        onClick={requestAppendToSheet}
                        disabled={!accessToken || loadingState}
                        className="px-4 py-2.5 rounded-full bg-[#eed4a3] text-[#14110b] text-xs font-semibold disabled:opacity-50"
                      >
                        Exportar Reservas
                      </button>
                    )}
                  </div>

                  {createdSheetUrl && isSafeHttpUrl(createdSheetUrl) && (
                    <a
                      href={createdSheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-[#eed4a3] hover:underline"
                    >
                      Abrir planilha criada no Google Sheets <ExternalLink size={12} />
                    </a>
                  )}

                  {sheetPreview && (
                    <div className="rounded-xl border border-[#d4a359]/20 bg-[#0c0d11]/80 p-4 overflow-x-auto">
                      <p className="text-xs text-[#eed4a3] mb-3">
                        {sheetPreview.title} · Aba: {sheetPreview.sheetName}
                      </p>
                      {sheetPreview.rows.length === 0 ? (
                        <p className="text-xs text-[#888b96]">Aba vazia.</p>
                      ) : (
                        <table className="w-full text-left border-collapse text-xs tabular-nums">
                          <tbody>
                            {sheetPreview.rows.map((row, idx) => (
                              <tr
                                key={idx}
                                className={`border-b border-white/10 ${
                                  idx === 0 ? 'text-[#eed4a3] font-semibold' : 'text-[#b7bac4]'
                                }`}
                              >
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className="py-2 px-2 whitespace-nowrap">
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Explicit Confirmation Modal for Mutating / Destructive Operations */}
      <AnimatePresence>
        {pendingConfirm && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="workspace-confirm-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            onClick={() => {
              if (!confirmBusy) setPendingConfirm(null);
            }}
            className="fixed inset-0 z-50 bg-[#06070a]/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-[18px] border border-[#d4a359]/45 bg-gradient-to-b from-[#1a1c24] to-[#111217] p-6 shadow-[0_28px_70px_rgba(0,0,0,0.85)]"
            >
              <h3
                id="workspace-confirm-title"
                className="font-serif text-2xl text-[#fbf1dc] mb-2"
              >
                {pendingConfirm.title}
              </h3>
              <p className="text-sm text-[#b7bac4] mb-4">{pendingConfirm.description}</p>

              <ul className="space-y-1.5 p-3.5 rounded-xl bg-[#0a0b0e]/80 border border-white/10 text-xs text-[#eed4a3] mb-5">
                {pendingConfirm.details.map((d, i) => (
                  <li key={i}>{d}</li>
                ))}
              </ul>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={confirmBusy}
                  onClick={() => setPendingConfirm(null)}
                  className="press-scale px-4 py-2 rounded-full border border-[#d4a359]/30 text-xs text-[#b7bac4] hover:text-[#fbf1dc] disabled:opacity-60"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={confirmBusy}
                  onClick={() => void executeConfirmedAction()}
                  className={`press-scale px-5 py-2 rounded-full text-xs font-semibold disabled:opacity-60 ${
                    pendingConfirm.destructive
                      ? 'bg-red-500 text-white hover:bg-red-600'
                      : 'bg-gradient-to-br from-[#f6deb0] to-[#d4a154] text-[#14110b]'
                  }`}
                >
                  {confirmBusy ? 'Executando...' : pendingConfirm.confirmLabel}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
