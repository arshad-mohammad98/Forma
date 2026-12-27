import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '@/app/App';

describe('App foundation', () => {
  it('renders the Forma foundation heading and verification sections', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { name: /forma workspace foundation/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /phase 0 verification/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /configured typography/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /light theme tokens/i })).toBeInTheDocument();
  });

  it('filters visible sections via navigation and mobile menu controls', async () => {
    const user = userEvent.setup();
    render(<App />);

    const [typographyButton] = screen.getAllByRole('button', { name: 'Typography' });
    expect(typographyButton).toBeDefined();
    if (typographyButton) {
      await user.click(typographyButton);
    }

    expect(screen.getByRole('heading', { name: /configured typography/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /phase 0 verification/i }),
    ).not.toBeInTheDocument();

    const menuToggle = screen.getByRole('button', { name: /open navigation menu/i });
    await user.click(menuToggle);

    expect(screen.getByRole('button', { name: /close navigation menu/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });
});
