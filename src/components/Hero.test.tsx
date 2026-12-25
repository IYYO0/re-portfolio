import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Hero } from './Hero';

describe('Hero', () => {
  it('renders the checkpoint state and triggers death from the sigil button', () => {
    const onTriggerDeath = vi.fn();
    render(
      <Hero onTriggerDeath={onTriggerDeath} loopCount={0} secretUnlocked={false} />,
    );

    expect(screen.getByText(/LOOP 01/i)).toBeInTheDocument();
    expect(screen.queryByText(/MEMORY ECHO\s*\/\//i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /touch the sigil/i }));
    expect(onTriggerDeath).toHaveBeenCalledTimes(1);
  });

  it('activates the sigil from the keyboard', async () => {
    const user = userEvent.setup();
    const onTriggerDeath = vi.fn();
    render(
      <Hero onTriggerDeath={onTriggerDeath} loopCount={0} secretUnlocked={false} />,
    );

    const sigil = screen.getByRole('button', { name: /touch the sigil/i });
    sigil.focus();
    await user.keyboard('{Enter}');
    expect(onTriggerDeath).toHaveBeenCalledTimes(1);
  });

  it('shows the memory echo once the secret is unlocked', () => {
    render(<Hero onTriggerDeath={vi.fn()} loopCount={3} secretUnlocked />);
    expect(screen.getByText(/LOOP 04/i)).toBeInTheDocument();
    expect(screen.getByText(/MEMORY ECHO\s*\/\//i)).toBeInTheDocument();
  });

  it('marks the sigil as disabled while a return-by-death transition is active', () => {
    const props = {
      onTriggerDeath: vi.fn(),
      loopCount: 0,
      secretUnlocked: false,
    };
    const { rerender } = render(<Hero {...props} phase="dying" />);
    const sigil = screen.getByRole('button', { name: /touch the sigil/i });

    expect(sigil).toHaveAttribute('aria-disabled', 'true');

    rerender(<Hero {...props} phase="idle" />);
    expect(sigil).not.toHaveAttribute('aria-disabled');
  });
});
