import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { profile, type Project } from '../data/profile';
import { Projects } from './Projects';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('portfolio sections', () => {
  it('renders all section headings and every published project', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /loop log/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /trials/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /archive/i })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /github activity/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /authorities/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /how i work/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^now$/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /final checkpoint/i })).toBeInTheDocument();

    for (const project of profile.projects) {
      expect(screen.getByRole('heading', { name: project.title })).toBeInTheDocument();
    }

    expect(document.querySelectorAll('.skill-group.spotlight-card')).toHaveLength(
      profile.skillGroups.length,
    );
  });

  it('shows the real project preview image when provided', () => {
    render(<App />);

    const preview = screen.getByRole('img', { name: /kalkulab web app/i });
    expect(preview).toHaveAttribute('src', '/projects/aplikasi-turunan.webp');
    expect(preview).toHaveAttribute('width', '1920');
    expect(preview).toHaveAttribute('height', '1200');
    expect(preview).toHaveAttribute('loading', 'lazy');
    expect(
      screen.getByRole('link', { name: /open aplikasi turunan live app/i }),
    ).toHaveAttribute('href', 'https://aplikasi-turunan-orpin.vercel.app');
    const aplikasiCard = preview.closest('article')!;
    expect(
      within(aplikasiCard).getByRole('link', { name: /view source/i }),
    ).toHaveAttribute('href', 'https://github.com/IYYO0/aplikasi-turunan');
  });

  it('shows the Daycast project with its preview image, live app link, and GitHub source link', () => {
    render(<App />);

    const preview = screen.getByRole('img', { name: /daycast mood weather station/i });
    expect(preview).toHaveAttribute('src', '/projects/daycast.webp');
    expect(preview).toHaveAttribute('width', '1920');
    expect(preview).toHaveAttribute('height', '1200');

    const daycastCard = preview.closest('article')!;
    expect(
      screen.getByRole('link', { name: /open daycast live app/i }),
    ).toHaveAttribute('href', 'https://daycast-nu.vercel.app');
    expect(
      within(daycastCard).getByRole('link', { name: /view source/i }),
    ).toHaveAttribute('href', 'https://github.com/IYYO0/daycast');
    expect(
      within(daycastCard).queryByRole('link', { name: /open project/i }),
    ).not.toBeInTheDocument();
  });

  it('renders checkpoint navigation with anchors for every section', () => {
    render(<App />);

    expect(screen.getByRole('navigation', { name: /checkpoint navigation/i })).toBeInTheDocument();
    for (const id of ['about', 'projects', 'activity', 'skills', 'approach', 'now', 'contact']) {
      expect(document.querySelector(`a[href="#${id}"]`)).toBeTruthy();
    }
  });

  it('shows a coming-soon state when no projects are published yet', () => {
    const { container } = render(<Projects projects={[]} />);
    const projects = within(container);

    expect(projects.getByText(/new trials are still being written/i)).toBeInTheDocument();
    const githubLink = projects.getByRole('link', { name: 'GitHub' });
    expect(githubLink.getAttribute('rel')).toContain('noopener');
    expect(githubLink.getAttribute('rel')).toContain('noreferrer');
  });

  it('expands and collapses project details from the toggle', async () => {
    const user = userEvent.setup();
    const project: Project = {
      id: 'test-project',
      title: 'Test Project',
      summary: 'A project used to verify the details toggle.',
      detail: 'The hidden detail copy.',
      tags: ['React', 'TypeScript'],
      href: 'https://example.com/project',
    };
    render(<Projects projects={[project]} />);

    const toggle = screen.getByRole('button', { name: /view details/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(project.detail)).not.toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText(project.detail)).toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(project.detail)).not.toBeInTheDocument();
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
