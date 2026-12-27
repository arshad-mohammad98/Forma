import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Dialog } from '@/components/ui/Dialog';
import { LinearProgress } from '@/components/ui/LinearProgress';
import { Sheet } from '@/components/ui/Sheet';
import { Textarea } from '@/components/ui/Textarea';
import { TextField } from '@/components/ui/TextField';
import { Toast } from '@/components/ui/Toast';

function DialogHarness() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <div>
      <button ref={triggerRef} type="button" onClick={() => setOpen(true)}>
        Launch dialog
      </button>
      <Dialog
        open={open}
        title="Sample modal"
        returnFocusRef={triggerRef}
        onClose={() => setOpen(false)}
      >
        <div className="p-4">
          <button type="button" onClick={() => setOpen(false)}>
            Inner action
          </button>
        </div>
      </Dialog>
    </div>
  );
}

function ThrowingChild({ shouldThrow }: { readonly shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Detailed internal crash stack should stay hidden');
  }
  return <p>Recovered workspace content</p>;
}

describe('Reusable UI component library and ErrorBoundary', () => {
  it('associates TextField and Textarea labels, descriptions, counts, and errors accessibly', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <TextField label="Goal title" description="Keep titles concise" error="Title is required" />
        <Textarea label="Notes" maxLength={50} showCharacterCount defaultValue="Hello" />
      </div>,
    );

    const input = screen.getByLabelText('Goal title');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const errorEl = screen.getByRole('alert');
    expect(errorEl).toHaveTextContent('Title is required');
    expect(input.getAttribute('aria-describedby')).toContain(errorEl.id);

    expect(screen.getByText('5/50')).toBeInTheDocument();
    const textarea = screen.getByLabelText('Notes');
    await user.type(textarea, '!');
    expect(textarea).toHaveValue('Hello!');
  });

  it('supports Checkbox checked and indeterminate keyboard interaction', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label="Select folder" indeterminate onChange={onChange} />);

    const checkbox = screen.getByRole('checkbox', { name: 'Select folder' }) as HTMLInputElement;
    expect(checkbox.indeterminate).toBe(true);
    expect(checkbox).toHaveAttribute('aria-checked', 'mixed');

    checkbox.focus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('renders LinearProgress with clamped accessible ARIA values and Button loading state', () => {
    render(
      <div>
        <LinearProgress label="Reading progress" value={130} max={100} showValue />
        <Button loading>Saving</Button>
      </div>,
    );

    const bar = screen.getByRole('progressbar', { name: 'Reading progress' });
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(screen.getByText('100%')).toBeInTheDocument();

    const btn = screen.getByRole('button', { name: 'Saving' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('manages Dialog focus trapping, Escape closing, and focus restoration', async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    const trigger = screen.getByRole('button', { name: 'Launch dialog' });
    await user.click(trigger);

    const closeBtn = screen.getByRole('button', { name: 'Close Sample modal' });
    const innerBtn = screen.getByRole('button', { name: 'Inner action' });
    expect(closeBtn).toHaveFocus();

    await user.tab();
    expect(innerBtn).toHaveFocus();
    await user.tab();
    expect(closeBtn).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('renders Sheet and Toast announcements accessibly', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const onCloseSheet = vi.fn();

    render(
      <div>
        <Sheet open side="bottom" title="Capture options" onClose={onCloseSheet}>
          <p>Sheet content</p>
        </Sheet>
        <Toast
          open
          tone="success"
          message="Saved"
          actionLabel="Undo"
          onAction={onDismiss}
          onDismiss={onDismiss}
        />
      </div>,
    );

    expect(screen.getByRole('dialog', { name: 'Capture options' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Saved');

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('catches rendering errors in ErrorBoundary without leaking internal details and recovers cleanly', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    let shouldThrow = true;
    function Wrapper() {
      const [resetTick, setResetTick] = useState(0);
      return (
        <ErrorBoundary
          onReset={() => {
            shouldThrow = false;
            setResetTick((n) => n + 1);
          }}
        >
          <ThrowingChild key={resetTick} shouldThrow={shouldThrow} />
        </ErrorBoundary>
      );
    }

    render(<Wrapper />);

    expect(screen.getByRole('alert')).toHaveTextContent('Unable to display this view');
    expect(screen.queryByText(/Detailed internal crash stack/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Recovered workspace content')).toBeInTheDocument();

    spy.mockRestore();
  });
});
