import React, { ReactNode } from 'react';
import tokens from '@/lib/tokens';

export type BadgeVariant =
  | 'category' // PLAYA, ISLA, MONTAÑA
  | 'confirmed' // Confirmada
  | 'pending' // Pendiente
  | 'cancelled' // Cancelada
  | 'seller' // VENDEDOR
  | 'vr'; // 360° VR

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

export function Badge({ variant = 'category', children, style, className }: BadgeProps) {
  let bg: string = tokens.colors.brandTint;
  let color: string = tokens.colors.brandDark;
  let fontWeight: 600 | 700 = 700;
  let fontSize: string = '11px';

  switch (variant) {
    case 'category':
      bg = tokens.colors.brandTint;
      color = tokens.colors.brandDark;
      fontWeight = 700;
      break;
    case 'confirmed':
      bg = tokens.colors.brandTint;
      color = tokens.colors.brandDark;
      fontWeight = 600;
      break;
    case 'pending':
      bg = tokens.colors.goldTint;
      color = '#5C3F06';
      fontWeight = 600;
      break;
    case 'cancelled':
      bg = tokens.colors.coralTint;
      color = tokens.colors.coralDeep;
      fontWeight = 600;
      break;
    case 'seller':
      bg = tokens.colors.accentGold;
      color = tokens.colors.ink;
      fontWeight = 700;
      fontSize = '10px';
      break;
    case 'vr':
      bg = tokens.colors.accentGold;
      color = tokens.colors.ink;
      fontWeight = 700;
      break;
  }

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: bg,
        color,
        fontSize,
        fontWeight,
        borderRadius: `${tokens.radii.sm}px`,
        height: '24px',
        padding: '0 10px',
        fontFamily: tokens.typography.sans,
        userSelect: 'none',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </span>
  );
}

export default Badge;
