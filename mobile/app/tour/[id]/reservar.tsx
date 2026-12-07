import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  User,
  Phone,
  Link as LinkIcon,
  MessageCircle,
  Star,
  Minus,
  Plus,
} from 'lucide-react-native';
import { tokens } from '../../../lib/tokens';
import { supabase } from '../../../lib/supabase';

const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL?.replace(/\/$/, '') || '';
import type { Tour } from '../../../lib/types';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import TourCoverIllustration from '../../../components/TourCoverIllustration';

export default function ReservarScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [peopleCount, setPeopleCount] = useState(2);
  const [referralCode, setReferralCode] = useState('');
  const [codeApplied, setCodeApplied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Autocargar datos de perfil si está logueado
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        supabase
          .from('profiles')
          .select('full_name')
          .eq('id', data.session.user.id)
          .maybeSingle()
          .then(({ data: p }) => {
            if (p?.full_name) setCustomerName(p.full_name);
          });
      }
    });

    if (!id) return;
    supabase
      .from('tours')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setTour(data as Tour);
        } else {
          setTour({
            id: id || 'tour-1',
            slug: 'parque-tayrona',
            title: 'Parque Tayrona · 3 días',
            category: 'playa',
            location: 'Magdalena',
            price_cop: 450000,
            rating: 4.9,
            cover_color: '#0E7C90',
            video_360_url: 'https://example.com/tayrona-360.mp4',
            includes: ['Transporte ida y vuelta', 'Alojamiento 2 noches', 'Guía local'],
            description: 'Recorre senderos entre selva y mar, acampa bajo las palmeras.',
            commission_pct: 10,
            active: true,
            created_at: new Date().toISOString(),
          });
        }
        setLoading(false);
      });
  }, [id]);

  // Si escribe un código de 8 caracteres, validarlo
  useEffect(() => {
    if (referralCode.trim().length === 8) {
      setCodeApplied(true);
    } else {
      setCodeApplied(false);
    }
  }, [referralCode]);

  const unitPrice = tour?.price_cop ?? 450000;
  const totalAmount = unitPrice * peopleCount;

  const formattedUnitPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(unitPrice);

  const formattedTotal = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(totalAmount);

  async function handleEnviarReserva() {
    setError(null);
    if (!customerName.trim() || !customerPhone.trim()) {
      setError('Por favor ingresa tu nombre y número de WhatsApp.');
      return;
    }

    setSubmitting(true);

    // La reserva la crea el servidor de la web (/api/reservas), igual que en la web: ahí se calcula
    // el precio, se valida el código de referido y se decide el estado. La app ya no escribe en
    // la tabla bookings (la base no se lo permite).
    if (!SITE_URL) {
      setSubmitting(false);
      setError('Falta EXPO_PUBLIC_SITE_URL en la configuración de la app.');
      return;
    }

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      const res = await fetch(`${SITE_URL}/api/reservas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          tourId: tour?.id ?? id,
          name: customerName.trim(),
          phone: customerPhone.trim(),
          people: peopleCount,
          ref: referralCode.trim() || null,
        }),
      });
      const result = (await res.json().catch(() => ({}))) as { error?: string; checkoutUrl?: string };

      if (!res.ok || result.error) {
        setSubmitting(false);
        setError(result.error ?? 'No pudimos enviar tu reserva. Intenta de nuevo.');
        return;
      }

      // Con Wompi activo, el servidor devuelve la página de pago
      if (result.checkoutUrl?.startsWith('https://checkout.wompi.co')) {
        await Linking.openURL(result.checkoutUrl);
      }

      setSubmitting(false);

      // Pasar datos a la pantalla de confirmación A9
      router.push({
        pathname: '/reserva-enviada',
        params: {
          tourTitle: tour?.title,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          peopleCount: peopleCount.toString(),
          totalAmount: totalAmount.toString(),
          tourCategory: tour?.category,
        },
      });
    } catch {
      // Sin conexión o servidor caído: no se muestra como enviada
      setSubmitting(false);
      setError('No pudimos conectar con Andemar. Revisa tu conexión e intenta de nuevo.');
    }
  }

  if (loading || !tour) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={tokens.colors.brand} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Cabecera superior con botón atrás y título centrado */}
          <View style={styles.topBar}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.back()}
              style={styles.backButton}
              aria-label="Volver"
            >
              <ArrowLeft size={20} color={tokens.colors.ink} strokeWidth={2} />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Reservar</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Resumen del tour */}
          <View style={styles.tourSummaryCard}>
            <View style={styles.thumbWrapper}>
              <TourCoverIllustration category={tour.category} width={60} height={60} />
            </View>

            <View style={styles.summaryInfo}>
              <Text style={styles.summaryTitle} numberOfLines={1}>
                {tour.title}
              </Text>
              <View style={styles.summaryMetaRow}>
                <Star size={12} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} />
                <Text style={styles.summaryRating}>
                  {tour.rating ? tour.rating.toFixed(1) : '4.9'}
                </Text>
                <Text style={styles.summaryLocation}> · {tour.location}</Text>
              </View>
            </View>

            <Text style={styles.summaryPrice}>{formattedUnitPrice}</Text>
          </View>

          {/* Formulario */}
          <View style={styles.form}>
            <Input
              label="Nombre completo"
              placeholder="Camila Rojas"
              value={customerName}
              onChangeText={setCustomerName}
              icon={<User size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
            />

            <Input
              label="WhatsApp"
              placeholder="+57 300 123 4567"
              value={customerPhone}
              onChangeText={setCustomerPhone}
              keyboardType="phone-pad"
              icon={<Phone size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
            />

            {/* Número de personas con selector de cantidad */}
            <View style={styles.peopleFieldWrapper}>
              <Text style={styles.fieldLabel}>Número de personas</Text>
              <View style={styles.peopleInputContainer}>
                <Text style={styles.peopleCountText}>
                  {peopleCount} {peopleCount === 1 ? 'persona' : 'personas'}
                </Text>

                <View style={styles.stepperContainer}>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setPeopleCount(Math.max(1, peopleCount - 1))}
                    style={styles.stepperMinus}
                    disabled={peopleCount <= 1}
                  >
                    <Minus size={16} color={tokens.colors.ink} strokeWidth={2.2} />
                  </TouchableOpacity>

                  <Text style={styles.stepperValue}>{peopleCount}</Text>

                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setPeopleCount(peopleCount + 1)}
                    style={styles.stepperPlus}
                  >
                    <Plus size={16} color={tokens.colors.surface100} strokeWidth={2.2} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Código de referido */}
            <View style={styles.referralWrapper}>
              <Input
                label="Código de referido (opcional)"
                placeholder="Ej. K7M2X9QA"
                value={referralCode}
                onChangeText={setReferralCode}
                autoCapitalize="characters"
                maxLength={8}
                icon={<LinkIcon size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
              />
              {codeApplied && (
                <View style={styles.appliedBadge}>
                  <Text style={styles.appliedText}>Aplicado</Text>
                </View>
              )}
            </View>

            {/* Tarjeta Total estimado */}
            <View style={styles.totalCard}>
              <View>
                <Text style={styles.totalCalc}>
                  {peopleCount} {peopleCount === 1 ? 'persona' : 'personas'} × {formattedUnitPrice}
                </Text>
                <Text style={styles.totalLabel}>Total estimado</Text>
              </View>
              <Text style={styles.totalAmount}>{formattedTotal}</Text>
            </View>

            {/* Nota de confirmación WhatsApp */}
            <View style={styles.noteRow}>
              <MessageCircle size={16} color={tokens.colors.muted} strokeWidth={1.8} />
              <Text style={styles.noteText}>
                Confirmamos fecha y pago contigo por WhatsApp.
              </Text>
            </View>

            {error && <Text style={styles.errorText}>{error}</Text>}

            {/* Botón de envío */}
            <Button
              variant="primary"
              fullWidth
              onPress={handleEnviarReserva}
              loading={submitting}
              style={styles.submitBtn}
            >
              Enviar solicitud de reserva
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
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
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 4,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 20,
    color: tokens.colors.brandDark,
  },
  tourSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 12,
    marginBottom: 24,
  },
  thumbWrapper: {
    width: 60,
    height: 60,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
  },
  summaryInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  summaryTitle: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    color: tokens.colors.ink,
    fontWeight: '600',
    marginBottom: 4,
  },
  summaryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryRating: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 12,
    fontWeight: '600',
    color: tokens.colors.ink,
    marginLeft: 4,
  },
  summaryLocation: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    color: tokens.colors.muted,
  },
  summaryPrice: {
    fontFamily: tokens.typography.interBold,
    fontSize: 14,
    fontWeight: '700',
    color: tokens.colors.coralInk,
    marginLeft: 8,
  },
  form: {
    width: '100%',
  },
  peopleFieldWrapper: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: tokens.colors.ink,
    marginBottom: 6,
    fontFamily: tokens.typography.interSemiBold,
  },
  peopleInputContainer: {
    height: 54,
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  peopleCountText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 15,
    color: tokens.colors.ink,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperMinus: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: tokens.colors.surface200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperValue: {
    fontFamily: tokens.typography.interBold,
    fontSize: 17,
    fontWeight: '700',
    color: tokens.colors.ink,
    minWidth: 14,
    textAlign: 'center',
  },
  stepperPlus: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: tokens.colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  referralWrapper: {
    position: 'relative',
  },
  appliedBadge: {
    position: 'absolute',
    right: 14,
    top: 38,
    backgroundColor: tokens.colors.brandTint,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  appliedText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 11.5,
    fontWeight: '600',
    color: tokens.colors.brandDark,
  },
  totalCard: {
    backgroundColor: tokens.colors.surface200,
    borderRadius: tokens.radii.md,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  totalCalc: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    color: tokens.colors.muted,
    marginBottom: 2,
  },
  totalLabel: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  totalAmount: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 26,
    color: tokens.colors.brandDark,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 24,
  },
  noteText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12.5,
    color: tokens.colors.muted,
  },
  errorText: {
    color: tokens.colors.coralInk,
    fontSize: 13,
    marginBottom: 12,
    fontFamily: tokens.typography.interRegular,
  },
  submitBtn: {
    height: 54,
  },
});
