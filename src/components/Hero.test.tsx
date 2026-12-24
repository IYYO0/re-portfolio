import { fireEvent, render, screen } from '@testing-library/react';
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

  it('shows the memory echo once the secret is unlocked', () => {
    render(<Hero onTriggerDeath={vi.fn()} loopCount={3} secretUnlocked />);
    expect(screen.getByText(/LOOP 04/i)).toBeInTheDocument();
    expect(screen.getByText(/MEMORY ECHO\s*\/\//i)).toBeInTheDocument();
  });
});
