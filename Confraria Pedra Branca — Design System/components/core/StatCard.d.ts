import * as React from 'react';

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Small metric label, e.g. "Total de Membros". */
  title: string;
  /** The headline number / value. */
  value: React.ReactNode;
  /** Icon node (a Lucide icon), tinted by `accent`. */
  icon?: React.ReactNode;
  /** Icon tint. @default "gold" */
  accent?: 'gold' | 'success' | 'blue' | 'lilac';
}

/**
 * Dashboard metric tile — label + icon over a large value.
 *
 * @startingPoint section="Core" subtitle="Dashboard metric tile" viewport="700x180"
 */
export function StatCard(props: StatCardProps): React.ReactElement;
