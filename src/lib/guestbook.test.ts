import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cleanGuestMessage,
  cleanGuestName,
  createLocalGuestbookBackend,
  createRestGuestbookBackend,
  GUESTBOOK_MAX_MESSAGE,
} from './guestbook';

afterEach(() => {
  window.localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('guestbook sanitization', () => {
  it('cleans control characters and whitespace from names and messages', () => {
    expect(cleanGuestName('\u0007  Ayu\u0000\n Test  ')).toBe('Ayu Test');
    expect(cleanGuestName('   ')).toBe('');
    expect(cleanGuestMessage('  hello\r\n\r\n\r\nworld\u0007\u200B  ')).toBe('hello\n\nworld');
    expect(cleanGuestMessage('   \u0001 ')).toBe('');
  });
});

describe('local guestbook backend', () => {
  it('sanitizes posts, rejects invalid input, and deletes messages', async () => {
    const backend = createLocalGuestbookBackend();
    const created = await backend.addMessage({
      name: '\u0007 Ayu \u0000',
      text: '  <b>hi</b>\u0007  ',
      visitorId: 'v_1',
    });

    expect(created.name).toBe('Ayu');
    expect(created.text).toBe('<b>hi</b>');
    const loaded = await backend.loadMessages();
    expect(loaded.some((message) => message.id === created.id)).toBe(true);

    await backend.deleteMessage!(created.id);
    expect((await backend.loadMessages()).some((message) => message.id === created.id)).toBe(false);
    expect(window.localStorage.getItem('dario_guestbook_messages_v1')).not.toContain(created.id);

    await expect(
      backend.addMessage({ name: '\u0007', text: 'hello', visitorId: 'v_1' }),
    ).rejects.toThrow(/invalid guestbook name/i);
    await expect(
      backend.addMessage({ name: 'Ayu', text: 'x'.repeat(301), visitorId: 'v_1' }),
    ).rejects.toThrow(/invalid guestbook message/i);
  });
});

describe('rest guestbook backend', () => {
  it('loads messages from Firebase-style JSON, sanitizes them, and sorts by time', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        b: { name: 'Bima', text: 'Later', ts: '2026-01-02T10:00:00.000Z', visitorId: 'v2' },
        a: { name: 'Hana', text: 'Earlier', ts: '2026-01-02T09:00:00.000Z', visitorId: 'v1' },
        evil: {
          name: '  Evil\u0000 ',
          text: `${'x'.repeat(400)}`,
          ts: '2026-01-02T11:00:00.000Z',
          visitorId: 'v3',
          replyTo: { id: 'x', name: 'Hana', snippet: 's'.repeat(120) },
        },
        bad: { name: 'Bad', text: '   ', ts: '2026-01-02T12:00:00.000Z' },
        badTs: { name: 'Bad', text: 'Hi', ts: 'not-a-date' },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const backend = createRestGuestbookBackend({
      baseUrl: 'https://example-default-rtdb.firebaseio.com/',
      path: '/guestbook/',
    });
    const messages = await backend.loadMessages();

    expect(fetchMock).toHaveBeenCalledWith(
      'https://example-default-rtdb.firebaseio.com/guestbook.json',
      undefined,
    );
    expect(messages.map((message) => message.id)).toEqual(['a', 'b', 'evil']);
    expect(messages[0]).toMatchObject({ name: 'Hana', text: 'Earlier', visitorId: 'v1' });
    expect(messages[2].name).toBe('Evil');
    expect(messages[2].text).toHaveLength(GUESTBOOK_MAX_MESSAGE);
    expect(messages[2].replyTo?.snippet).toHaveLength(80);
  });

  it('sanitizes posts and returns the created id from Firebase', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ name: '-Nabc123' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const backend = createRestGuestbookBackend({ baseUrl: 'https://example.firebaseio.com' });
    const created = await backend.addMessage({
      name: '\u0007 Ayu \u0000',
      text: '  Hello!\u0007  ',
      visitorId: 'v_1',
      replyTo: { id: 'a', name: 'Hana', snippet: 'Earlier' },
    });

    expect(created.id).toBe('-Nabc123');
    expect(created).toMatchObject({
      name: 'Ayu',
      text: 'Hello!',
      visitorId: 'v_1',
      replyTo: { id: 'a', name: 'Hana', snippet: 'Earlier' },
    });
    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toMatchObject({
      name: 'Ayu',
      text: 'Hello!',
      visitorId: 'v_1',
    });
    expect(JSON.parse(init.body).name).not.toContain('\u0007');
  });

  it('rejects over-limit posts before sending them to the remote backend', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const backend = createRestGuestbookBackend({ baseUrl: 'https://example.firebaseio.com' });

    await expect(
      backend.addMessage({ name: 'Ayu', text: 'x'.repeat(301), visitorId: 'v_1' }),
    ).rejects.toThrow(/invalid guestbook message/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
