import React from 'react';
import tokens from '@/lib/tokens';
import Link from 'next/link';

interface LogoProps {
  onDark?: boolean;
  size?: 'normal' | 'lg';
  asLink?: boolean;
  href?: string;
  style?: React.CSSProperties;
}

export function Logo({
  onDark = false,
  size = 'normal',
  asLink = true,
  href = '/',
  style,
}: LogoProps) {
  const isLg = size === 'lg';
  const circleRadius = isLg ? 22.3 : 16.1;
  const fontSize = isLg ? '36px' : '26px';
  const circleBg = onDark ? tokens.colors.surface100 : tokens.colors.brandDark;
  const waveFill = onDark ? tokens.colors.brandDark : tokens.colors.surface100;
  const textColor = onDark ? tokens.colors.surface100 : tokens.colors.brandDark;

  const content = (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isLg ? '14px' : '10px',
        textDecoration: 'none',
        ...style,
      }}
    >
      <svg
        width={circleRadius * 2}
        height={circleRadius * 2}
        viewBox="0 0 32.2 32.2"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="16.1" cy="16.1" r="16.1" fill={circleBg} />
        <g transform="translate(5 3.5) scale(0.35)">
          <path
            d="M4,40 C14,20 22,20 32,34 C42,20 50,20 60,40 C60,50 46,52 32,48 C18,52 4,50 4,40 Z"
            fill={waveFill}
          />
        </g>
      </svg>
      <span
        style={{
          fontFamily: tokens.typography.display,
          fontSize,
          fontWeight: 600,
          color: textColor,
          letterSpacing: '-0.3px',
          lineHeight: 1,
        }}
      >
        Andemar
      </span>
    </div>
  );

  if (asLink) {
    return (
      <Link href={href} style={{ textDecoration: 'none', display: 'inline-flex' }}>
        {content}
      </Link>
    );
  }

  return content;
}

export default Logo;
