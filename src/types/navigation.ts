import type { LucideIcon } from 'lucide-react';

export type NavGroupId = 'primary' | 'learning' | 'knowledge' | 'productivity' | 'bottom';

export type ContentWidth = 'wide' | 'reading';

export interface WorkspaceRouteItem {
  readonly id: string;
  readonly path: string;
  readonly label: string;
  readonly group: NavGroupId;
  readonly groupLabel: string;
  readonly icon: LucideIcon;
  readonly description: string;
  readonly emptyNote: string;
  readonly contentWidth: ContentWidth;
  readonly showInMobileBar?: boolean;
}
