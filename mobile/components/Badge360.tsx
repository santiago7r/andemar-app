import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { tokens } from '../lib/tokens';

interface Badge360Props {
  style?: ViewStyle;
}

export function Badge360({ style }: Badge360Props) {
  return (
    <View style={[styles.badge, style]}>
      <Text style={styles.text}>360° VR</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: tokens.colors.accentGold,
    borderRadius: tokens.radii.sm,
    height: 24,
    paddingHorizontal: 10, // en los SVG la insignia mide 64,75 de ancho (texto a 10 pt del borde)
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  text: {
    color: tokens.colors.ink,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: tokens.typography.interBold,
  },
});

export default Badge360;
