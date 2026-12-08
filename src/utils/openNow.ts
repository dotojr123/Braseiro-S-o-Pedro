// Horário: todos os dias, 11h00 às 01h00 (America/Sao_Paulo)
const OPEN_MIN = 11 * 60;
const CLOSE_MIN = 60;

export function isOpenAtMinutes(min: number): boolean {
  return min >= OPEN_MIN || min < CLOSE_MIN;
}

export function currentSaoPauloMinutes(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  return h * 60 + m;
}
