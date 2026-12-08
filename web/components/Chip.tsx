'use client';

import React, { ButtonHTMLAttributes, ReactNode } from 'react';
import tokens from '@/lib/tokens';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  children: ReactNode;
}

export function Chip({ active = false, children, style, ...props }: ChipProps) {
  return (
    <button
      type="button"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 16px',
        height: '40px',
        borderRadius: `${tokens.radii.sm}px`,
        backgroundColor: active ? tokens.colors.brandDark : tokens.colors.surface200,
        color: active ? tokens.colors.surface100 : tokens.colors.ink,
        fontSize: '14.5px',
        fontWeight: active ? 600 : 500,
        fontFamily: tokens.typography.sans,
        border: 'none',
        cursor: 'pointer',
        transition: 'all 0.15s ease',
        whiteSpace: 'nowrap',
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
}

export default Chip;
