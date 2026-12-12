import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Tag } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { formatCOP } from '../lib/format';
import { discountBadge, type TourOffer } from '../lib/pricing';

// Etiqueta de oferta: "Oferta −15 %" o "Oferta −$50.000" (igual que en la web)
export default function OfferBadge({ offer, style }: { offer: TourOffer; style?: ViewStyle }) {
  return (
    <View style={[styles.badge, style]}>
      <Tag size={12} color={tokens.colors.ink} strokeWidth={2} />
      <Text style={styles.text}>Oferta {discountBadge(offer.discount_type, offer.discount_value, formatCOP)}</Text>
    </View>
  );
}

/** "hasta el 31 dic" */
export function offerUntil(offer: TourOffer): string {
  return `hasta el ${new Date(`${offer.ends_on}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}`;
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    backgroundColor: tokens.colors.accent,
    borderRadius: tokens.radii.md,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  text: {
    fontFamily: tokens.typography.interBold,
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.ink,
  },
});
