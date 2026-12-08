import React, { ReactNode } from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { tokens } from '../lib/tokens';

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
  style?: ViewStyle;
}

export function Badge({ variant = 'category', children, style }: BadgeProps) {
  let bg: string = tokens.colors.brandTint;
  let textColor: string = tokens.colors.brandDark;
  let fontSize: number = 11;

  switch (variant) {
    case 'category':
      bg = tokens.colors.brandTint;
      textColor = tokens.colors.brandDark;
      break;
    case 'confirmed':
      bg = tokens.colors.brandTint;
      textColor = tokens.colors.brandDark;
      break;
    case 'pending':
      bg = tokens.colors.goldTint;
      textColor = '#5C3F06';
      break;
    case 'cancelled':
      bg = tokens.colors.coralTint;
      textColor = tokens.colors.coralDeep;
      break;
    case 'seller':
      bg = tokens.colors.accentGold;
      textColor = tokens.colors.ink;
      fontSize = 10;
      break;
    case 'vr':
      bg = tokens.colors.accentGold;
      textColor = tokens.colors.ink;
      break;
  }

  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      {typeof children === 'string' ? (
        <Text
          style={[
            styles.text,
            {
              color: textColor,
              fontSize,
              fontFamily: tokens.typography.interBold,
            },
          ]}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: tokens.radii.sm,
    height: 24,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '700',
  },
});

export default Badge;
