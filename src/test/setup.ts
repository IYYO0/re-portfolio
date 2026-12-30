import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { resetGuestbookBackend } from '../lib/guestbook';

HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
HTMLMediaElement.prototype.pause = vi.fn();

beforeEach(() => {
  // Keep tests on the in-memory/local backend even when .env.local points at
  // a real shared database.
  vi.stubEnv('VITE_GUESTBOOK_DB_URL', '');
  vi.stubEnv('VITE_GUESTBOOK_DB_PATH', 'guestbook');
  resetGuestbookBackend();
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});
