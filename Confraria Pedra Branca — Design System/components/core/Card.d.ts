import * as React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Enable hover transition (use with inline transform/shadow on hover). */
  hover?: boolean;
  children?: React.ReactNode;
}

/**
 * Surface container for grouped content (stats, member info, forms).
 *
 * @startingPoint section="Core" subtitle="Dark surface card with header/content" viewport="700x260"
 */
export function Card(props: CardProps): React.ReactElement;
export function CardHeader(props: React.HTMLAttributes<HTMLDivElement>): React.ReactElement;
export function CardTitle(props: React.HTMLAttributes<HTMLHeadingElement>): React.ReactElement;
export function CardDescription(props: React.HTMLAttributes<HTMLParagraphElement>): React.ReactElement;
export function CardContent(props: React.HTMLAttributes<HTMLDivElement>): React.ReactElement;
export function CardFooter(props: React.HTMLAttributes<HTMLDivElement>): React.ReactElement;
