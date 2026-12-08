import React from 'react';
import tokens from '@/lib/tokens';

interface Badge360Props {
  style?: React.CSSProperties;
  className?: string;
}

export function Badge360({ style, className }: Badge360Props) {
  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: tokens.colors.accentGold,
        color: tokens.colors.ink,
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: '0.2px',
        borderRadius: `${tokens.radii.sm}px`,
        height: '24px',
        padding: '0 10px',
        fontFamily: tokens.typography.sans,
        userSelect: 'none',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      360° VR
    </div>
  );
}

export default Badge360;
