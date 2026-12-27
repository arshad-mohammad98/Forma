import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/App';

function renderAt(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('Forma Phase 1B workspace layout, interactions, and persistence', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  it('renders a time-aware greeting on Home without duplicating "Home" or exposing dev jargon', () => {
    renderAt('/');

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(/^Good (morning|afternoon|evening)$/);
    expect(screen.queryByRole('heading', { level: 1, name: 'Home' })).not.toBeInTheDocument();
    const quickAccess = screen.getByRole('region', { name: 'Quick access' });
    expect(within(quickAccess).getByRole('link', { name: 'Inbox' })).toBeInTheDocument();
    expect(within(quickAccess).getByRole('link', { name: 'Folders' })).toBeInTheDocument();
    expect(within(quickAccess).getByRole('link', { name: 'Library' })).toBeInTheDocument();
    expect(within(quickAccess).getByRole('link', { name: 'Goals' })).toBeInTheDocument();
    expect(screen.queryByText(/upcoming phases/i)).not.toBeInTheDocument();
    expect(document.title).toBe('Forma');
  });

  it('records recently visited destinations, excludes Home/Settings/Trash, and clears history', async () => {
    const user = userEvent.setup();
    renderAt('/');

    const quickAccess = screen.getByRole('region', { name: 'Quick access' });
    await user.click(within(quickAccess).getByRole('link', { name: 'Library' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Library' })).toBeInTheDocument();
    expect(document.title).toBe('Library — Forma');

    const [settingsLink] = screen.getAllByRole('link', { name: 'Settings' });
    expect(settingsLink).toBeDefined();
    if (settingsLink) await user.click(settingsLink);
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();

    const [foldersLink] = screen.getAllByRole('link', { name: 'Folders' });
    expect(foldersLink).toBeDefined();
    if (foldersLink) await user.click(foldersLink);

    const [homeLink] = screen.getAllByRole('link', { name: 'Home' });
    expect(homeLink).toBeDefined();
    if (homeLink) await user.click(homeLink);

    const recentSection = screen.getByRole('region', { name: /recently visited/i });
    expect(within(recentSection).getByText('Folders')).toBeInTheDocument();
    expect(within(recentSection).getByText('Library')).toBeInTheDocument();
    expect(within(recentSection).queryByText('Settings')).not.toBeInTheDocument();

    await user.click(within(recentSection).getByRole('button', { name: 'Clear' }));
    expect(
      screen.getByText(/destinations you open across forma will appear here/i),
    ).toBeInTheDocument();
  });

  it('pins and unpins destinations with localStorage persistence across reloads', async () => {
    const user = userEvent.setup();
    const firstRender = renderAt('/');

    expect(screen.queryByRole('heading', { name: 'Pinned' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Pin Library' }));
    const pinnedSection = screen.getByRole('region', { name: 'Pinned' });
    expect(within(pinnedSection).getByRole('link', { name: 'Library' })).toBeInTheDocument();

    firstRender.unmount();

    renderAt('/');
    const persistedPinned = screen.getByRole('region', { name: 'Pinned' });
    expect(within(persistedPinned).getByRole('link', { name: 'Library' })).toBeInTheDocument();

    await user.click(within(persistedPinned).getByRole('button', { name: 'Unpin Library' }));
    expect(screen.queryByRole('heading', { name: 'Pinned' })).not.toBeInTheDocument();
  });

  it('persists desktop sidebar collapse state and handles unknown routes', async () => {
    const user = userEvent.setup();
    const { unmount } = renderAt('/');

    const collapseBtn = screen.getByRole('button', { name: 'Collapse sidebar' });
    expect(collapseBtn).toHaveAttribute('aria-expanded', 'true');
    await user.click(collapseBtn);

    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(window.localStorage.getItem('forma.sidebar.collapsed')).toBe('true');

    unmount();
    renderAt('/missing-route');
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });

  it('supports Ctrl+K search ranking, clear button, recent defaults, and Escape focus restoration', async () => {
    const user = userEvent.setup();
    renderAt('/library');
    const [homeLink] = screen.getAllByRole('link', { name: 'Home' });
    expect(homeLink).toBeDefined();
    if (homeLink) await user.click(homeLink);

    const searchTrigger = screen.getByRole('button', { name: 'Search workspace pages' });
    await user.click(searchTrigger);

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Recent')).toBeInTheDocument();

    const searchInput = screen.getByRole('combobox');
    await user.type(searchInput, 'fo');
    const options = within(dialog).getAllByRole('option');
    expect(options[0]).toHaveTextContent('Folders');
    expect(options[1]).toHaveTextContent('Focus');

    await user.click(within(dialog).getByRole('button', { name: 'Clear search query' }));
    expect(searchInput).toHaveValue('');
    expect(searchInput).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(searchTrigger).toHaveFocus();

    await user.keyboard('{Control>}k{/Control}');
    await user.type(screen.getByRole('combobox'), 'Goals');
    await user.keyboard('{Enter}');
    expect(screen.getByRole('heading', { level: 1, name: 'Goals' })).toBeInTheDocument();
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
