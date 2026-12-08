import React, { ReactNode } from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle } from 'react-native';
import { tokens } from '../lib/tokens';

interface ChipProps {
  active?: boolean;
  children: ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
}

export function Chip({ active = false, children, onPress, style }: ChipProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? tokens.colors.brandDark : tokens.colors.surface200,
        },
        style,
      ]}
    >
      {typeof children === 'string' ? (
        <Text
          style={[
            styles.text,
            {
              color: active ? tokens.colors.surface100 : tokens.colors.ink,
              fontFamily: active
                ? tokens.typography.interSemiBold
                : tokens.typography.interMedium,
            },
          ]}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: tokens.radii.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 13.5,
  },
});

export default Chip;
