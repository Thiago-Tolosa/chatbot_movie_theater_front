import { useEffect, useRef, useState } from 'react';
import { askCineClub } from '../api';
import type { Message } from '../types';
import { Icon } from './Icon';
import { MessageBubble } from './MessageBubble';
import { ThemeToggle } from './ThemeToggle';

const MAX_HISTORY = 8;
const MAX_TEXT = 4000;
const suggestions = ['Como funciona a Sessão Secreta?', 'Qual plano inclui filmes em 35 mm?', 'O que posso perguntar?'];

type Props = { onClose: () => void; dark: boolean; onToggleTheme: () => void };
export function ChatPanel({ onClose, dark, onToggleTheme }: Props) {
  const [messages, setMessages] = useState<Message[]>([]); const [draft, setDraft] = useState(''); const [busy, setBusy] = useState(false); const [failed, setFailed] = useState<string | null>(null); const transcript = useRef<HTMLDivElement>(null); const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  useEffect(() => { const el = transcript.current; if (el) el.scrollTop = el.scrollHeight; }, [messages, busy]);
  async function send(question = draft, retry = false) { const text = question.trim(); if (!text || busy) return; const history = messages.slice(0, retry ? -1 : undefined).slice(-MAX_HISTORY).map(m => ({ ...m, text: m.text.slice(0, MAX_TEXT) })); if (!retry) { setMessages(m => [...m, { role: 'visitor', text }]); setDraft(''); } setBusy(true); setFailed(null); const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), 75000); try { const answer = await askCineClub(text, history, controller.signal); setMessages(m => [...m, { role: 'bot', text: answer }]); } catch { setFailed(text); } finally { clearTimeout(timeout); setBusy(false); } }
  const confirmation = useRef<HTMLDialogElement>(null);
  const hasBotReply = messages.some(message => message.role === 'bot');

  function finish() {
    setMessages([]);
    setDraft('');
    setFailed(null);
    onClose();
  }

  return (
    <section id="chat" className="chat" aria-labelledby="chat-title">
      <header className="chat-header">
        <button className="chat-back icon-button" onClick={onClose} aria-label="Voltar ao cartaz">
          <Icon name="back" />
        </button>
        <h2 id="chat-title" ref={title} tabIndex={-1}>Guia do CineClub</h2>
        <ThemeToggle dark={dark} onToggle={onToggleTheme} />
        <button
          type="button"
          className="finish-button"
          aria-haspopup="dialog"
          onClick={() => confirmation.current?.showModal()}
          disabled={!messages.length && !draft}
        >
          Finalizar
        </button>
      </header>

      <div className="transcript" ref={transcript}>
        <MessageBubble role="bot" text="Oi! Posso ajudar com sessões, ingressos e planos do CineClub." />
        {messages.length === 0 && (
          <section className="suggestions">
            <h3>Por onde começar?</h3>
            {suggestions.map(suggestion => (
              <button className="suggestion" key={suggestion} onClick={() => send(suggestion)}>
                {suggestion}
              </button>
            ))}
          </section>
        )}
        {messages.map((message, index) => <MessageBubble key={`${message.role}-${index}`} {...message} />)}
        {busy && (
          <div className="turn bot typing">
            <Icon name="ticket" className="avatar" />
            <div className="bubble"><span className="typing-dot" />Preparando a resposta…</div>
          </div>
        )}
      </div>

      <div className="composer">
        {!hasBotReply && (
          <p id="first-reply-notice" className="first-reply-notice">
            Após um período sem uso, o servidor pode levar cerca de 1 minuto para responder à primeira mensagem.
          </p>
        )}
        {failed && (
          <div className="send-error">
            <p role="alert">O Guia está indisponível agora.</p>
            <button className="retry-button" onClick={() => send(failed, true)}>Tentar de novo</button>
          </div>
        )}
        <form onSubmit={event => { event.preventDefault(); void send(); }}>
          <label className="sr-only" htmlFor="message-input">Sua pergunta</label>
          <textarea
            id="message-input"
            aria-describedby={hasBotReply ? undefined : 'first-reply-notice'}
            value={draft}
            onChange={event => setDraft(event.target.value)}
            placeholder="Escreva sua pergunta…"
            rows={1}
            maxLength={2000}
          />
          <button className="send-button" type="submit" disabled={busy || !draft.trim()}>Enviar</button>
        </form>
      </div>

      <dialog
        ref={confirmation}
        className="confirmation"
        aria-labelledby="confirmation-title"
        aria-describedby="confirmation-description"
      >
        <span className="confirmation-mark" aria-hidden="true"><Icon name="ticket" /></span>
        <h2 id="confirmation-title">Finalizar conversa?</h2>
        <p id="confirmation-description">O histórico da conversa será apagado.</p>
        <div className="confirmation-actions">
          <button type="button" className="finish-button" onClick={() => confirmation.current?.close()}>
            Voltar ao chat
          </button>
          <button type="button" className="send-button" onClick={finish}>Finalizar conversa</button>
        </div>
      </dialog>
    </section>
  );
}
