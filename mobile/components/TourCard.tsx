import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { MapPin, Star, Heart } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { tokens } from '../lib/tokens';
import { formatCOP } from '../lib/format';
import { Tour } from '../lib/types';
import Badge360 from './Badge360';
import TourCoverIllustration from './TourCoverIllustration';
import OfferBadge from './OfferBadge';
import { offerUnitDiscount } from '../lib/pricing';

interface TourCardProps {
  tour: Tour;
  variant?: 'featured' | 'compact';
  style?: ViewStyle;
}

export function TourCard({ tour, variant = 'featured', style }: TourCardProps) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);

  const offer = tour.offer ?? null;
  const formattedPrice = formatCOP(offer ? tour.price_cop - offerUnitDiscount(offer, tour.price_cop) : tour.price_cop);

  const handlePress = () => {
    router.push(`/tour/${tour.id}`);
  };

  // Sin calificación real no se muestra ninguna (antes se inventaba 4.8 o 4.9)
  const rating = typeof tour.rating === 'number' && tour.rating > 0 ? tour.rating.toFixed(1) : null;

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handlePress}
        style={[styles.compactCard, style]}
      >
        <View style={styles.compactImageWrapper}>
          <TourCoverIllustration category={tour.category} variant="thumb" width={80} height={80} />
        </View>

        <View style={styles.compactContent}>
          <View>
            <Text style={styles.compactTitle} numberOfLines={2}>
              {tour.title}
            </Text>

            <View style={[styles.locationRow, styles.compactLocationRow]}>
              <MapPin size={14} color={tokens.colors.muted} strokeWidth={1.8} />
              <Text style={styles.compactLocation} numberOfLines={1}>
                {tour.location}
              </Text>
            </View>
          </View>

          <View style={styles.compactFooter}>
            {rating ? (
              <View style={styles.ratingRow}>
                <Star size={14} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} strokeWidth={0} />
                <Text style={styles.compactRating}>{rating}</Text>
              </View>
            ) : (
              <View />
            )}

            <View style={styles.priceRow}>
              {offer && <Text style={styles.oldPrice}>{formatCOP(tour.price_cop)}</Text>}
              <Text style={styles.compactPrice}>{formattedPrice}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  // Tarjeta destacada
  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handlePress}
      style={[styles.featuredCard, style]}
    >
      <View style={styles.featuredImageWrapper}>
        <TourCoverIllustration category={tour.category} variant="wide" width="100%" height={140} />

        <View style={styles.badgeWrapper}>
          <Badge360 />
        </View>
        {offer && <OfferBadge offer={offer} style={styles.offerBadge} />}

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setIsFavorite(!isFavorite)}
          style={styles.favoriteButton}
          aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
        >
          <Heart
            size={18}
            strokeWidth={1.8}
            color={isFavorite ? tokens.colors.accent : tokens.colors.ink}
            fill={isFavorite ? tokens.colors.accent : 'none'}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.featuredContent}>
        <Text style={styles.featuredTitle} numberOfLines={1}>
          {tour.title}
        </Text>

        <View style={[styles.locationRow, styles.featuredLocationRow]}>
          <MapPin size={15} color={tokens.colors.muted} strokeWidth={1.8} />
          <Text style={styles.featuredLocation} numberOfLines={1}>
            {tour.location}
          </Text>
        </View>

        <View style={styles.featuredFooter}>
          {rating ? (
            <View style={styles.ratingRow}>
              <Star size={14} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} strokeWidth={0} />
              <Text style={styles.featuredRating}>{rating}</Text>
            </View>
          ) : (
            <View />
          )}

          <View style={styles.priceRow}>
            {offer ? (
              <Text style={styles.oldPrice}>{formatCOP(tour.price_cop)}</Text>
            ) : (
              <Text style={styles.fromText}>Desde</Text>
            )}
            <Text style={styles.featuredPrice}>{formattedPrice}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// Medidas de design/app/05-inicio.svg (tarjetas de 342 pt de ancho)
const styles = StyleSheet.create({
  featuredCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    overflow: 'hidden',
    marginBottom: 14,
  },
  featuredImageWrapper: {
    width: '100%',
    height: 140,
    position: 'relative',
    overflow: 'hidden',
  },
  offerBadge: {
    position: 'absolute',
    left: 13,
    bottom: 13,
  },
  oldPrice: {
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.muted,
    fontFamily: tokens.typography.interRegular,
    textDecorationLine: 'line-through',
  },
  badgeWrapper: {
    position: 'absolute',
    top: 13,
    left: 13,
  },
  favoriteButton: {
    position: 'absolute',
    top: 13,
    right: 15,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredContent: {
    paddingHorizontal: 15,
    paddingTop: 14,
    paddingBottom: 11,
  },
  featuredTitle: {
    fontSize: 19,
    lineHeight: 24,
    fontFamily: tokens.typography.frauncesSemiBold,
    color: tokens.colors.ink,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featuredLocationRow: {
    marginTop: 5,
  },
  featuredLocation: {
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
    fontFamily: tokens.typography.interRegular,
  },
  featuredFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featuredRating: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    color: tokens.colors.ink,
    fontFamily: tokens.typography.interSemiBold,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  fromText: {
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.muted,
    fontFamily: tokens.typography.interRegular,
  },
  featuredPrice: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
    color: tokens.colors.coralInk,
    fontFamily: tokens.typography.interBold,
  },

  // Tarjeta compacta: portada de 80 pt con radio 12
  compactCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    paddingHorizontal: 11,
    paddingVertical: 12,
    marginBottom: 12,
  },
  compactImageWrapper: {
    width: 80,
    height: 80,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 14,
  },
  compactContent: {
    flex: 1,
    minHeight: 80,
    justifyContent: 'space-between',
  },
  compactTitle: {
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '600',
    color: tokens.colors.ink,
    fontFamily: tokens.typography.interSemiBold,
    marginTop: 2,
  },
  compactLocationRow: {
    marginTop: 5,
  },
  compactLocation: {
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.muted,
    fontFamily: tokens.typography.interRegular,
    flexShrink: 1,
  },
  compactFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: -2.5,
  },
  compactRating: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: tokens.colors.ink,
    fontFamily: tokens.typography.interSemiBold,
  },
  compactPrice: {
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '700',
    color: tokens.colors.coralInk,
    fontFamily: tokens.typography.interBold,
  },
});

export default TourCard;
