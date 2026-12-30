import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LoopCheckpoint } from './LoopCheckpoint';

describe('LoopCheckpoint', () => {
  it('renders the loop state and restarts from the portrait button', () => {
    const onTriggerDeath = vi.fn();
    const { container } = render(
      <LoopCheckpoint onTriggerDeath={onTriggerDeath} loopCount={0} secretUnlocked={false} />,
    );

    expect(screen.getByText(/LOOP 01/i)).toBeInTheDocument();
    expect(container.querySelector('.hero__counter-value')).toHaveTextContent('LOOP 01');
    expect(container.querySelector('.text-reveal')).not.toBeInTheDocument();
    expect(screen.getByText(/For you, again and again\./i)).toBeInTheDocument();
    expect(screen.queryByText(/MEMORY ECHO\s*\/\//i)).not.toBeInTheDocument();

    const portrait = container.querySelector('.hero__portrait-img');
    expect(portrait).toHaveAttribute('src', '/images/dario-portrait.webp');

    fireEvent.click(screen.getByRole('button', { name: /restart the loop/i }));
    expect(onTriggerDeath).toHaveBeenCalledTimes(1);
  });

  it('activates the portrait button from the keyboard', async () => {
    const user = userEvent.setup();
    const onTriggerDeath = vi.fn();
    render(
      <LoopCheckpoint onTriggerDeath={onTriggerDeath} loopCount={0} secretUnlocked={false} />,
    );

    const portrait = screen.getByRole('button', { name: /restart the loop/i });
    portrait.focus();
    await user.keyboard('{Enter}');
    expect(onTriggerDeath).toHaveBeenCalledTimes(1);
  });

  it('shows the memory echo once the secret is unlocked', () => {
    render(<LoopCheckpoint onTriggerDeath={vi.fn()} loopCount={3} secretUnlocked />);
    expect(screen.getByText(/LOOP 04/i)).toBeInTheDocument();
    expect(screen.getByText(/MEMORY ECHO\s*\/\//i)).toBeInTheDocument();
  });

  it('marks the portrait as disabled while a rewind transition is active', () => {
    const props = {
      onTriggerDeath: vi.fn(),
      loopCount: 0,
      secretUnlocked: false,
    };
    const { rerender } = render(<LoopCheckpoint {...props} phase="dying" />);
    const portrait = screen.getByRole('button', { name: /restart the loop/i });

    expect(portrait).toHaveAttribute('aria-disabled', 'true');

    rerender(<LoopCheckpoint {...props} phase="idle" />);
    expect(portrait).not.toHaveAttribute('aria-disabled');
  });
});
