import React, { useState } from 'react';
import { api } from '../services/api';
import { getRecaptchaToken } from '../services/recaptcha';
import Icon from './Icon.jsx';
import SupportThread, { savedThread, rememberThread } from './SupportThread.jsx';

const TOPICS = ['Business account', 'Soundbox or QR stand', 'API integration', 'Partnership', 'Support', 'Something else'];
const EMPTY = { name: '', email: '', phone: '', subject: TOPICS[0], message: '' };

export default function ContactForm({ support = false }) {
  const empty = support ? { ...EMPTY, subject: 'Support' } : EMPTY;
  const [form, setForm] = useState(empty);
  const [token, setToken] = useState(savedThread);
  const [initial, setInitial] = useState(null);
  const [state, setState] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setState('sending');
    try {
      const recaptcha_token = await getRecaptchaToken('submit');
      const result = await api.submitContact({ ...form, recaptcha_token });
      if (result.conversation?.token) {
        rememberThread(result.conversation.token);
        setInitial(result.conversation);
        setToken(result.conversation.token);
      }
      if (window.gtag) window.gtag('event', 'contact_submit', { topic: form.subject });
      setState('done');
    } catch (err) {
      setError(err?.message || 'Something went wrong. Please try again.');
      setState('idle');
    }
  };

  if (token) return <SupportThread token={token} initial={initial} onReset={() => {
    setInitial(null); setToken(null); setForm(empty); setState('idle'); setError('');
  }} />;

  if (state === 'done') {
    return (
      <div className="contact-form contact-done">
        <span className="done-tick"><Icon name="check" size={28} /></span>
        <h3>Message sent</h3>
        <p className="muted">Thanks {form.name.split(' ')[0]}. Our team replies within one business day.</p>
        <button className="btn btn-ghost" type="button" onClick={() => { setForm(empty); setState('idle'); }}>Send another</button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <p className="fine">Send your question to the PixPesa team. Replies will appear here. Never include a password, PIN or one-time code.</p>
      <div className="field-grid">
        <label className="field">Name<input required value={form.name} onChange={set('name')} autoComplete="name" /></label>
        <label className="field">Email<input required type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
        <label className="field">Phone <span className="opt">optional</span><input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" /></label>
        <label className="field">Topic
          <select value={form.subject} onChange={set('subject')}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
        </label>
        <label className="field span-2">Message<textarea required maxLength={4000} rows="4" value={form.message} onChange={set('message')} placeholder="What do you need help with?" /></label>
      </div>
      {error && <p className="form-error">{error}</p>}
      <button className="btn btn-primary" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Start conversation'}</button>
      <p className="fine">Protected by reCAPTCHA. Google's <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Privacy Policy</a> and <a href="https://policies.google.com/terms" target="_blank" rel="noreferrer">Terms</a> apply.</p>
    </form>
  );
}
