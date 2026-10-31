import React, { ReactNode } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  View,
} from 'react-native';
import { tokens } from '../lib/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'soft' | 'dark' | 'outline-light' | 'light';
export type ButtonSize = 'normal' | 'sm';

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  icon?: ReactNode;
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export function Button({
  variant = 'primary',
  size = 'normal',
  fullWidth = false,
  icon,
  children,
  onPress,
  disabled = false,
  loading = false,
  style,
}: ButtonProps) {
  const isSm = size === 'sm';
  const height = isSm ? 44 : 54;
  const paddingHorizontal = isSm ? 18 : 24;

  let bg: string = tokens.colors.brand;
  let textColor: string = tokens.colors.surface100;
  let borderColor: string = 'transparent';
  let borderWidth: number = 0;

  switch (variant) {
    case 'primary':
      bg = tokens.colors.brand;
      textColor = tokens.colors.surface100;
      break;
    case 'secondary':
      bg = tokens.colors.accent;
      textColor = tokens.colors.ink;
      break;
    case 'outline':
      bg = 'transparent';
      textColor = tokens.colors.brandDark;
      borderColor = tokens.colors.brandDark;
      borderWidth = 1.5;
      break;
    case 'soft':
      bg = tokens.colors.surface200;
      textColor = tokens.colors.ink;
      break;
    case 'dark':
      bg = tokens.colors.brandDark;
      textColor = tokens.colors.surface100;
      break;
    case 'outline-light':
      bg = 'transparent';
      textColor = tokens.colors.surface100;
      borderColor = tokens.colors.surface100;
      borderWidth = 1.5;
      break;
    case 'light':
      bg = tokens.colors.surface100;
      textColor = tokens.colors.brandDark;
      break;
  }

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        {
          height,
          paddingHorizontal,
          backgroundColor: bg,
          borderColor,
          borderWidth,
          borderRadius: tokens.radii.lg,
          width: fullWidth ? '100%' : 'auto',
          opacity: disabled ? 0.6 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textColor} />
      ) : (
        <View style={styles.content}>
          {icon && <View style={styles.iconContainer}>{icon}</View>}
          {typeof children === 'string' ? (
            <Text
              style={[
                styles.text,
                {
                  color: textColor,
                  fontSize: isSm ? 15 : 16,
                  fontFamily: tokens.typography.interSemiBold,
                },
              ]}
            >
              {children}
            </Text>
          ) : (
            children
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: 8,
  },
  text: {
    fontWeight: '600',
  },
});

export default Button;
