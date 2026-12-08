import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { tokens } from '../lib/tokens';

// Cabecera de Reservar (A8): botón atrás de 40 y título Fraunces 20 centrado
export default function ScreenHeader({ title, onBack }: { title: string; onBack?: () => void }) {
  return (
    <View style={styles.bar}>
      {onBack ? (
        <TouchableOpacity activeOpacity={0.8} onPress={onBack} style={styles.back} aria-label="Volver">
          <ArrowLeft size={20} color={tokens.colors.ink} strokeWidth={2} />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 40 }} />
      )}
      <Text style={styles.title}>{title}</Text>
      <View style={{ width: 40 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    marginBottom: 20,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: tokens.colors.brandDark,
  },
});
