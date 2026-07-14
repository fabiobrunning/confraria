import * as React from 'react';

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Image URL; falls back to initials when absent. */
  src?: string;
  /** Full name — used for initials and alt text. */
  name?: string;
  /** Pixel diameter. @default 40 */
  size?: number;
}

/**
 * Circular member avatar with image or initials fallback.
 */
export function Avatar(props: AvatarProps): React.ReactElement;
