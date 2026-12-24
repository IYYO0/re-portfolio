import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { profile } from '../data/profile';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('portfolio sections', () => {
  it('renders all section headings and all placeholder projects', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /loop log/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /trials/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /authorities/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /final checkpoint/i })).toBeInTheDocument();

    for (const project of profile.projects) {
      expect(screen.getByRole('heading', { name: project.title })).toBeInTheDocument();
    }
  });

  it('renders checkpoint navigation with anchors for every section', () => {
    render(<App />);

    expect(screen.getByRole('navigation', { name: /checkpoint navigation/i })).toBeInTheDocument();
    for (const id of ['about', 'projects', 'skills', 'contact']) {
      expect(document.querySelector(`a[href="#${id}"]`)).toBeTruthy();
    }
  });

  it('expands and collapses project details from the toggle', async () => {
    const user = userEvent.setup();
    render(<App />);

    const toggle = screen.getAllByRole('button', { name: /view details/i })[0];
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(profile.projects[0].detail)).not.toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(profile.projects[0].detail)).toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(profile.projects[0].detail)).not.toBeInTheDocument();
  });

  it('marks every new-tab link as safe', () => {
    render(<App />);

    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      if (link.getAttribute('target') === '_blank') {
        expect(link.getAttribute('rel')).toContain('noopener');
        expect(link.getAttribute('rel')).toContain('noreferrer');
      }
    }
  });

  it('copies the email and shows feedback', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    render(<App />);

    await user.click(screen.getByRole('button', { name: /copy email/i }));

    expect(writeText).toHaveBeenCalledWith(profile.email);
    expect(await screen.findByText(/copied/i)).toBeInTheDocument();
  });

  it('shows honest feedback when clipboard access fails', async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
    });
    const execCommand = vi.fn().mockReturnValue(false);
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: execCommand,
    });
    render(<App />);

    await user.click(screen.getByRole('button', { name: /copy email/i }));

    expect(await screen.findByText(/could not copy/i)).toBeInTheDocument();
    expect(screen.queryByText(/^copied$/i)).not.toBeInTheDocument();
  });
});
