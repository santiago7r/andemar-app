import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Circle, Path, G } from 'react-native-svg';
import { tokens } from '../lib/tokens';

interface LogoProps {
  onDark?: boolean;
  // sm: el de la cabecera de las pantallas de la app (A1, A4): círculo de 27,3 y texto de 22
  size?: 'sm' | 'normal' | 'lg';
  style?: ViewStyle;
}

export function Logo({ onDark = false, size = 'normal', style }: LogoProps) {
  const isLg = size === 'lg';
  const isSm = size === 'sm';
  const circleRadius = isLg ? 22.3 : isSm ? 13.64 : 16.1;
  const fontSize = isLg ? 36 : isSm ? 22 : 26;
  const circleBg = onDark ? tokens.colors.surface100 : tokens.colors.brandDark;
  const waveFill = onDark ? tokens.colors.brandDark : tokens.colors.surface100;
  const textColor = onDark ? tokens.colors.surface100 : tokens.colors.brandDark;

  return (
    <View style={[styles.container, { gap: isLg ? 14 : 10 }, style]}>
      <Svg
        width={circleRadius * 2}
        height={circleRadius * 2}
        viewBox="0 0 32.2 32.2"
      >
        <Circle cx="16.1" cy="16.1" r="16.1" fill={circleBg} />
        <G transform="translate(5, 3.5) scale(0.35)">
          <Path
            d="M4,40 C14,20 22,20 32,34 C42,20 50,20 60,40 C60,50 46,52 32,48 C18,52 4,50 4,40 Z"
            fill={waveFill}
          />
        </G>
      </Svg>
      <Text
        style={[
          styles.text,
          {
            color: textColor,
            fontSize,
            ...(isSm ? { lineHeight: 28 } : null),
            fontFamily: tokens.typography.frauncesSemiBold,
          },
        ]}
      >
        Andemar
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    fontWeight: '600',
  },
});

export default Logo;
