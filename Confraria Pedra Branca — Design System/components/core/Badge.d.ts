import * as React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** @default "default" */
  variant?: 'default' | 'accent' | 'secondary' | 'success' | 'destructive' | 'warning' | 'outline' | 'solid';
  children?: React.ReactNode;
}

/**
 * Pill-shaped status label (member roles, quota status, prospect stage).
 */
export function Badge(props: BadgeProps): React.ReactElement;
