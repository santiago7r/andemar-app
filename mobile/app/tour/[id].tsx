import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Share,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Share2,
  Heart,
  MapPin,
  Star,
  Check,
  Play,
  ChevronRight,
} from 'lucide-react-native';
import { tokens } from '../../lib/tokens';
import { supabase } from '../../lib/supabase';
import type { Tour } from '../../lib/types';
import Badge360 from '../../components/Badge360';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import TourCoverIllustration from '../../components/TourCoverIllustration';

export default function TourDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase
      .from('tours')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!error && data) {
          setTour(data as Tour);
        } else {
          // Si no existe o Supabase offline, cargar tour representativo
          setTour({
            id: id || 'tour-1',
            slug: 'parque-tayrona',
            title: 'Parque Tayrona · 3 días',
            category: 'playa',
            location: 'Playa y selva, Magdalena',
            price_cop: 450000,
            rating: 4.9,
            cover_color: '#0E7C90',
            video_360_url: 'https://example.com/tayrona-360.mp4',
            includes: ['Transporte ida y vuelta', 'Alojamiento 2 noches', 'Guía local'],
            description:
              'Tres días recorriendo playas vírgenes y senderos de selva dentro del Parque Tayrona, con noches de camping frente al mar.',
            commission_pct: 10,
            active: true,
            created_at: new Date().toISOString(),
          });
        }
        setLoading(false);
      });
  }, [id]);

  const handleShare = async () => {
    if (!tour) return;
    try {
      await Share.share({
        message: `¡Mira este increíble tour en Andemar! ${tour.title} en ${tour.location}`,
      });
    } catch (e) {
      // Ignorar cancelaciones
    }
  };

  if (loading || !tour) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={tokens.colors.brand} />
      </View>
    );
  }

  const formattedPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(tour.price_cop);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        {/* Portada Superior */}
        <View style={styles.coverWrapper}>
          <TourCoverIllustration category={tour.category} width="100%" height={296} />

          {/* Botones de acción flotantes en la portada */}
          <SafeAreaView style={styles.topActionsSafe}>
            <View style={styles.topActionsRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.back()}
                style={styles.iconCircle}
                aria-label="Volver"
              >
                <ArrowLeft size={20} color={tokens.colors.ink} strokeWidth={2} />
              </TouchableOpacity>

              <View style={styles.topRightIcons}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={handleShare}
                  style={styles.iconCircle}
                  aria-label="Compartir"
                >
                  <Share2 size={18} color={tokens.colors.ink} strokeWidth={2} />
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setIsFavorite(!isFavorite)}
                  style={styles.iconCircle}
                  aria-label="Favorito"
                >
                  <Heart
                    size={19}
                    color={isFavorite ? tokens.colors.accent : tokens.colors.ink}
                    fill={isFavorite ? tokens.colors.accent : 'none'}
                    strokeWidth={2}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>

          {/* Insignia 360° en la portada */}
          <View style={styles.badgeWrapper}>
            <Badge360 />
          </View>
        </View>

        {/* Hoja de contenido */}
        <View style={styles.sheet}>
          {/* Fila Categoría y Ubicación */}
          <View style={styles.metaRow}>
            <Badge variant="category">{tour.category.toUpperCase()}</Badge>

            <View style={styles.locationContainer}>
              <MapPin size={15} color={tokens.colors.muted} strokeWidth={1.8} />
              <Text style={styles.locationText}>{tour.location}</Text>
            </View>
          </View>

          {/* Título del Tour */}
          <Text style={styles.title}>{tour.title}</Text>

          {/* Calificación y nota de reserva */}
          <View style={styles.ratingRow}>
            <Star size={15} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} />
            <Text style={styles.ratingText}>{tour.rating ? tour.rating.toFixed(1) : '4.9'}</Text>
            <Text style={styles.ratingNote}> · Reserva ahora, paga después</Text>
          </View>

          {/* Descripción */}
          <Text style={styles.description}>
            {tour.description ||
              'Vive una experiencia inolvidable con guías expertos locales y paisajes únicos en Colombia.'}
          </Text>

          {/* Inclusiones */}
          <View style={styles.includesSection}>
            <Text style={styles.sectionTitle}>Incluye</Text>
            <View style={styles.includesList}>
              {(tour.includes && tour.includes.length > 0
                ? tour.includes
                : ['Transporte ida y vuelta', 'Alojamiento 2 noches', 'Guía local']
              ).map((item, index) => (
                <View key={index} style={styles.includeItem}>
                  <View style={styles.checkCircle}>
                    <Check size={12} color={tokens.colors.brand} strokeWidth={2.6} />
                  </View>
                  <Text style={styles.includeText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Tarjeta visor 360° */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => router.push(`/tour/${tour.id}/visor-360`)}
            style={styles.card360}
          >
            <View style={styles.thumbWrapper}>
              <TourCoverIllustration category={tour.category} width={96} height={60} />
              <View style={styles.playCircle}>
                <Play size={14} fill={tokens.colors.brandDark} color={tokens.colors.brandDark} />
              </View>
            </View>

            <View style={styles.card360Info}>
              <Text style={styles.card360Title}>
                Mira {tour.title.split('·')[0].trim()} en 360°
              </Text>
              <Text style={styles.card360Subtitle}>Compatible con gafas VR</Text>
            </View>

            <ChevronRight size={22} color={tokens.colors.muted} strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Barra fija inferior de reserva */}
      <View style={styles.bottomBar}>
        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Desde</Text>
          <View style={styles.priceInline}>
            <Text style={styles.priceText}>{formattedPrice}</Text>
            <Text style={styles.priceUnit}> / persona</Text>
          </View>
        </View>

        <Button
          variant="primary"
          onPress={() => router.push(`/tour/${tour.id}/reservar`)}
          style={styles.reserveButton}
        >
          Reservar
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 110,
  },
  coverWrapper: {
    width: '100%',
    height: 296,
    position: 'relative',
  },
  topActionsSafe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  topActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  topRightIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  badgeWrapper: {
    position: 'absolute',
    bottom: 42,
    left: 24,
    zIndex: 10,
  },
  sheet: {
    backgroundColor: tokens.colors.surface100,
    borderTopLeftRadius: tokens.radii.lg,
    borderTopRightRadius: tokens.radii.lg,
    marginTop: -28,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 20,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    color: tokens.colors.muted,
  },
  title: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 28,
    lineHeight: 34,
    color: tokens.colors.brandDark,
    marginBottom: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  ratingText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14,
    color: tokens.colors.ink,
    marginLeft: 5,
    fontWeight: '600',
  },
  ratingNote: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    color: tokens.colors.muted,
  },
  description: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14.5,
    lineHeight: 22,
    color: tokens.colors.ink,
    marginBottom: 24,
  },
  includesSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 16,
    color: tokens.colors.ink,
    fontWeight: '600',
    marginBottom: 14,
  },
  includesList: {
    gap: 12,
  },
  includeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: tokens.colors.brandTint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  includeText: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 14,
    color: tokens.colors.ink,
  },
  card360: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 10,
    paddingRight: 14,
    gap: 12,
    marginTop: 8,
  },
  thumbWrapper: {
    width: 86,
    height: 56,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playCircle: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 2,
  },
  card360Info: {
    flex: 1,
  },
  card360Title: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    color: tokens.colors.ink,
    fontWeight: '600',
    marginBottom: 2,
  },
  card360Subtitle: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    color: tokens.colors.muted,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 92,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surface200,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  priceContainer: {
    justifyContent: 'center',
  },
  priceLabel: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    color: tokens.colors.muted,
  },
  priceInline: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 22,
    fontWeight: '700',
    color: tokens.colors.coralInk,
  },
  priceUnit: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    color: tokens.colors.muted,
  },
  reserveButton: {
    width: 164,
    height: 52,
  },
});
