import * as React from 'react';

export interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  style?: React.CSSProperties;
}

/**
 * Binary on/off toggle with a gold "on" track.
 */
export function Switch(props: SwitchProps): React.ReactElement;
