import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetGuestbookBackend } from '../lib/guestbook';
import { Guestbook } from './Guestbook';

beforeEach(() => {
  window.localStorage.clear();
  resetGuestbookBackend();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Guestbook', () => {
  it('renders the seeded conversation with host reply context and live badge', async () => {
    render(<Guestbook />);

    expect(screen.getByRole('heading', { name: /guestbook/i })).toBeInTheDocument();
    expect(screen.getByText(/live/i)).toBeInTheDocument();
    const feed = await screen.findByRole('log', { name: /guestbook messages/i });

    expect(
      within(feed).getAllByText(/the loop checkpoint at the bottom/i).length,
    ).toBeGreaterThan(0);
    expect(within(feed).getByText('Dario')).toBeInTheDocument();
    expect(within(feed).getByText('Host')).toBeInTheDocument();
    expect(within(feed).getByText('Bima')).toBeInTheDocument();
    expect(within(feed).getByText('Sora')).toBeInTheDocument();
    expect(within(feed).getByRole('button', { name: /replying to|reply to hana/i })).toBeInTheDocument();
  });

  it('validates the name and message before posting', async () => {
    const user = userEvent.setup();
    render(<Guestbook />);
    await screen.findByRole('log', { name: /guestbook messages/i });

    await user.click(screen.getByRole('button', { name: /send/i }));
    expect(
      await screen.findByText(/please provide your name or check "post anonymously"/i),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/your name/i), 'Ayu');
    await user.click(screen.getByRole('button', { name: /send/i }));
    expect(await screen.findByText(/message cannot be empty/i)).toBeInTheDocument();
  });

  it('posts a message, marks it as yours, and persists it after remount', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Guestbook />);
    await screen.findByRole('log', { name: /guestbook messages/i });

    await user.type(screen.getByLabelText(/your name/i), 'Ayu');
    await user.type(screen.getByLabelText(/your message/i), 'Hello from the test!');
    await user.click(screen.getByRole('button', { name: /send/i }));

    const posted = await screen.findByText('Hello from the test!');
    const row = posted.closest('.guestbook__message');
    expect(row).not.toBeNull();
    expect(within(row as HTMLElement).getByText('Ayu')).toBeInTheDocument();
    expect(within(row as HTMLElement).getByText('you')).toBeInTheDocument();
    expect(screen.getByLabelText(/your message/i)).toHaveValue('');

    unmount();
    render(<Guestbook />);
    expect(await screen.findByText('Hello from the test!')).toBeInTheDocument();
  });

  it('posts anonymously and restores the typed name when unchecked', async () => {
    const user = userEvent.setup();
    render(<Guestbook />);
    await screen.findByRole('log', { name: /guestbook messages/i });

    const nameInput = screen.getByLabelText(/your name/i);
    await user.type(nameInput, 'Ayu');
    await user.click(screen.getByLabelText(/post anonymously/i));
    expect(nameInput).toBeDisabled();
    expect(nameInput).toHaveValue('Anonymous');

    await user.type(screen.getByLabelText(/your message/i), 'Just saying hi.');
    await user.click(screen.getByRole('button', { name: /send/i }));

    const posted = await screen.findByText('Just saying hi.');
    const row = posted.closest('.guestbook__message') as HTMLElement;
    expect(within(row).getByText('Anonymous')).toBeInTheDocument();
    expect(within(row).getByText('anon')).toBeInTheDocument();
    expect(within(row).getByText('you')).toBeInTheDocument();

    await user.click(screen.getByLabelText(/post anonymously/i));
    expect(nameInput).toBeEnabled();
    expect(nameInput).toHaveValue('Ayu');
  });

  it('replies to a message and keeps the reply context', async () => {
    const user = userEvent.setup();
    render(<Guestbook />);
    await screen.findByRole('log', { name: /guestbook messages/i });

    await user.click(screen.getByRole('button', { name: 'Reply to Hana' }));
    expect(screen.getByText(/replying to/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/your message/i)).toHaveAttribute(
      'placeholder',
      'Reply to Hana...',
    );

    await user.type(screen.getByLabelText(/your name/i), 'Ayu');
    await user.type(screen.getByLabelText(/your message/i), 'Nice to meet you!');
    await user.click(screen.getByRole('button', { name: /send/i }));

    const posted = await screen.findByText('Nice to meet you!');
    const row = posted.closest('.guestbook__message') as HTMLElement;
    const quote = within(row).getByRole('button', { name: /hana/i });
    expect(quote).toHaveTextContent('Hana:');
    expect(quote).toHaveTextContent(/loop checkpoint/i);
    expect(screen.queryByText(/replying to/i)).not.toBeInTheDocument();
  });

  it('removes a message from the feed and local storage', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Guestbook />);
    await screen.findByRole('log', { name: /guestbook messages/i });
    expect(screen.getByText('Bima')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove message from Bima' }));

    expect(screen.queryByText('Bima')).not.toBeInTheDocument();
    const saved = JSON.parse(window.localStorage.getItem('dario_guestbook_messages_v1') || '[]');
    expect(saved.some((message: { name: string }) => message.name === 'Bima')).toBe(false);

    unmount();
    render(<Guestbook />);
    await screen.findByRole('log', { name: /guestbook messages/i });
    expect(screen.queryByText('Bima')).not.toBeInTheDocument();
  });

  it('renders HTML-like input as plain text and strips control characters', async () => {
    const user = userEvent.setup();
    render(<Guestbook />);
    await screen.findByRole('log', { name: /guestbook messages/i });

    fireEvent.change(screen.getByLabelText(/your name/i), {
      target: { value: '\u0007Ayu\u0000' },
    });
    fireEvent.change(screen.getByLabelText(/your message/i), {
      target: { value: '<img src=x onerror=alert(1)><script>alert(2)</script>\u0007' },
    });
    await user.click(screen.getByRole('button', { name: /send/i }));

    const posted = await screen.findByText(/<img src=x onerror=alert\(1\)>/);
    expect(posted).toHaveTextContent(
      '<img src=x onerror=alert(1)><script>alert(2)</script>',
    );
    const row = posted.closest('.guestbook__message') as HTMLElement;
    expect(within(row).getByText('Ayu')).toBeInTheDocument();
    expect(document.querySelector('.guestbook__feed img')).toBeNull();
    expect(document.querySelector('.guestbook__feed script')).toBeNull();

    const saved = JSON.parse(window.localStorage.getItem('dario_guestbook_messages_v1') || '[]');
    const stored = saved.find((message: { text: string }) =>
      message.text.includes('<img src=x'),
    );
    expect(stored.name).toBe('Ayu');
    expect(stored.text).toBe('<img src=x onerror=alert(1)><script>alert(2)</script>');
  });

  it('lets the message feed scroll natively instead of being captured by Lenis', async () => {
    render(<Guestbook />);
    const feed = await screen.findByRole('log', { name: /guestbook messages/i });

    expect(feed).toHaveAttribute('data-lenis-prevent');
  });

  it('cancels a reply draft and enforces the 300-character limit', async () => {
    const user = userEvent.setup();
    render(<Guestbook />);
    await screen.findByRole('log', { name: /guestbook messages/i });

    await user.click(screen.getByRole('button', { name: 'Reply to Hana' }));
    await user.click(screen.getByRole('button', { name: /cancel reply/i }));
    expect(screen.queryByText(/replying to/i)).not.toBeInTheDocument();

    const textarea = screen.getByLabelText(/your message/i);
    expect(textarea).toHaveAttribute('maxlength', '300');
    expect(screen.getByText('0 / 300')).toBeInTheDocument();

    fireEvent.change(textarea, { target: { value: 'x'.repeat(300) } });
    expect(screen.getByText('300 / 300')).toBeInTheDocument();

    fireEvent.change(textarea, { target: { value: 'x'.repeat(301) } });
    await user.type(screen.getByLabelText(/your name/i), 'Ayu');
    await user.click(screen.getByRole('button', { name: /send/i }));
    expect(await screen.findByText(/exceeds maximum limit of 300 characters/i)).toBeInTheDocument();
  });
});
