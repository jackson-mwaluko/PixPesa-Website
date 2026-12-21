import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { matchRsvpRoute } from './rsvp/route.js';
import { analyticsConsent, loadAnalytics } from './analytics.js';
// Fonts are bundled with the site, not loaded from Google, so visitors'
// browsers don't contact a third party just to draw text.
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/manrope/800.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import './index.css';

// /rsvp/<token> and /events/<code> are Events & Invitations pages, loaded
// on demand so their fonts and QR code don't weigh down the marketing site.
const RsvpPage = lazy(() => import('./rsvp/RsvpPage.jsx'));
const rsvpRoute = matchRsvpRoute(window.location.pathname);

if (analyticsConsent() === 'granted') loadAnalytics();

createRoot(document.getElementById('root')).render(
  rsvpRoute ? <Suspense fallback={null}><RsvpPage route={rsvpRoute} /></Suspense> : <App />,
);
