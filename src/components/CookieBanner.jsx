import React from 'react';
import { setAnalyticsConsent } from '../analytics.js';

export default function CookieBanner({ onClose }) {
  const choose = (granted) => { setAnalyticsConsent(granted); onClose(); };
  return (
    <div className="cookie-banner" role="dialog" aria-live="polite" aria-label="Analytics cookies">
      <p>
        May we use Google Analytics to see how people use this site? It sets cookies and sends
        usage data to Google. The site works the same either way. <a href="/privacy">Privacy policy</a>
      </p>
      <div className="cookie-actions">
        <button type="button" className="btn btn-sm btn-ghost" onClick={() => choose(false)}>No, thanks</button>
        <button type="button" className="btn btn-sm btn-primary" onClick={() => choose(true)}>Accept</button>
      </div>
    </div>
  );
}
