import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getGuestbookBackend,
  getVisitorId,
  type GuestMessage,
  type GuestMessageInput,
} from '../lib/guestbook';

function sortByTime(messages: GuestMessage[]): GuestMessage[] {
  return [...messages].sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());
}

export function useGuestbook() {
  const backend = useMemo(() => getGuestbookBackend(), []);
  const visitorId = useMemo(() => getVisitorId(), []);

  const [messages, setMessages] = useState<GuestMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function refresh(initial: boolean) {
      try {
        const next = await backend.loadMessages();
        if (!active) return;
        setMessages(sortByTime(next));
        if (initial) setError(null);
      } catch {
        if (!active) return;
        if (initial) setError('Could not load messages. Please refresh the page.');
      } finally {
        if (active && initial) setLoading(false);
      }
    }

    void refresh(true);
    const unsubscribe = backend.subscribe?.(() => void refresh(false));

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [backend]);

  const sendMessage = useCallback(
    async (input: GuestMessageInput): Promise<boolean> => {
      setSending(true);
      setError(null);
      try {
        const created = await backend.addMessage({ ...input, visitorId });
        setMessages((current) =>
          sortByTime([...current.filter((item) => item.id !== created.id), created]),
        );
        return true;
      } catch {
        setError('Failed to send message. Please try again.');
        return false;
      } finally {
        setSending(false);
      }
    },
    [backend, visitorId],
  );

  const deleteMessage = useCallback(
    async (id: string): Promise<boolean> => {
      if (!backend.deleteMessage) return false;
      setError(null);
      try {
        await backend.deleteMessage(id);
        setMessages((current) => current.filter((message) => message.id !== id));
        return true;
      } catch {
        setError('Failed to remove message. Please try again.');
        return false;
      }
    },
    [backend],
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    messages,
    loading,
    sending,
    error,
    visitorId,
    canDelete: typeof backend.deleteMessage === 'function',
    storageNote: backend.storageNote,
    sendMessage,
    deleteMessage,
    clearError,
  };
}
