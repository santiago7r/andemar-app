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
import { Tour } from '../lib/types';
import Badge360 from './Badge360';
import TourCoverIllustration from './TourCoverIllustration';

interface TourCardProps {
  tour: Tour;
  variant?: 'featured' | 'compact';
  style?: ViewStyle;
}

export function TourCard({ tour, variant = 'featured', style }: TourCardProps) {
  const router = useRouter();
  const [isFavorite, setIsFavorite] = useState(false);

  const formattedPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(tour.price_cop);

  const handlePress = () => {
    router.push(`/tour/${tour.id}`);
  };

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handlePress}
        style={[styles.compactCard, style]}
      >
        <View style={styles.compactImageWrapper}>
          <TourCoverIllustration category={tour.category} width={76} height={76} />
        </View>

        <View style={styles.compactContent}>
          <Text style={styles.compactTitle} numberOfLines={1}>
            {tour.title}
          </Text>

          <View style={styles.locationRow}>
            <MapPin size={12} color={tokens.colors.muted} strokeWidth={1.8} />
            <Text style={styles.compactLocation} numberOfLines={1}>
              {tour.location}
            </Text>
          </View>

          <View style={styles.compactFooter}>
            <View style={styles.ratingRow}>
              <Star size={12} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} />
              <Text style={styles.compactRating}>
                {tour.rating ? tour.rating.toFixed(1) : '4.8'}
              </Text>
            </View>

            <Text style={styles.compactPrice}>{formattedPrice}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  }

  // Featured card
  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={handlePress}
      style={[styles.featuredCard, style]}
    >
      <View style={styles.featuredImageWrapper}>
        <TourCoverIllustration category={tour.category} width="100%" height={140} />

        <View style={styles.badgeWrapper}>
          <Badge360 />
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setIsFavorite(!isFavorite)}
          style={styles.favoriteButton}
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

        <View style={styles.locationRow}>
          <MapPin size={13} color={tokens.colors.muted} strokeWidth={1.8} />
          <Text style={styles.featuredLocation} numberOfLines={1}>
            {tour.location}
          </Text>
        </View>

        <View style={styles.featuredFooter}>
          <View style={styles.ratingRow}>
            <Star size={13} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} />
            <Text style={styles.featuredRating}>
              {tour.rating ? tour.rating.toFixed(1) : '4.9'}
            </Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.fromText}>Desde </Text>
            <Text style={styles.featuredPrice}>{formattedPrice}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  featuredCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    overflow: 'hidden',
    marginBottom: 16,
  },
  featuredImageWrapper: {
    width: '100%',
    height: 140,
    position: 'relative',
    overflow: 'hidden',
  },
  badgeWrapper: {
    position: 'absolute',
    top: 12,
    left: 12,
  },
  favoriteButton: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featuredContent: {
    padding: 14,
  },
  featuredTitle: {
    fontSize: 18,
    fontFamily: tokens.typography.frauncesSemiBold,
    color: tokens.colors.ink,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  featuredLocation: {
    fontSize: 13,
    color: tokens.colors.muted,
    fontFamily: tokens.typography.interRegular,
  },
  featuredFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featuredRating: {
    fontSize: 13,
    fontWeight: '600',
    color: tokens.colors.ink,
    fontFamily: tokens.typography.interSemiBold,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  fromText: {
    fontSize: 12,
    color: tokens.colors.muted,
    fontFamily: tokens.typography.interRegular,
  },
  featuredPrice: {
    fontSize: 17,
    fontWeight: '700',
    color: tokens.colors.coralInk,
    fontFamily: tokens.typography.interBold,
  },

  // Compact styles
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 12,
    marginBottom: 12,
  },
  compactImageWrapper: {
    width: 76,
    height: 76,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
  },
  compactContent: {
    flex: 1,
    justifyContent: 'center',
  },
  compactTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: tokens.colors.ink,
    fontFamily: tokens.typography.interSemiBold,
    marginBottom: 4,
  },
  compactLocation: {
    fontSize: 12,
    color: tokens.colors.muted,
    fontFamily: tokens.typography.interRegular,
  },
  compactFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  compactRating: {
    fontSize: 12,
    fontWeight: '600',
    color: tokens.colors.ink,
    fontFamily: tokens.typography.interSemiBold,
  },
  compactPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: tokens.colors.coralInk,
    fontFamily: tokens.typography.interBold,
  },
});

export default TourCard;
