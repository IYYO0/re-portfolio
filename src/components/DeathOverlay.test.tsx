import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DeathOverlay } from './DeathOverlay';

describe('DeathOverlay', () => {
  it('renders nothing while idle', () => {
    const { container } = render(<DeathOverlay phase="idle" loopCount={0} />);
    expect(screen.queryByText(/from zero/i)).not.toBeInTheDocument();
    expect(container).toBeEmptyDOMElement();
  });

  it('renders the rewind message and hides decorative art from assistive tech', () => {
    const { container } = render(<DeathOverlay phase="dying" loopCount={1} />);
    expect(screen.getByText(/from zero/i)).toBeInTheDocument();
    expect(screen.getByText(/back to the top/i)).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveClass('death-overlay--dying');
    const art = container.querySelectorAll('svg');
    expect(art.length).toBeGreaterThan(0);
    art.forEach((svg) => expect(svg).toHaveAttribute('aria-hidden', 'true'));
  });
});
