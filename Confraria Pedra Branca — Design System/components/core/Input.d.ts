import * as React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Field label rendered above the input. */
  label?: string;
  /** Error message rendered below; also turns the border red. */
  error?: string;
}

/**
 * Single-line text field with optional label and error state.
 */
export function Input(props: InputProps): React.ReactElement;
