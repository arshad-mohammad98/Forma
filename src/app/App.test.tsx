import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '@/app/App';

function renderAt(initialPath = '/', includePreviewRoute?: boolean) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AppRoutes includePreviewRoute={includePreviewRoute} />
    </MemoryRouter>,
  );
}

describe('Forma Phase 1C workspace layout, shortcuts, and interactions', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  it('renders a time-aware greeting and unified default Quick access shortcuts cleanly', () => {
    renderAt('/');

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent(/^Good (morning|afternoon|evening)$/);
    expect(screen.queryByRole('heading', { level: 1, name: 'Home' })).not.toBeInTheDocument();

    const quickAccess = screen.getByRole('region', { name: 'Quick access' });
    expect(within(quickAccess).getByRole('link', { name: 'Inbox' })).toBeInTheDocument();
    expect(within(quickAccess).getByRole('link', { name: 'Folders' })).toBeInTheDocument();
    expect(within(quickAccess).getByRole('link', { name: 'Library' })).toBeInTheDocument();
    expect(within(quickAccess).getByRole('link', { name: 'Goals' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Pinned' })).not.toBeInTheDocument();
    expect(document.title).toBe('Forma');
  });

  it('records recently visited destinations, supports keyboard-accessible contextual pin, and clears history', async () => {
    const user = userEvent.setup();
    renderAt('/');

    const quickAccess = screen.getByRole('region', { name: 'Quick access' });
    await user.click(within(quickAccess).getByRole('link', { name: 'Library' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Library' })).toBeInTheDocument();

    const [notesLink] = screen.getAllByRole('link', { name: 'Notes' });
    expect(notesLink).toBeDefined();
    if (notesLink) await user.click(notesLink);

    const [settingsLink] = screen.getAllByRole('link', { name: 'Settings' });
    expect(settingsLink).toBeDefined();
    if (settingsLink) await user.click(settingsLink);

    const [homeLink] = screen.getAllByRole('link', { name: 'Home' });
    expect(homeLink).toBeDefined();
    if (homeLink) await user.click(homeLink);

    const recentSection = screen.getByRole('region', { name: 'Recently visited' });
    expect(within(recentSection).getByText('Notes')).toBeInTheDocument();
    expect(within(recentSection).getByText('Library')).toBeInTheDocument();
    expect(within(recentSection).queryByText('Settings')).not.toBeInTheDocument();

    // Pin Notes directly via the keyboard-accessible contextual button inside Recently visited
    const pinNotesBtn = within(recentSection).getByRole('button', {
      name: 'Pin Notes to Quick access',
    });
    pinNotesBtn.focus();
    expect(pinNotesBtn).toHaveFocus();
    await user.click(pinNotesBtn);

    const updatedQuickAccess = screen.getByRole('region', { name: 'Quick access' });
    expect(within(updatedQuickAccess).getByRole('link', { name: 'Notes' })).toBeInTheDocument();

    await user.click(within(recentSection).getByRole('button', { name: 'Clear' }));
    expect(screen.getByText(/pages you visit across forma will appear here/i)).toBeInTheDocument();
  });

  it('customises, reorders, removes all shortcuts, and restores defaults via ShortcutManagerModal', async () => {
    const user = userEvent.setup();
    renderAt('/');

    const editBtn = screen.getByRole('button', { name: 'Edit quick access shortcuts' });
    await user.click(editBtn);

    const dialog = screen.getByRole('dialog', { name: 'Customise Quick access' });
    expect(dialog).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: 'Add Notes to Quick access' }));
    await user.click(within(dialog).getByRole('button', { name: 'Move Notes earlier' }));

    await user.click(within(dialog).getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(editBtn).toHaveFocus();

    const quickAccess = screen.getByRole('region', { name: 'Quick access' });
    const links = within(quickAccess)
      .getAllByRole('link')
      .map((el) => el.textContent);
    expect(links).toEqual(['Inbox', 'Folders', 'Library', 'Notes', 'Goals']);

    // Remove all shortcuts and verify intentional empty state + restore defaults
    await user.click(editBtn);
    const reopened = screen.getByRole('dialog', { name: 'Customise Quick access' });
    for (const label of ['Inbox', 'Folders', 'Library', 'Notes', 'Goals']) {
      await user.click(within(reopened).getByRole('button', { name: `Remove ${label}` }));
    }
    await user.click(within(reopened).getByRole('button', { name: 'Done' }));

    expect(screen.getByText('No shortcuts pinned to Home.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Restore defaults' }));
    expect(
      within(screen.getByRole('region', { name: 'Quick access' }))
        .getAllByRole('link')
        .map((el) => el.textContent),
    ).toEqual(['Inbox', 'Folders', 'Library', 'Goals']);
  });

  it('migrates legacy pinned destinations on mount and preserves existing preferences', () => {
    window.localStorage.setItem(
      'forma.pinned-routes.local',
      JSON.stringify(['analytics', 'focus']),
    );
    renderAt('/');

    const quickAccess = screen.getByRole('region', { name: 'Quick access' });
    const labels = within(quickAccess)
      .getAllByRole('link')
      .map((el) => el.textContent);
    expect(labels).toEqual(['Analytics', 'Focus']);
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

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mobileMenuTrigger).toHaveFocus();
  });

  it('excludes the development preview route when preview routes are disabled in production', () => {
    renderAt('/__preview', false);

    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.queryByText('Reusable Component Preview')).not.toBeInTheDocument();
  });

  it('keeps keyboard focus inside ShortcutManagerModal when reordering reaches a list boundary', async () => {
    const user = userEvent.setup();
    renderAt('/');

    await user.click(screen.getByRole('button', { name: 'Edit quick access shortcuts' }));
    const dialog = screen.getByRole('dialog', { name: 'Customise Quick access' });

    const moveFoldersUp = within(dialog).getByRole('button', { name: 'Move Folders earlier' });
    moveFoldersUp.focus();
    expect(moveFoldersUp).toHaveFocus();
    await user.click(moveFoldersUp);

    // Move Folders earlier is now index 0 and disabled, so focus shifts to Move Folders later
    const moveFoldersDown = within(dialog).getByRole('button', { name: 'Move Folders later' });
    expect(moveFoldersDown).toHaveFocus();
    expect(moveFoldersDown).not.toBeDisabled();
  });
});
