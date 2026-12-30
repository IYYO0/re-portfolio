import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Hero } from './Hero';

describe('Hero', () => {
  it('renders the intro, location, say hi link, and inline theme toggle', () => {
    const { container } = render(<Hero />);

    expect(screen.getByRole('heading', { name: 'Dario' })).toBeInTheDocument();
    expect(screen.getByText(/AI Engineer \/ Student/i)).toBeInTheDocument();
    expect(screen.getByText(/Bekasi, Indonesia/i)).toBeInTheDocument();
    expect(container.querySelector('.hero__meta-link')).toHaveAttribute('href', '#contact');
    expect(container.querySelector('.hero__meta .theme-toggle')).toHaveAttribute(
      'role',
      'switch',
    );
    expect(screen.getByRole('link', { name: /view selected work/i })).toHaveAttribute(
      'href',
      '#projects',
    );
    // Browser-only canvas effects stay off in the static/jsdom fallback.
    expect(container.querySelector('.hero__rays')).not.toBeInTheDocument();
    expect(container.querySelector('.hero__noise')).not.toBeInTheDocument();
    expect(container.querySelector('.text-reveal')).not.toBeInTheDocument();
    expect(container.querySelector('.hero__actions .btn--primary')).toBeInTheDocument();
  });
});
