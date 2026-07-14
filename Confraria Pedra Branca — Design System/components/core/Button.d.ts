import * as React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Visual style. `default` = gold (dourado) brand button, `accent` = the
   * deep-blue CTA used for primary actions in the app (login, submit),
   * `secondary` = solid white.
   * @default "default"
   */
  variant?: 'default' | 'accent' | 'secondary' | 'success' | 'destructive' | 'outline' | 'ghost' | 'link';
  /** @default "default" */
  size?: 'sm' | 'default' | 'lg' | 'icon';
  disabled?: boolean;
  children?: React.ReactNode;
}

/**
 * Primary action button for Confraria Pedra Branca.
 *
 * @startingPoint section="Core" subtitle="Gold, accent & secondary buttons" viewport="700x180"
 */
export function Button(props: ButtonProps): React.ReactElement;
