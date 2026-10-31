'use client';

import React, { InputHTMLAttributes, ReactNode, useState } from 'react';
import tokens from '@/lib/tokens';
import { Eye, EyeOff } from 'lucide-react';

interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  icon?: ReactNode;
  error?: string;
  helperText?: string;
}

export function Input({
  label,
  icon,
  error,
  helperText,
  type = 'text',
  style,
  disabled,
  onFocus,
  onBlur,
  ...props
}: InputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === 'password';
  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div style={{ width: '100%', marginBottom: '16px' }}>
      {label && (
        <label
          style={{
            display: 'block',
            fontSize: '13px',
            fontWeight: 600,
            marginBottom: '6px',
            color: error ? tokens.colors.coralInk : isFocused ? tokens.colors.brand : tokens.colors.ink,
            transition: 'color 0.15s ease',
            fontFamily: tokens.typography.sans,
          }}
        >
          {label}
        </label>
      )}

      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          backgroundColor: '#FFFFFF',
          borderRadius: `${tokens.radii.md}px`,
          border: error
            ? `1.5px solid ${tokens.colors.coralInk}`
            : isFocused
            ? `2px solid ${tokens.colors.brand}`
            : `1px solid ${tokens.colors.sand}`,
          transition: 'border 0.15s ease',
          height: '54px',
          boxSizing: 'border-box',
        }}
      >
        {icon && (
          <div
            style={{
              paddingLeft: '16px',
              display: 'flex',
              alignItems: 'center',
              color: isFocused ? tokens.colors.brand : tokens.colors.faint,
            }}
          >
            {icon}
          </div>
        )}

        <input
          type={effectiveType}
          disabled={disabled}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          style={{
            flex: 1,
            width: '100%',
            height: '100%',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontSize: '16px',
            color: tokens.colors.ink,
            paddingLeft: icon ? '12px' : '16px',
            paddingRight: isPassword ? '44px' : '16px',
            fontFamily: tokens.typography.sans,
            ...style,
          }}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: '14px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: tokens.colors.faint,
              display: 'flex',
              alignItems: 'center',
              padding: 4,
            }}
            tabIndex={-1}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
          >
            {showPassword ? <EyeOff size={20} strokeWidth={1.8} /> : <Eye size={20} strokeWidth={1.8} />}
          </button>
        )}
      </div>

      {error ? (
        <span
          style={{
            display: 'block',
            fontSize: '12px',
            color: tokens.colors.coralInk,
            marginTop: '4px',
            fontFamily: tokens.typography.sans,
          }}
        >
          {error}
        </span>
      ) : helperText ? (
        <span
          style={{
            display: 'block',
            fontSize: '12px',
            color: tokens.colors.muted,
            marginTop: '4px',
            fontFamily: tokens.typography.sans,
          }}
        >
          {helperText}
        </span>
      ) : null}
    </div>
  );
}

export default Input;
