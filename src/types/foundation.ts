export type CheckStatus = 'completed' | 'planned';

export interface FoundationCheck {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly status: CheckStatus;
}

export interface DesignTokenEntry {
  readonly token: string;
  readonly hex: string;
  readonly role: string;
}

export interface TypographySample {
  readonly id: string;
  readonly label: string;
  readonly familyVariable: string;
  readonly sampleText: string;
  readonly roleClass: 'font-sans' | 'font-serif' | 'font-mono';
}
