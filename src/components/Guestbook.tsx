import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useGuestbook } from '../hooks/useGuestbook';
import {
  cleanGuestMessage,
  cleanGuestName,
  GUESTBOOK_MAX_MESSAGE,
  GUESTBOOK_MAX_NAME,
  GUESTBOOK_OWNER_NAME,
  snippetFor,
  type GuestMessage,
  type GuestReply,
} from '../lib/guestbook';

function formatTime(ts: string): string {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return 'now';
  try {
    return date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  } catch {
    return 'now';
  }
}

function initialFor(name: string, host: boolean): string {
  if (name === 'Anonymous') return '?';
  if (host) return 'D';
  return (name.trim()[0] || 'U').toUpperCase();
}

function ReplyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M9 14 4 9l5-5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 9h9a7 7 0 0 1 7 7v4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="m4 12 16-7-7 16-2.2-6.8L4 12Z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

interface MessageRowProps {
  message: GuestMessage;
  isYou: boolean;
  canDelete: boolean;
  onReply: (target: GuestReply) => void;
  onRemove: (id: string) => void;
  onJumpTo: (id: string) => void;
  highlighted: boolean;
  rowRef: (id: string, node: HTMLDivElement | null) => void;
}

function MessageRow({
  message,
  isYou,
  canDelete,
  onReply,
  onRemove,
  onJumpTo,
  highlighted,
  rowRef,
}: MessageRowProps) {
  const isAnonymous = message.name === 'Anonymous';
  const isHost = !isAnonymous && message.name.trim().toLowerCase() === GUESTBOOK_OWNER_NAME;
  const initial = initialFor(message.name, isHost);

  return (
    <div
      ref={(node) => rowRef(message.id, node)}
      className={`guestbook__message${highlighted ? ' guestbook__message--highlight' : ''}`}
    >
      <span
        className={`guestbook__avatar${
          isHost
            ? ' guestbook__avatar--host'
            : isAnonymous
              ? ' guestbook__avatar--anon'
              : ''
        }`}
        aria-hidden="true"
      >
        {initial}
      </span>
      <div className="guestbook__message-body">
        <div className="guestbook__message-meta">
          <span className="guestbook__message-name">
            {message.name}
            {isHost && <span className="guestbook__badge guestbook__badge--host">Host</span>}
            {isAnonymous && <span className="guestbook__badge">anon</span>}
            {isYou && <span className="guestbook__badge">you</span>}
          </span>
          <time className="guestbook__time" dateTime={message.ts} title={message.ts}>
            {formatTime(message.ts)}
          </time>
        </div>

        {message.replyTo && (
          <button
            type="button"
            className="guestbook__quote"
            onClick={() => onJumpTo(message.replyTo!.id)}
          >
            <span className="guestbook__quote-icon" aria-hidden="true">
              <ReplyIcon />
            </span>
            <span>
              <strong>{message.replyTo.name}: </strong>
              {message.replyTo.snippet}
            </span>
          </button>
        )}

        <p className="guestbook__message-text">{message.text}</p>

        <div className="guestbook__actions">
          <button
            type="button"
            className="guestbook__reply"
            aria-label={`Reply to ${message.name}`}
            onClick={() =>
              onReply({
                id: message.id,
                name: message.name,
                snippet: snippetFor(message.text),
              })
            }
          >
            <span aria-hidden="true">
              <ReplyIcon />
            </span>
            Reply
          </button>
          {canDelete && (
            <button
              type="button"
              className="guestbook__delete"
              aria-label={`Remove message from ${message.name}`}
              onClick={() => onRemove(message.id)}
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function Guestbook() {
  const {
    messages,
    loading,
    sending,
    error,
    visitorId,
    canDelete,
    storageNote,
    sendMessage,
    deleteMessage,
    clearError,
  } = useGuestbook();

  const nameId = useId();
  const messageId = useId();
  const feedRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const didInitialScroll = useRef(false);
  const shouldScrollAfterPost = useRef(false);

  const [name, setName] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [text, setText] = useState('');
  const [replyTarget, setReplyTarget] = useState<GuestReply | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);

  function scrollFeedToBottom() {
    const feed = feedRef.current;
    if (!feed) return;
    feed.scrollTop = feed.scrollHeight;
  }

  useEffect(() => {
    if (loading || messages.length === 0) return;
    if (!didInitialScroll.current) {
      didInitialScroll.current = true;
      scrollFeedToBottom();
      return;
    }
    if (shouldScrollAfterPost.current) {
      shouldScrollAfterPost.current = false;
      scrollFeedToBottom();
    }
  }, [loading, messages]);

  function handleReply(target: GuestReply) {
    setReplyTarget(target);
    setFormError(null);
    textareaRef.current?.focus();
  }

  function handleJumpTo(id: string) {
    const node = rowRefs.current[id];
    if (!node) return;
    node.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightedId(id);
    window.setTimeout(() => {
      setHighlightedId((current) => (current === id ? null : current));
    }, 1500);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const displayName = anonymous ? 'Anonymous' : cleanGuestName(name);
    const cleanText = cleanGuestMessage(text);

    if (!displayName) {
      setFormError('Please provide your name or check "Post anonymously".');
      return;
    }
    if (displayName.length > GUESTBOOK_MAX_NAME) {
      setFormError(`Name exceeds maximum limit of ${GUESTBOOK_MAX_NAME} characters.`);
      return;
    }
    if (!cleanText) {
      setFormError('Message cannot be empty.');
      return;
    }
    if (cleanText.length > GUESTBOOK_MAX_MESSAGE) {
      setFormError(`Message exceeds maximum limit of ${GUESTBOOK_MAX_MESSAGE} characters.`);
      return;
    }

    const ok = await sendMessage({
      name: displayName,
      text: cleanText,
      replyTo: replyTarget,
    });
    if (!ok) return;

    shouldScrollAfterPost.current = true;
    setText('');
    setReplyTarget(null);
  }

  async function handleRemove(id: string) {
    const ok = await deleteMessage(id);
    if (ok && replyTarget?.id === id) {
      setReplyTarget(null);
    }
  }

  function handleAnonymousChange(checked: boolean) {
    setAnonymous(checked);
    setFormError(null);
    clearError();
  }

  function messageRowRef(id: string, node: HTMLDivElement | null) {
    rowRefs.current[id] = node;
  }

  return (
    <section className="guestbook" aria-labelledby="guestbook-title">
      <header className="guestbook__header">
        <div>
          <h3 id="guestbook-title" className="guestbook__title">
            <span className="guestbook__hash" aria-hidden="true">
              #
            </span>{' '}
            Guestbook
          </h3>
          <p className="guestbook__subtitle">Leave a message and say hello.</p>
        </div>
        <span className="guestbook__live">
          <span className="guestbook__live-dot" aria-hidden="true" />
          Live
        </span>
      </header>

      <div className="guestbook__feed-wrap">
        {loading ? (
          <div className="guestbook__empty" role="status">
            Loading messages…
          </div>
        ) : (
          <div
            ref={feedRef}
            className="guestbook__feed"
            role="log"
            aria-label="Guestbook messages"
            aria-live="polite"
            data-lenis-prevent
          >
            {messages.length === 0 ? (
              <div className="guestbook__empty">No messages yet. Be the first to say hello!</div>
            ) : (
              messages.map((message) => (
                <MessageRow
                  key={message.id}
                  message={message}
                  isYou={Boolean(visitorId) && message.visitorId === visitorId}
                  canDelete={canDelete}
                  onReply={handleReply}
                  onRemove={(id) => {
                    void handleRemove(id);
                  }}
                  onJumpTo={handleJumpTo}
                  highlighted={highlightedId === message.id}
                  rowRef={messageRowRef}
                />
              ))
            )}
          </div>
        )}
      </div>

      {error && (
        <div className="guestbook__error" role="alert">
          {error}
        </div>
      )}

      <form className="guestbook__form" onSubmit={handleSubmit} noValidate>
        {replyTarget && (
          <div className="guestbook__replying">
            <span className="guestbook__replying-text">
              <span className="guestbook__quote-icon" aria-hidden="true">
                <ReplyIcon />
              </span>
              Replying to <strong>{replyTarget.name}</strong>: {replyTarget.snippet}
            </span>
            <button
              type="button"
              className="guestbook__cancel-reply"
              aria-label="Cancel reply"
              onClick={() => setReplyTarget(null)}
            >
              ×
            </button>
          </div>
        )}

        <div className="guestbook__name-row">
          <label className="sr-only" htmlFor={nameId}>
            Your name
          </label>
          <input
            id={nameId}
            className="guestbook__input"
            type="text"
            value={anonymous ? 'Anonymous' : name}
            onChange={(event) => {
              setName(event.target.value);
              setFormError(null);
              clearError();
            }}
            disabled={anonymous}
            placeholder="Your name"
            maxLength={GUESTBOOK_MAX_NAME}
            autoComplete="nickname"
          />
          <label className="guestbook__anon">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(event) => handleAnonymousChange(event.target.checked)}
            />
            <span>Post anonymously</span>
          </label>
        </div>

        <div className="guestbook__message-row">
          <label className="sr-only" htmlFor={messageId}>
            Your message
          </label>
          <textarea
            id={messageId}
            ref={textareaRef}
            className="guestbook__input guestbook__textarea"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setFormError(null);
              clearError();
            }}
            placeholder={
              replyTarget
                ? `Reply to ${replyTarget.name}...`
                : `Write a message... (${GUESTBOOK_MAX_MESSAGE} characters max)`
            }
            maxLength={GUESTBOOK_MAX_MESSAGE}
          />
          <button type="submit" className="guestbook__send" disabled={sending}>
            <span>{sending ? 'Sending…' : 'Send'}</span>
            <span aria-hidden="true">
              <SendIcon />
            </span>
          </button>
        </div>

        <div className="guestbook__form-footer">
          <span>{storageNote}</span>
          <span className={text.length > GUESTBOOK_MAX_MESSAGE ? 'guestbook__count--over' : ''}>
            {text.length} / {GUESTBOOK_MAX_MESSAGE}
          </span>
        </div>

        {formError && (
          <div className="guestbook__error" role="alert">
            {formError}
          </div>
        )}
      </form>
    </section>
  );
}
