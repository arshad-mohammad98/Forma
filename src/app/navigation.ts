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
    emptyNote: 'Your home workspace brings together pinned destinations and recent navigation.',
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
    description: 'Quick capture for uncategorised thoughts, links, and files.',
    emptyNote: 'Your inbox is clear. Capture quick thoughts, links, and incoming ideas here.',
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
    description: 'Tasks, study blocks, and reviews scheduled for today.',
    emptyNote:
      'Nothing is scheduled for today yet. Planned study blocks and due tasks will appear here.',
    contentWidth: 'reading',
  },
  {
    id: 'calendar',
    path: '/calendar',
    label: 'Calendar',
    group: 'primary',
    groupLabel: 'Primary',
    icon: Calendar,
    description: 'Daily, weekly, and monthly study planner.',
    emptyNote: 'No study sessions scheduled yet. Plan upcoming sessions and deadlines here.',
    contentWidth: 'wide',
  },
  {
    id: 'spaces',
    path: '/spaces',
    label: 'Spaces',
    group: 'learning',
    groupLabel: 'Learning',
    icon: Layers,
    description: 'Subject workspaces and nested topics across your areas of study.',
    emptyNote:
      'No learning spaces created yet. Organise subjects, nested topics, and study areas here.',
    contentWidth: 'wide',
  },
  {
    id: 'goals',
    path: '/goals',
    label: 'Goals',
    group: 'learning',
    groupLabel: 'Learning',
    icon: Target,
    description: 'Learning targets, milestones, and deadlines.',
    emptyNote: 'No learning goals set yet. Define clear targets, milestones, and deadlines here.',
    contentWidth: 'wide',
  },
  {
    id: 'roadmaps',
    path: '/roadmaps',
    label: 'Roadmaps',
    group: 'learning',
    groupLabel: 'Learning',
    icon: GitBranch,
    description: 'Prerequisite learning paths with checklist and timeline views.',
    emptyNote: 'No roadmaps created yet. Map prerequisites, milestones, and study sequences here.',
    contentWidth: 'wide',
  },
  {
    id: 'library',
    path: '/library',
    label: 'Library',
    group: 'knowledge',
    groupLabel: 'Knowledge',
    icon: Library,
    description: 'Saved books, PDFs, videos, websites, repositories, and courses.',
    emptyNote:
      'Your library is empty. Saved books, videos, links, and study materials will appear here.',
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
    description: 'Hierarchical folders for lecture notes, documents, and scans.',
    emptyNote:
      'No folders created yet. Organise lecture notes, scanned pages, and files into folders here.',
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
    description: 'Markdown notes with code blocks, equations, and backlinks.',
    emptyNote: 'No notes written yet. Draft structured study notes, snippets, and outlines here.',
    contentWidth: 'reading',
  },
  {
    id: 'flashcards',
    path: '/flashcards',
    label: 'Flashcards',
    group: 'knowledge',
    groupLabel: 'Knowledge',
    icon: SquareStack,
    description: 'Active-recall decks linked to your notes and subjects.',
    emptyNote:
      'No flashcard decks created yet. Build study cards linked to your topics and notes here.',
    contentWidth: 'reading',
  },
  {
    id: 'focus',
    path: '/focus',
    label: 'Focus',
    group: 'productivity',
    groupLabel: 'Productivity',
    icon: Timer,
    description: 'Pomodoro, custom timer, and stopwatch study sessions.',
    emptyNote:
      'No focus sessions recorded yet. Start timed study sessions and log reflections here.',
    contentWidth: 'reading',
  },
  {
    id: 'revision',
    path: '/revision',
    label: 'Revision',
    group: 'productivity',
    groupLabel: 'Productivity',
    icon: RotateCw,
    description: 'Daily spaced-repetition review queue and retention tracking.',
    emptyNote:
      'No revisions due right now. Cards scheduled for spaced repetition will appear here.',
    contentWidth: 'reading',
  },
  {
    id: 'analytics',
    path: '/analytics',
    label: 'Analytics',
    group: 'productivity',
    groupLabel: 'Productivity',
    icon: BarChart3,
    description: 'Study hours, activity trends, and subject distribution.',
    emptyNote:
      'No study activity recorded yet. Trends and study hours will reflect logged sessions here.',
    contentWidth: 'wide',
  },
  {
    id: 'settings',
    path: '/settings',
    label: 'Settings',
    group: 'bottom',
    groupLabel: 'Workspace',
    icon: Settings,
    description: 'Time zone, study targets, preferences, and data export.',
    emptyNote:
      'Workspace preferences, study targets, and full data export options will appear here.',
    contentWidth: 'reading',
  },
  {
    id: 'trash',
    path: '/trash',
    label: 'Trash',
    group: 'bottom',
    groupLabel: 'Workspace',
    icon: Trash2,
    description: 'Recover deleted folders, notes, resources, and goals.',
    emptyNote: 'Trash is empty. Recently deleted items will remain recoverable here.',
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

export function findRouteById(id: string): WorkspaceRouteItem | undefined {
  return WORKSPACE_ROUTES.find((route) => route.id === id);
}
