// Google Analytics, only with the visitor's consent. Nothing is sent to
// Google until they press "Accept"; the choice is kept in this browser and
// can be changed from "Cookie settings" in the footer.
const GA_ID = 'G-D1VNPGTHLJ';
const KEY = 'pixpesa-analytics-consent';

let loaded = false;

/** 'granted', 'denied', or null when the visitor hasn't chosen yet. */
export function analyticsConsent() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

export function loadAnalytics() {
  window[`ga-disable-${GA_ID}`] = false;
  if (loaded) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

export function setAnalyticsConsent(granted) {
  try { localStorage.setItem(KEY, granted ? 'granted' : 'denied'); } catch { /* private mode: ask again next visit */ }
  if (granted) loadAnalytics();
  else window[`ga-disable-${GA_ID}`] = true; // stops a tag already loaded this visit
}
