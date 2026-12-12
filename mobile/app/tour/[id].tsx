import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Share,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Share as ShareIcon,
  Heart,
  MapPin,
  Star,
  Check,
  Play,
  ChevronRight,
  ExternalLink,
} from 'lucide-react-native';
import { tokens } from '../../lib/tokens';
import OfferBadge, { offerUntil } from '../../components/OfferBadge';
import { offerUnitDiscount } from '../../lib/pricing';
import { attachOffers, loadLiveOffers } from '../../lib/offers';
import { formatCOP } from '../../lib/format';
import { supabase } from '../../lib/supabase';
import type { Tour, TourCategory } from '../../lib/types';
import { usePayOnline } from '../../lib/payments';

const CATEGORY_LABEL: Record<TourCategory, string> = {
  playa: 'PLAYA',
  isla: 'ISLA',
  montana: 'MONTAÑA',
};
import Badge360 from '../../components/Badge360';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import TourCoverIllustration from '../../components/TourCoverIllustration';

export default function TourDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [tour, setTour] = useState<Tour | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const payOnline = usePayOnline();

  useEffect(() => {
    if (!id) return;
    supabase
      .from('tours')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        // Si no existe o no se pudo cargar se dice así: nunca se muestra un tour de ejemplo
        if (!error && data) {
          setTour(data as Tour);
          loadLiveOffers(supabase).then((offers) => {
            if (offers.length) setTour(attachOffers([data as Tour], offers)[0]);
          });
        } else {
          setNotFound(true);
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

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={tokens.colors.brand} />
      </View>
    );
  }

  if (notFound || !tour) {
    return (
      <View style={[styles.loadingContainer, { paddingHorizontal: 24 }]}>
        <Text style={styles.notFoundTitle}>No encontramos este tour</Text>
        <Text style={styles.notFoundText}>Puede que ya no esté disponible o que falle la conexión.</Text>
        <Button variant="primary" onPress={() => router.replace('/')} style={{ marginTop: 16 }}>
          Ver tours
        </Button>
      </View>
    );
  }

  const offer = tour.offer ?? null;
  const formattedPrice = formatCOP(offer ? tour.price_cop - offerUnitDiscount(offer, tour.price_cop) : tour.price_cop);
  const rating = typeof tour.rating === 'number' && tour.rating > 0 ? tour.rating.toFixed(1) : null;
  const includes = (tour.includes ?? []).filter((item) => item.trim());
  // Alto de la barra de reserva: 92 pt en el diseño, con 34 de zona del indicador de inicio
  const bottomBarHeight = 58 + Math.max(insets.bottom, 34);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: bottomBarHeight + 24 }} bounces={false}>
        {/* Portada: pasa bajo la barra de estado; en el diseño mide 296 con 47 de barra */}
        <View style={[styles.coverWrapper, { height: insets.top + 249 }]}>
          <TourCoverIllustration category={tour.category} variant="hero" width="100%" height="100%" />

          {/* Botones de acción flotantes en la portada */}
          <View style={[styles.topActionsSafe, { top: insets.top + 17 }]}>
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
                  <ShareIcon size={20} color={tokens.colors.ink} strokeWidth={2} />
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setIsFavorite(!isFavorite)}
                  style={styles.iconCircle}
                  aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                >
                  <Heart
                    size={20}
                    color={isFavorite ? tokens.colors.accent : tokens.colors.ink}
                    fill={isFavorite ? tokens.colors.accent : 'none'}
                    strokeWidth={2}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Insignia 360° en la portada */}
          <View style={styles.badgeWrapper}>
            <Badge360 />
          </View>
        </View>

        {/* Hoja de contenido */}
        <View style={styles.sheet}>
          {/* Fila Categoría y Ubicación */}
          <View style={styles.metaRow}>
            <Badge variant="category" style={styles.categoryBadge}>
              {CATEGORY_LABEL[tour.category] ?? tour.category.toUpperCase()}
            </Badge>

            <View style={styles.locationContainer}>
              <MapPin size={16} color={tokens.colors.muted} strokeWidth={1.8} />
              <Text style={styles.locationText} numberOfLines={1}>
                {tour.location}
              </Text>
            </View>
          </View>

          {/* Título del Tour */}
          {offer && (
            <View style={styles.offerRow}>
              <OfferBadge offer={offer} />
              <Text style={styles.offerText} numberOfLines={1}>
                {offer.title} · {offerUntil(offer)}
              </Text>
            </View>
          )}
          <Text style={styles.title}>{tour.title}</Text>

          {/* Calificación y nota de reserva */}
          {/* Sin calificación, descripción o lista de lo que incluye, esa parte no se muestra (no se inventa) */}
          <View style={styles.ratingRow}>
            {rating && (
              <>
                <Star size={14} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} strokeWidth={0} />
                <Text style={styles.ratingText}>{rating}</Text>
              </>
            )}
            <Text style={[styles.ratingNote, rating ? null : { marginLeft: 0 }]}>
              {rating ? '· ' : ''}
              {payOnline ? 'Pago seguro en línea' : 'Reserva ahora, paga después'}
            </Text>
          </View>

          {/* Descripción */}
          {tour.description?.trim() ? <Text style={styles.description}>{tour.description.trim()}</Text> : null}

          {/* Inclusiones */}
          {includes.length > 0 && (
            <View style={styles.includesSection}>
              <Text style={styles.sectionTitle}>Incluye</Text>
              <View style={styles.includesList}>
                {includes.map((item, index) => (
                  <View key={index} style={styles.includeItem}>
                    <View style={styles.checkCircle}>
                      <Check size={12} color={tokens.colors.brand} strokeWidth={2.4} />
                    </View>
                    <Text style={styles.includeText}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Tarjeta visor 360° */}
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={() => router.push(`/tour/${tour.id}/visor-360`)}
            style={styles.card360}
          >
            <View style={styles.thumbWrapper}>
              <TourCoverIllustration category={tour.category} variant="mini" width={96} height={60} />
              <View style={styles.playCircle}>
                <Play size={14} fill={tokens.colors.ink} color={tokens.colors.ink} strokeWidth={0} />
              </View>
            </View>

            <View style={styles.card360Info}>
              <Text style={styles.card360Title}>
                Mira {tour.title.split('·')[0].trim()} en 360°
              </Text>
              <Text style={styles.card360Subtitle}>Compatible con gafas VR</Text>
            </View>

            <ChevronRight size={24} color={tokens.colors.ink} strokeWidth={2} />
          </TouchableOpacity>

          {/* Video largo del tour en YouTube (no listado) */}
          {tour.youtube_url ? (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => Linking.openURL(tour.youtube_url!).catch(() => {})}
              style={styles.youtubeLink}
              accessibilityRole="link"
            >
              <Text style={styles.youtubeLinkText}>Ver el recorrido completo en YouTube</Text>
              <ExternalLink size={16} color={tokens.colors.brand} strokeWidth={2} />
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>

      {/* Barra fija inferior de reserva */}
      <View style={[styles.bottomBar, { height: bottomBarHeight }]}>
        <View style={styles.priceContainer}>
          {offer ? (
            <Text style={[styles.priceLabel, styles.oldPrice]}>{formatCOP(tour.price_cop)}</Text>
          ) : (
            <Text style={styles.priceLabel}>Desde</Text>
          )}
          <View style={styles.priceInline}>
            <Text style={styles.priceText}>{formattedPrice}</Text>
            <Text style={styles.priceUnit}>/ persona</Text>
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
  notFoundTitle: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 24,
    lineHeight: 30,
    color: tokens.colors.brandDark,
    textAlign: 'center',
  },
  notFoundText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14,
    lineHeight: 21,
    color: tokens.colors.muted,
    textAlign: 'center',
    marginTop: 8,
  },
  // Medidas de design/app/06-detalle-tour.svg
  coverWrapper: {
    width: '100%',
    position: 'relative',
  },
  topActionsSafe: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 10,
  },
  topActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  topRightIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeWrapper: {
    position: 'absolute',
    bottom: 46,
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
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 15,
  },
  categoryBadge: {
    height: 26,
    paddingHorizontal: 10,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  locationText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
    flexShrink: 1,
  },
  title: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 28,
    lineHeight: 34,
    color: tokens.colors.brandDark,
    marginBottom: 9,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 17,
  },
  ratingText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14,
    lineHeight: 18,
    color: tokens.colors.ink,
    marginLeft: 4,
    fontWeight: '600',
  },
  ratingNote: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
    marginLeft: 10,
  },
  description: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14,
    lineHeight: 22,
    color: tokens.colors.ink,
    marginBottom: 12,
  },
  includesSection: {
    marginBottom: 17,
  },
  sectionTitle: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 16,
    lineHeight: 20,
    color: tokens.colors.ink,
    fontWeight: '600',
    marginBottom: 12,
  },
  includesList: {
    gap: 10,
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
    lineHeight: 18,
    color: tokens.colors.ink,
    flexShrink: 1,
  },
  // Tarjeta de 342×80 con miniatura de 96×60 (radio 12)
  card360: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 9,
    gap: 14,
  },
  thumbWrapper: {
    width: 96,
    height: 60,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playCircle: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 2,
  },
  youtubeLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    alignSelf: 'flex-start',
  },
  youtubeLinkText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    fontWeight: '600',
    color: tokens.colors.brand,
  },
  card360Info: {
    flex: 1,
    marginBottom: 4,
  },
  card360Title: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    lineHeight: 19,
    color: tokens.colors.ink,
    fontWeight: '600',
    marginBottom: 4,
  },
  card360Subtitle: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.muted,
  },
  // Barra de 92 pt: botón a 14 pt del borde superior y zona del indicador de inicio debajo
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surface200,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 24,
    paddingTop: 13,
  },
  priceContainer: {
    marginTop: 5,
  },
  offerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  offerText: {
    flex: 1,
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
  },
  oldPrice: {
    textDecorationLine: 'line-through',
  },
  priceLabel: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.muted,
  },
  priceInline: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 1.5,
  },
  priceText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '700',
    color: tokens.colors.coralInk,
  },
  priceUnit: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.muted,
  },
  reserveButton: {
    width: 164,
    height: 52,
  },
});
