import React, { useEffect, useState } from 'react';
import Icon from '../components/Icon.jsx';
import ContactForm from '../components/ContactForm.jsx';
import { savedThread } from '../components/SupportThread.jsx';
import { WHATSAPP } from '../links.js';

const answers = [
  ['How do I find a payment receipt?', 'In PixPesa Business, open Activity and select the payment. On the business dashboard, open Payments and choose the transaction to print or save its receipt. In a PixPesa chat, you can also tap the payment bubble.'],
  ['A payment is missing. What should I check?', 'Check your internet connection and refresh your transaction history. For a business payment, confirm the selected business and clear any date filters. If the payment is still missing, contact support with the reference, date and amount.'],
  ['Why does my business wallet show saved data?', 'The app is showing the last saved balance. Check the timestamp next to it, reconnect and pull down on Home to refresh.'],
  ['Where can I check a payout?', 'Open Payouts on your business wallet or Balance & payouts on the dashboard. Check your payout history and settlement account. Include the payout reference if you contact us.'],
  ['How can I check business verification?', 'Open your business profile and check the verification status. Look in notifications for requests to update your documents.'],
  ['I forgot my PixPesa Business PIN. What do I do?', 'Open Settings, then Security. Select the forgotten PIN option and follow the steps to verify your account. If you cannot sign in, contact support below.'],
  ['How can I check if a voice note was played?', 'Long-press a voice note and select Message info. On the web, use the message options menu. Played at shows the first recorded playback by the recipient. A dash means no playback time is available.'],
];

export default function Support() {
  const [talk, setTalk] = useState(() => Boolean(savedThread()) || new URLSearchParams(window.location.search).get('talk') === '1');
  useEffect(() => {
    if (talk) document.getElementById('talk')?.scrollIntoView({ block: 'start' });
  }, [talk]);
  const [query, setQuery] = useState('');
  const matches = answers.filter(pair => pair.join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const chat = new URL(WHATSAPP);
  chat.searchParams.set('text', 'Hi PixPesa, I need help with my account.');
  const phone = '+' + chat.pathname.slice(1);

  useEffect(() => {
    const canonical = document.querySelector('link[rel="canonical"]');
    const previous = document.title;
    const original = canonical?.href;
    document.title = 'Help & Support · PixPesa';
    if (canonical) canonical.href = new URL('/support', original).href;
    return () => {
      document.title = previous;
      if (canonical) canonical.href = original;
    };
  }, []);

  return (
    <section className="section support-page">
      <div className="wrap">
        <p className="eyebrow">Help &amp; support</p>
        <h1>How can we help?</h1>
        <p className="muted">Find answers for PixPesa Personal and PixPesa Business.</p>
        <div className="faq-wrap">
          <div className="faq">
            <input type="search" aria-label="Search help topics" placeholder="Search receipts, payouts, PIN…" value={query} onChange={e => setQuery(e.target.value)} />
            {!matches.length && <p className="muted" role="status">No matching topics. Try another word or contact our team.</p>}
            {matches.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}<Icon name="plus" size={18} /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
          <div id="talk" style={{scrollMarginTop: '100px', minWidth: 0}}>
            {talk && <ContactForm support />}
            <aside>
            <h2>Contact PixPesa</h2>
            {!talk && <button className="btn btn-primary support-link" type="button" onClick={()=>setTalk(true)}>Talk to a person <Icon name="chat" /></button>}
            <div className="contact-ways">
              <a href={chat.href} target="_blank" rel="noopener noreferrer"><Icon name="chat" /><span><strong>WhatsApp</strong>Chat with support</span></a>
              <a href={'tel:' + phone}><Icon name="phone" /><span><strong>Call us</strong>+255 764 431 337</span></a>
              <a href="mailto:support@pixpesa.com"><Icon name="mail" /><span><strong>Email support</strong>support@pixpesa.com</span></a>
            </div>
            <p className="muted">Keep your PIN, password and one-time codes private, even when speaking with support.</p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}