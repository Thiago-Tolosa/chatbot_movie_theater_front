import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { askCineClub, RateLimitError } from '../api';
import type { Message } from '../types';
import { Icon } from './Icon';
import { MessageBubble } from './MessageBubble';
import { ThemeToggle } from './ThemeToggle';

const MAX_HISTORY = 8;
const MAX_TEXT = 4000;
const suggestions = ['Como funciona a Sessão Secreta?', 'Qual plano inclui filmes em 35 mm?', 'O que posso perguntar?'];

type Props = { onClose: () => void; dark: boolean; onToggleTheme: () => void };
type Cooldown = { question: string; error: RateLimitError; autoRetry: boolean };

export function ChatPanel({ onClose, dark, onToggleTheme }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('O Guia está indisponível agora.');
  const [cooldown, setCooldown] = useState<Cooldown | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const request = useRef<AbortController | null>(null);
  const blockedUntil = useRef(0);
  const transcript = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, []);
  useEffect(() => { const el = transcript.current; if (el) el.scrollTop = el.scrollHeight; }, [messages, busy]);
  useEffect(() => () => {
    const pending = request.current;
    request.current = null;
    pending?.abort();
  }, []);

  async function send(question = draft, retry = false, autoRetry = false) {
    const text = question.trim();
    if (!text || request.current || Date.now() < blockedUntil.current) return;

    const previousMessages = retry ? messages.slice(0, -1) : messages;
    const history = previousMessages.slice(-MAX_HISTORY).map(message => ({
      ...message, text: message.text.slice(0, MAX_TEXT),
    }));

    if (!retry) {
      setMessages(current => [...current, { role: 'visitor', text }]);
      setDraft('');
    } else {
      setDraft(current => current.trim() === text ? '' : current);
    }
    setBusy(true);
    setFailed(null);
    setCooldown(null);
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), 75000);

    try {
      const answer = await askCineClub(text, history, controller.signal);
      if (request.current === controller) {
        setMessages(current => [...current, { role: 'bot', text: answer }]);
      }
    } catch (error) {
      if (request.current !== controller) return;
      if (error instanceof RateLimitError) {
        blockedUntil.current = error.retryAt;
        setSecondsLeft(Math.max(0, Math.ceil((error.retryAt - Date.now()) / 1000)));
        setDraft(current => current || text);
        setCooldown({ question: text, error, autoRetry: !autoRetry });
      } else {
        setErrorMessage(error instanceof Error ? error.message : 'O Guia está indisponível agora.');
        setFailed(text);
      }
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
      }
    }
  }

  const retryAfterCooldown = useEffectEvent((question: string) => {
    void send(question, true, true);
  });

  useEffect(() => {
    if (!cooldown) return;
    let timer: ReturnType<typeof setTimeout>;

    function tick(entry: Cooldown) {
      const remaining = Math.max(0, entry.error.retryAt - Date.now());
      setSecondsLeft(Math.ceil(remaining / 1000));
      if (remaining > 0) {
        timer = setTimeout(() => tick(entry), Math.min(remaining, 1000));
      } else if (entry.autoRetry) {
        retryAfterCooldown(entry.question);
      }
    }

    timer = setTimeout(() => tick(cooldown), 0);
    return () => clearTimeout(timer);
  }, [cooldown]);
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
              <button className="suggestion" key={suggestion} disabled={busy || cooldown !== null} onClick={() => send(suggestion)}>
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
            <p role="alert">{errorMessage}</p>
            <button className="retry-button" disabled={busy} onClick={() => send(failed, true)}>Tentar de novo</button>
          </div>
        )}
        {cooldown && (
          <div className="rate-limit-notice">
            <p role="status">{cooldown.error.message}</p>
            {secondsLeft > 0 ? (
              <p>Aguarde <strong>{secondsLeft} s</strong>{cooldown.autoRetry && ' para o reenvio automático'}.</p>
            ) : !cooldown.autoRetry && (
              <button type="button" className="retry-button" disabled={busy} onClick={() => send(cooldown.question, true)}>
                Tentar de novo
              </button>
            )}
          </div>
        )}
        <form onSubmit={event => { event.preventDefault(); void send(); }}>
          <label className="sr-only" htmlFor="message-input">Sua pergunta</label>
          <textarea
            id="message-input"
            aria-describedby={hasBotReply ? undefined : 'first-reply-notice'}
            value={draft}
            readOnly={cooldown !== null}
            onChange={event => setDraft(event.target.value)}
            placeholder="Escreva sua pergunta…"
            rows={1}
            maxLength={2000}
          />
          <button className="send-button" type="submit" disabled={busy || cooldown !== null || !draft.trim()}>Enviar</button>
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
