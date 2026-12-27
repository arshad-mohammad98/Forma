import {
  BarChart3,
  Calendar,
  FileText,
  Folder,
  GitBranch,
  Home,
  Inbox,
  Layers,
  Library,
  RotateCw,
  Settings,
  SquareStack,
  Sun,
  Target,
  Timer,
  Trash2,
} from 'lucide-react';
import type { NavGroupId, WorkspaceRouteItem } from '@/types/navigation';

export const WORKSPACE_ROUTES: readonly WorkspaceRouteItem[] = [
  {
    id: 'home',
    path: '/',
    label: 'Home',
    group: 'primary',
    groupLabel: 'Primary',
    icon: Home,
    description: 'Daily workspace overview and quick starting points.',
    emptyNote: 'Your home workspace will assemble live plans, study progress, and revisions here.',
    contentWidth: 'wide',
    showInMobileBar: true,
  },
  {
    id: 'inbox',
    path: '/inbox',
    label: 'Inbox',
    group: 'primary',
    groupLabel: 'Primary',
    icon: Inbox,
    description: 'Uncategorised quick capture for ideas, links, files, and voice notes.',
    emptyNote:
      'Quick capture and duplicate-checked inbox items will live here once capture storage is connected.',
    contentWidth: 'reading',
    showInMobileBar: true,
  },
  {
    id: 'today',
    path: '/today',
    label: 'Today',
    group: 'primary',
    groupLabel: 'Primary',
    icon: Sun,
    description: 'Focused view of today’s scheduled tasks, deadlines, and due reviews.',
    emptyNote: 'Daily tasks, study blocks, and due revisions will appear here automatically.',
    contentWidth: 'reading',
  },
  {
    id: 'calendar',
    path: '/calendar',
    label: 'Calendar',
    group: 'primary',
    groupLabel: 'Primary',
    icon: Calendar,
    description: 'Daily, weekly, and monthly study planner respecting available hours.',
    emptyNote:
      'Time-blocked study sessions, deadline milestones, and calendar exports will live here.',
    contentWidth: 'wide',
  },
  {
    id: 'spaces',
    path: '/spaces',
    label: 'Spaces',
    group: 'learning',
    groupLabel: 'Learning',
    icon: Layers,
    description: 'Custom subject workspaces and nested topics across every area of study.',
    emptyNote:
      'Create and organise custom learning spaces and nested topics once database persistence is active.',
    contentWidth: 'wide',
  },
  {
    id: 'goals',
    path: '/goals',
    label: 'Goals',
    group: 'learning',
    groupLabel: 'Learning',
    icon: Target,
    description: 'Short-term and long-term learning targets, milestones, and proof of learning.',
    emptyNote:
      'Measurable goals, milestones, recurring tasks, and dependency checks will live here.',
    contentWidth: 'wide',
  },
  {
    id: 'roadmaps',
    path: '/roadmaps',
    label: 'Roadmaps',
    group: 'learning',
    groupLabel: 'Learning',
    icon: GitBranch,
    description: 'Node-based prerequisite paths with checklist and timeline views.',
    emptyNote:
      'Interactive node canvases and structured learning paths will be built here in a later phase.',
    contentWidth: 'wide',
  },
  {
    id: 'library',
    path: '/library',
    label: 'Library',
    group: 'knowledge',
    groupLabel: 'Knowledge',
    icon: Library,
    description: 'Unified catalogue of PDFs, links, videos, books, repositories, and courses.',
    emptyNote:
      'Saved websites, books, YouTube playlists, repositories, and attached files will appear here.',
    contentWidth: 'wide',
    showInMobileBar: true,
  },
  {
    id: 'folders',
    path: '/folders',
    label: 'Folders',
    group: 'knowledge',
    groupLabel: 'Knowledge',
    icon: Folder,
    description:
      'Hierarchical file management with future mobile camera and document scan capture.',
    emptyNote:
      'Nested folders, private storage uploads, and direct mobile photo/document capture will live here.',
    contentWidth: 'wide',
    showInMobileBar: true,
  },
  {
    id: 'notes',
    path: '/notes',
    label: 'Notes',
    group: 'knowledge',
    groupLabel: 'Knowledge',
    icon: FileText,
    description: 'Long-form Markdown notes with code blocks, math equations, and backlinks.',
    emptyNote:
      'Rich-text and Markdown notes with internal links, snapshots, and export will live here.',
    contentWidth: 'reading',
  },
  {
    id: 'flashcards',
    path: '/flashcards',
    label: 'Flashcards',
    group: 'knowledge',
    groupLabel: 'Knowledge',
    icon: SquareStack,
    description: 'Decks and active-recall cards linked to your notes, spaces, and resources.',
    emptyNote:
      'Create, tag, and organise flashcard decks across subjects once storage is connected.',
    contentWidth: 'reading',
  },
  {
    id: 'focus',
    path: '/focus',
    label: 'Focus',
    group: 'productivity',
    groupLabel: 'Productivity',
    icon: Timer,
    description: 'Pomodoro, custom timer, and stopwatch sessions with study reflections.',
    emptyNote: 'Distraction-free focus timers and logged study session notes will appear here.',
    contentWidth: 'reading',
  },
  {
    id: 'revision',
    path: '/revision',
    label: 'Revision',
    group: 'productivity',
    groupLabel: 'Productivity',
    icon: RotateCw,
    description: 'Daily spaced-repetition review queue and weak-topic tracking.',
    emptyNote: 'Your daily spaced-repetition queue and retention history will run here.',
    contentWidth: 'reading',
  },
  {
    id: 'analytics',
    path: '/analytics',
    label: 'Analytics',
    group: 'productivity',
    groupLabel: 'Productivity',
    icon: BarChart3,
    description: 'Study hours, activity heatmaps, completion trends, and time comparisons.',
    emptyNote:
      'Activity charts computed strictly from logged study sessions and reviews will appear here.',
    contentWidth: 'wide',
  },
  {
    id: 'settings',
    path: '/settings',
    label: 'Settings',
    group: 'bottom',
    groupLabel: 'Workspace',
    icon: Settings,
    description: 'Account preferences, time zone, daily study targets, and full data export.',
    emptyNote:
      'Workspace configuration, storage usage visibility, and backup exports will live here.',
    contentWidth: 'reading',
  },
  {
    id: 'trash',
    path: '/trash',
    label: 'Trash',
    group: 'bottom',
    groupLabel: 'Workspace',
    icon: Trash2,
    description: 'Recover soft-deleted folders, notes, resources, and goals.',
    emptyNote: 'Soft-deleted items awaiting restoration or permanent cleanup will appear here.',
    contentWidth: 'reading',
  },
];

export const SIDEBAR_SECTION_GROUPS: ReadonlyArray<{
  readonly id: Exclude<NavGroupId, 'bottom'>;
  readonly label?: string;
}> = [
  { id: 'primary' },
  { id: 'learning', label: 'Learning' },
  { id: 'knowledge', label: 'Knowledge' },
  { id: 'productivity', label: 'Productivity' },
];

export const MOBILE_BAR_ROUTES: readonly WorkspaceRouteItem[] = WORKSPACE_ROUTES.filter(
  (route) => route.showInMobileBar,
);

export function findRouteByPath(pathname: string): WorkspaceRouteItem | undefined {
  return WORKSPACE_ROUTES.find((route) => route.path === pathname);
}
