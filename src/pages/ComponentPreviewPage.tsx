import { Inbox, RotateCw } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LinearProgress } from '@/components/ui/LinearProgress';
import { PageHeader } from '@/components/ui/PageHeader';
import { Sheet } from '@/components/ui/Sheet';
import { Skeleton } from '@/components/ui/Skeleton';
import { Textarea } from '@/components/ui/Textarea';
import { TextField } from '@/components/ui/TextField';
import { Toast } from '@/components/ui/Toast';

/**
 * Development-only preview page for visually verifying reusable UI primitives
 * without adding component demos to the production homepage.
 */
export function ComponentPreviewPage() {
  const [name, setName] = useState('Algorithms & Data Structures');
  const [notes, setNotes] = useState('Review graph traversal and topological sort invariants.');
  const [checked, setChecked] = useState(true);
  const [indeterminate, setIndeterminate] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(true);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Reusable Component Preview"
        subtitle="Development-only verification surface for Forma interface primitives."
      />

      <section className="space-y-3">
        <h2 className="text-text-primary text-[17px] font-medium">Buttons</h2>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary">Primary action</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button variant="secondary" loading>
            Saving
          </Button>
          <Button variant="secondary" disabled>
            Disabled
          </Button>
          <Button variant="secondary" size="icon" aria-label="Refresh preview">
            <RotateCw className="h-4 w-4" strokeWidth={1.65} aria-hidden="true" />
          </Button>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <div className="border-border bg-bg-surface space-y-4 rounded-[var(--radius-md)] border p-5">
          <h2 className="text-text-primary text-[17px] font-medium">Inputs &amp; Selection</h2>
          <TextField
            label="Space name"
            description="Used to organise notes, folders, and study goals."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            label="Target study hours"
            defaultValue="-2"
            error="Enter a non-negative number of hours."
          />
          <Textarea
            label="Session summary"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={140}
            showCharacterCount
          />
          <div className="flex flex-col gap-2.5 pt-1">
            <Checkbox
              label="Include archive in export"
              description="Exports notes and folder structure together."
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
            />
            <Checkbox
              label="Select partial topic group"
              checked={false}
              indeterminate={indeterminate}
              onChange={() => setIndeterminate((prev) => !prev)}
            />
          </div>
        </div>

        <div className="border-border bg-bg-surface space-y-5 rounded-[var(--radius-md)] border p-5">
          <h2 className="text-text-primary text-[17px] font-medium">
            Progress, Skeleton &amp; Feedback
          </h2>
          <LinearProgress label="Weekly reading target" value={68} showValue tone="accent" />
          <LinearProgress label="Completed revisions" value={100} showValue tone="completed" />
          <LinearProgress label="Pending review" value={42} showValue tone="pending" />
          <LinearProgress label="Overdue backlog" value={25} showValue tone="overdue" />

          <div className="space-y-2 pt-1">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-4/5" />
          </div>

          <Toast
            open={toastOpen}
            tone="success"
            message="Workspace preference updated"
            actionLabel="Undo"
            onAction={() => setToastOpen(false)}
            onDismiss={() => setToastOpen(false)}
            durationMs={0}
          />
          {!toastOpen ? (
            <Button size="sm" onClick={() => setToastOpen(true)}>
              Show toast
            </Button>
          ) : null}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-text-primary text-[17px] font-medium">Overlays</h2>
        <div className="flex flex-wrap gap-2.5">
          <Button onClick={() => setDialogOpen(true)}>Open Dialog</Button>
          <Button onClick={() => setSheetOpen(true)}>Open Bottom Sheet</Button>
        </div>

        <Dialog
          open={dialogOpen}
          title="Confirm workspace action"
          description="Accessible modal with Escape closing, focus trap, and focus restoration."
          onClose={() => setDialogOpen(false)}
        >
          <div className="space-y-4 px-5 py-4">
            <p className="text-text-secondary text-sm">
              Dialog focus returns to the opening trigger when dismissed.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="primary" onClick={() => setDialogOpen(false)}>
                Confirm
              </Button>
            </div>
          </div>
        </Dialog>

        <Sheet
          open={sheetOpen}
          side="bottom"
          title="Quick options"
          onClose={() => setSheetOpen(false)}
        >
          <div className="space-y-3 px-4 py-4">
            <p className="text-text-secondary text-sm">
              Mobile-first bottom sheet with safe-area padding and keyboard support.
            </p>
            <Button variant="secondary" onClick={() => setSheetOpen(false)}>
              Close sheet
            </Button>
          </div>
        </Sheet>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <EmptyState
          icon={Inbox}
          title="Empty state preview"
          description="Quiet neutral container with optional genuine actions."
          actions={<Button size="sm">Primary action</Button>}
        />
        <ErrorState
          title="Unable to load preview"
          message="Readable error boundary or fetch fallback without stack traces."
          onRetry={() => {}}
        />
      </section>
    </div>
  );
}
