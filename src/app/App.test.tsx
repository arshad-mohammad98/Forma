import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { AppRoutes } from '@/app/App';

function renderAt(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('Forma Phase 1A workspace layout and navigation', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the intentional Home workspace and omits Phase 0 verification views', () => {
    renderAt('/');

    expect(screen.getByRole('heading', { level: 1, name: 'Home' })).toBeInTheDocument();
    expect(screen.getByText(/today's study plan/i)).toBeInTheDocument();
    expect(screen.getByText(/continue learning/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: /phase 0 verification/i }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /light theme tokens/i })).not.toBeInTheDocument();
    expect(document.title).toBe('Home — Forma');
  });

  it('navigates between workspace routes and handles unknown routes', async () => {
    const user = userEvent.setup();
    renderAt('/');

    const [libraryLink] = screen.getAllByRole('link', { name: 'Library' });
    expect(libraryLink).toBeDefined();
    if (libraryLink) {
      await user.click(libraryLink);
    }

    expect(screen.getByRole('heading', { level: 1, name: 'Library' })).toBeInTheDocument();
    expect(document.title).toBe('Library — Forma');

    renderAt('/missing-destination');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /return to home/i })).toHaveAttribute('href', '/');
  });

  it('persists sidebar collapse preference in localStorage', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt('/');

    const collapseBtn = screen.getByRole('button', { name: 'Collapse sidebar' });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');

    await user.click(collapseBtn);

    const expandBtn = screen.getByRole('button', { name: 'Expand sidebar' });
    expect(expandBtn).toHaveAttribute('aria-expanded', 'false');
    expect(window.localStorage.getItem('forma.sidebar.collapsed')).toBe('true');

    unmount();
    renderAt('/');
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('supports Ctrl+K page search, keyboard selection, and Escape focus restoration', async () => {
    const user = userEvent.setup();
    renderAt('/');

    const searchTrigger = screen.getByRole('button', { name: 'Search workspace pages' });
    searchTrigger.focus();
    await user.click(searchTrigger);

    const searchInput = screen.getByRole('combobox');
    expect(searchInput).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(searchTrigger).toHaveFocus();

    await user.keyboard('{Control>}k{/Control}');
    const reopenedInput = screen.getByRole('combobox');
    await user.type(reopenedInput, 'Folders');
    await user.keyboard('{Enter}');

    expect(screen.getByRole('heading', { level: 1, name: 'Folders' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('opens the mobile drawer, closes on Escape, and restores focus to the trigger', async () => {
    const user = userEvent.setup();
    renderAt('/');

    const mobileMenuTrigger = screen.getByRole('button', { name: 'Open navigation menu' });
    await user.click(mobileMenuTrigger);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mobileMenuTrigger).toHaveFocus();
  });
});
