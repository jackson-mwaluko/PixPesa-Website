import React, { useEffect, useRef, useState } from 'react';
import { API_BASE_URL } from '../services/api';

const KEY = 'pixpesa.support.thread';

export function savedThread() {
  try { return sessionStorage.getItem(KEY); } catch { return null; }
}

export function rememberThread(token) {
  try {
    if (token) sessionStorage.setItem(KEY, token);
    else sessionStorage.removeItem(KEY);
  } catch { /* Private browsing may disallow storage. */ }
}

async function request(token, message, signal) {
  const body = new FormData();
  body.set('token', token);
  if (message) body.set('message', message);
  const response = await fetch(API_BASE_URL + '/contact/conversation/', {
    method: 'POST', body, signal, cache: 'no-store', credentials: 'omit',
  });
  if (response.status === 403 || response.status === 404) {
    rememberThread(null);
    throw new Error('This chat is unavailable. Start a new conversation.');
  }
  if (!response.ok) throw new Error(response.status === 429 ? 'Wait a moment and try again.' : 'Could not update this conversation. Please retry.');
  return response.json();
}

export default function SupportThread({ token, initial, onReset }) {
  const [thread, setThread] = useState(initial);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [syncError, setSyncError] = useState('');
  const log = useRef(null);
  const closed = thread?.closed;
  useEffect(() => {
    if (closed || sending) return;
    const controller = new AbortController();
    let timer;
    async function poll() {
      try {
        if (!document.hidden) {
          const data = await request(token, null, controller.signal);
          if (!controller.signal.aborted) { setThread(data); setSyncError(''); }
        }
      } catch (err) {
        if (!controller.signal.aborted) setSyncError(err.message);
      } finally {
        if (!controller.signal.aborted) timer = setTimeout(poll, 5000);
      }
    }
    poll();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [token, closed, sending]);
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [thread?.messages.length]);

  async function send(e) {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    setError('');
    try {
      setThread(await request(token, draft.trim()));
      setDraft('');
    } catch (err) { setError(err.message); }
    finally { setSending(false); }
  }

  return <section className="contact-form visitor-thread" aria-label="Support conversation">
    <p className="eyebrow">PixPesa support</p>
    <h3 aria-live="polite">{closed ? 'Conversation closed' : !thread ? 'Opening conversation…' :
      thread.agent ? thread.agent + ' joined your chat' : 'Waiting for a team member'}</h3>
    {thread && <p className="fine">Reference {thread.id.slice(0, 8).toUpperCase()} · {thread.subject}</p>}
    <div className="visitor-log" ref={log} role="log" aria-label="Messages">
      {thread?.messages.map(m => <div key={m.id} className={m.agent ? 'from-agent' : 'from-visitor'}>
        <strong>{m.agent || 'You'}</strong><p>{m.body}</p>
        <time dateTime={m.at}>{new Date(m.at).toLocaleString(undefined,{dateStyle:'short',timeStyle:'short'})}</time>
      </div>)}
    </div>
    {(error || syncError) && <p role="alert" className="form-error">{error || syncError}</p>}
    {thread && !closed && <form onSubmit={send}>
      <label className="field">Your message<textarea maxLength={4000} required rows="2" value={draft}
        onChange={e=>setDraft(e.target.value)} disabled={sending} placeholder="Write a reply…" /></label>
      <button className="btn btn-primary" disabled={!draft.trim() || sending}>{sending ? 'Sending…' : 'Send reply'}</button>
      <p className="fine">Keep this tab open for replies. Never share a PIN, password or one-time code.</p>
    </form>}
    <button type="button" className="btn btn-ghost" disabled={sending} onClick={()=>{
      if (!closed && thread && !window.confirm('Leave this chat? You will lose access to its replies in this browser.')) return;
      rememberThread(null);
      onReset();
    }}>{closed || !thread ? 'Start a new conversation' : 'Leave chat'}</button>
  </section>;
}