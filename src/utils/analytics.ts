export type AnalyticsEvent = {
  name: string;
  properties?: Record<string, string | number | boolean>;
};

let enabled = false;
let sink: ((event: AnalyticsEvent) => void) | null = null;

declare global {
  interface Window {
    gtag?: (
      command: 'event',
      eventName: string,
      params?: Record<string, string | number | boolean>
    ) => void;
  }
}

export function trackEvent(name: string, properties?: Record<string, string | number | boolean>) {
  const event: AnalyticsEvent = { name, properties };
  if (sink) {
    sink(event);
    return;
  }
  if (enabled && typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', name, properties);
  }
}

export function setAnalyticsSink(cb: (event: AnalyticsEvent) => void) {
  sink = cb;
  enabled = true;
}

export function enableAnalytics() {
  enabled = true;
}
