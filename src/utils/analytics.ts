import { track } from '@vercel/analytics';

export function trackEvent(name: string, data?: Record<string, string | number>): void {
  try {
    track(name, data);
  } catch {
    /* analytics nunca deve quebrar o site */
  }
}
