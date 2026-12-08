export type AnalyticsEvent = {
  name: string;
  properties?: Record<string, string | number | boolean>;
};

let enabled = false;
let sink: ((event: AnalyticsEvent) => void) | null = null;

export function trackEvent(name: string, properties?: Record<string, string | number | boolean>) {
  const event: AnalyticsEvent = { name, properties };
  if (sink) {
    sink(event);
    return;
  }
  if (enabled && typeof window !== 'undefined' && window.gtag) {
    (window as any).gtag('event', name, properties);
  }
}

export function setAnalyticsSink(cb: (event: AnalyticsEvent) => void) {
  sink = cb;
  enabled = true;
}

export function enableAnalytics() {
  enabled = true;
}
