'use client';

import React, { ButtonHTMLAttributes, ReactNode } from 'react';
import tokens from '@/lib/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'soft' | 'dark' | 'outline-light' | 'light';
export type ButtonSize = 'normal' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'normal',
  fullWidth = false,
  icon,
  children,
  style,
  disabled,
  ...props
}: ButtonProps) {
  const isSm = size === 'sm';
  const height = isSm ? '44px' : '56px';
  const padding = isSm ? '0 20px' : '0 28px';
  const fontSize = isSm ? '15px' : '16px';

  let bg: string = tokens.colors.brand;
  let color: string = tokens.colors.surface100;
  let border: string = 'none';

  switch (variant) {
    case 'primary':
      bg = tokens.colors.brand;
      color = tokens.colors.surface100;
      break;
    case 'secondary':
      bg = tokens.colors.accent;
      color = tokens.colors.ink;
      break;
    case 'outline':
      bg = 'transparent';
      color = tokens.colors.brandDark;
      border = `1.5px solid ${tokens.colors.brandDark}`;
      break;
    case 'soft':
      bg = tokens.colors.surface200;
      color = tokens.colors.ink;
      break;
    case 'dark':
      bg = tokens.colors.brandDark;
      color = tokens.colors.surface100;
      break;
    case 'outline-light':
      bg = 'transparent';
      color = tokens.colors.surface100;
      border = `1.5px solid ${tokens.colors.surface100}`;
      break;
    case 'light':
      bg = tokens.colors.surface100;
      color = tokens.colors.brandDark;
      break;
  }

  return (
    <button
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        width: fullWidth ? '100%' : 'auto',
        height,
        padding,
        backgroundColor: bg,
        color,
        border,
        borderRadius: `${tokens.radii.lg}px`,
        fontSize,
        fontWeight: 600,
        fontFamily: tokens.typography.sans,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition: 'all 0.15s ease-in-out',
        textDecoration: 'none',
        outline: 'none',
        ...style,
      }}
      disabled={disabled}
      {...props}
    >
      {icon && <span style={{ display: 'inline-flex', alignItems: 'center' }}>{icon}</span>}
      {children}
    </button>
  );
}

export default Button;
