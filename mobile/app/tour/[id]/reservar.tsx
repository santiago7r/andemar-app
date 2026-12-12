import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  User,
  Phone,
  Link as LinkIcon,
  MessageCircle,
  Star,
  Minus,
  Plus,
  Tag as TagIcon,
} from 'lucide-react-native';
import { tokens } from '../../../lib/tokens';
import { formatCOP } from '../../../lib/format';
import { supabase } from '../../../lib/supabase';
import { SITE_URL } from '../../../lib/site';
import LegalConsent from '../../../components/LegalConsent';
import { usePayOnline } from '../../../lib/payments';
import type { Tour } from '../../../lib/types';
import Input from '../../../components/Input';
import Button from '../../../components/Button';
import TourCoverIllustration from '../../../components/TourCoverIllustration';
import OfferBadge, { offerUntil } from '../../../components/OfferBadge';
import { normalizePromoCode, offerUnitDiscount, quotePrice, type PriceQuote } from '../../../lib/pricing';
import { attachOffers, loadLiveOffers } from '../../../lib/offers';

export default function ReservarScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const payOnline = usePayOnline();
  const [submitting, setSubmitting] = useState(false);

  // Formulario
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [peopleCount, setPeopleCount] = useState(2);
  const [referralCode, setReferralCode] = useState('');
  const [codeApplied, setCodeApplied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Código promocional: lo revisa y lo calcula el servidor (/api/precio), igual que en la web
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [checkingPromo, setCheckingPromo] = useState(false);
  const [serverQuote, setServerQuote] = useState<PriceQuote | null>(null);

  useEffect(() => {
    // Con sesión, el nombre se llena solo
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
      .then(({ data, error: loadError }) => {
        // Si no existe o no carga se dice así: nunca se reserva un tour de ejemplo
        if (!loadError && data) {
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

  // "Aplicado" solo si el código es de un vendedor de verdad (antes bastaba con escribir 8 caracteres).
  // RLS no deja leer perfiles ajenos: se usa la función seller_id_for_referral_code de la base.
  useEffect(() => {
    const code = referralCode.trim();
    setCodeApplied(false);
    if (code.length < 6) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const candidates = Array.from(new Set([code.toUpperCase(), code.toLowerCase()]));
      for (const candidate of candidates) {
        const { data } = await supabase.rpc('seller_id_for_referral_code', { code: candidate });
        if (cancelled) return;
        if (data) {
          setCodeApplied(true);
          return;
        }
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [referralCode]);

  const basePrice = tour?.price_cop ?? 0;
  const offer = tour?.offer ?? null;
  const group =
    tour?.group_min_people && tour.group_discount_pct
      ? { minPeople: Number(tour.group_min_people), pct: Number(tour.group_discount_pct) }
      : null;
  // Solo se aplica el descuento mayor. Con código aplicado manda el cálculo del servidor
  const localQuote = quotePrice({ unitPrice: basePrice, people: peopleCount, offer, group, formatCOP });
  const quote = appliedPromo && serverQuote && serverQuote.people === peopleCount ? serverQuote : localQuote;
  const unitPrice = offer ? basePrice - offerUnitDiscount(offer, basePrice) : basePrice;
  const totalAmount = quote.total;
  const formattedUnitPrice = formatCOP(unitPrice);
  const formattedTotal = formatCOP(totalAmount);

  async function fetchQuote(code: string, count: number) {
    const res = await fetch(`${SITE_URL}/api/precio`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tourId: tour?.id ?? id, people: count, promoCode: code }),
    });
    return (await res.json().catch(() => ({}))) as { quote?: PriceQuote; promoError?: string | null; error?: string };
  }

  useEffect(() => {
    if (!appliedPromo) return;
    let cancelled = false;
    fetchQuote(appliedPromo, peopleCount)
      .then((data) => {
        if (!cancelled && data.quote) setServerQuote(data.quote);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [peopleCount, appliedPromo]);

  async function applyPromo() {
    const code = normalizePromoCode(promoInput);
    if (!code || !SITE_URL) return;
    setCheckingPromo(true);
    setPromoMessage(null);
    try {
      const data = await fetchQuote(code, peopleCount);
      if (data.promoError || !data.quote) {
        setPromoMessage({ ok: false, text: data.promoError ?? data.error ?? 'No se pudo revisar el código.' });
        setAppliedPromo('');
        setServerQuote(null);
      } else {
        setAppliedPromo(code);
        setServerQuote(data.quote);
        setPromoMessage(
          data.quote.kind === 'promo'
            ? { ok: true, text: 'Código aplicado.' }
            : { ok: true, text: 'Código válido, pero ya tienes un descuento mayor: se aplica solo el mayor.' }
        );
      }
    } catch {
      setPromoMessage({ ok: false, text: 'No pudimos revisar el código. Revisa tu conexión.' });
    }
    setCheckingPromo(false);
  }

  function removePromo() {
    setAppliedPromo('');
    setServerQuote(null);
    setPromoInput('');
    setPromoMessage(null);
  }
  const peopleLabel = `${peopleCount} ${peopleCount === 1 ? 'persona' : 'personas'}`;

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
          promoCode: appliedPromo || null,
        }),
      });
      const result = (await res.json().catch(() => ({}))) as {
        error?: string;
        field?: string;
        checkoutUrl?: string;
        bookingId?: string;
      };

      if (!res.ok || result.error) {
        setSubmitting(false);
        if (result.field === 'promoCode') {
          removePromo();
          setPromoMessage({ ok: false, text: result.error ?? 'Ese código ya no sirve.' });
        }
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
          bookingId: result.bookingId ?? '',
          tourTitle: tour?.title,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          peopleCount: peopleCount.toString(),
          totalAmount: totalAmount.toString(),
        },
      });
    } catch {
      // Sin conexión o servidor caído: no se muestra como enviada
      setSubmitting(false);
      setError('No pudimos conectar con Andemar. Revisa tu conexión e intenta de nuevo.');
    }
  }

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

  const rating = typeof tour.rating === 'number' && tour.rating > 0 ? tour.rating.toFixed(1) : null;
  // En el resumen va la región ("Playa y selva, Magdalena" → "Magdalena"), como en el diseño
  const region = tour.location.includes(',') ? tour.location.split(',').pop()!.trim() : tour.location;

  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingTop: insets.top + 17, paddingBottom: Math.max(insets.bottom, 34) + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Cabecera: atrás y título centrado */}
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
              <TourCoverIllustration category={tour.category} variant="thumb" width={60} height={60} />
            </View>

            <View style={styles.summaryInfo}>
              <Text style={styles.summaryTitle} numberOfLines={1}>
                {tour.title}
              </Text>
              <View style={styles.summaryMetaRow}>
                {rating && (
                  <>
                    <Star size={14} fill={tokens.colors.accentGold} color={tokens.colors.accentGold} strokeWidth={0} />
                    <Text style={styles.summaryRating}>{rating}</Text>
                  </>
                )}
                <Text style={[styles.summaryLocation, !rating && { marginLeft: 0 }]} numberOfLines={1}>
                  {rating ? '· ' : ''}
                  {region}
                </Text>
                <Text style={styles.summaryPrice}>{formattedUnitPrice}</Text>
              </View>
            </View>
          </View>

          {offer && (
            <View style={styles.offerRow}>
              <OfferBadge offer={offer} />
              <Text style={styles.offerText} numberOfLines={1}>
                {offer.title} · {offerUntil(offer)}
              </Text>
            </View>
          )}

          {/* Formulario */}
          <Input
            label="Nombre completo"
            placeholder="Camila Rojas"
            value={customerName}
            onChangeText={setCustomerName}
            autoComplete="name"
            containerStyle={styles.field}
            icon={<User size={20} color={tokens.colors.muted} strokeWidth={1.8} />}
          />

          <Input
            label="WhatsApp"
            placeholder="+57 300 123 4567"
            value={customerPhone}
            onChangeText={setCustomerPhone}
            keyboardType="phone-pad"
            autoComplete="tel"
            containerStyle={styles.field}
            icon={<Phone size={20} color={tokens.colors.muted} strokeWidth={1.8} />}
          />

          {/* Número de personas */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Número de personas</Text>
            <View style={styles.peopleInputContainer}>
              <Text style={styles.peopleCountText}>{peopleLabel}</Text>

              <View style={styles.stepperContainer}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setPeopleCount(Math.max(1, peopleCount - 1))}
                  style={[styles.stepperBtn, styles.stepperMinus, peopleCount <= 1 && { opacity: 0.5 }]}
                  disabled={peopleCount <= 1}
                  aria-label="Una persona menos"
                >
                  <Minus size={16} color={tokens.colors.ink} strokeWidth={2} />
                </TouchableOpacity>

                <Text style={styles.stepperValue}>{peopleCount}</Text>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setPeopleCount(Math.min(20, peopleCount + 1))}
                  style={[styles.stepperBtn, styles.stepperPlus, peopleCount >= 20 && { opacity: 0.5 }]}
                  disabled={peopleCount >= 20}
                  aria-label="Una persona más"
                >
                  <Plus size={16} color={tokens.colors.surface100} strokeWidth={2} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {group && (
            <Text style={[styles.groupHint, peopleCount >= group.minPeople && styles.groupHintOn]}>
              {peopleCount >= group.minPeople
                ? `Precio de grupo: −${group.pct} % por ser ${group.minPeople} o más personas.`
                : `Desde ${group.minPeople} personas: −${group.pct} % por grupo.`}
            </Text>
          )}

          {/* Código de referido */}
          <View style={styles.referralWrapper}>
            <Input
              label="Código de referido (opcional)"
              placeholder="Ej. K7M2X9QA"
              value={referralCode}
              onChangeText={setReferralCode}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={8}
              containerStyle={{ marginBottom: 0 }}
              style={referralCode ? styles.referralFilled : undefined}
              icon={<LinkIcon size={20} color={tokens.colors.muted} strokeWidth={1.8} />}
            />
            {codeApplied && (
              <View style={styles.appliedBadge} pointerEvents="none">
                <Text style={styles.appliedText}>Aplicado</Text>
              </View>
            )}
          </View>

          {/* Código promocional */}
          <View style={styles.promoRow}>
            <Input
              label="Código promocional (opcional)"
              placeholder="Ej. VERANO10"
              value={appliedPromo || promoInput}
              editable={!appliedPromo}
              onChangeText={(t) => {
                setPromoInput(normalizePromoCode(t));
                setPromoMessage(null);
              }}
              onSubmitEditing={applyPromo}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={20}
              containerStyle={styles.promoInput}
              style={styles.referralFilled}
              icon={<TagIcon size={20} color={tokens.colors.muted} strokeWidth={1.8} />}
            />
            <Button
              variant="outline"
              onPress={() => (appliedPromo ? removePromo() : void applyPromo())}
              loading={checkingPromo}
              disabled={checkingPromo || (!appliedPromo && !promoInput)}
              style={styles.promoBtn}
            >
              {appliedPromo ? 'Quitar' : 'Aplicar'}
            </Button>
          </View>
          {promoMessage && (
            <Text style={[styles.promoMessage, { color: promoMessage.ok ? tokens.colors.brandDark : tokens.colors.coralInk }]}>
              {promoMessage.text}
            </Text>
          )}

          {/* Descuento aplicado (solo el mayor) */}
          {quote.discount > 0 && (
            <View style={styles.discountRow}>
              <Text style={styles.discountLabel}>{quote.label}</Text>
              <Text style={styles.discountAmount}>−{formatCOP(quote.discount)}</Text>
            </View>
          )}

          {/* Total estimado */}
          <View style={styles.totalCard}>
            <View>
              <Text style={styles.totalCalc}>
                {peopleLabel} × {formatCOP(basePrice)}
              </Text>
              <Text style={styles.totalLabel}>Total estimado</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              {quote.discount > 0 && <Text style={styles.totalOld}>{formatCOP(quote.baseAmount)}</Text>}
              <Text style={styles.totalAmount}>{formattedTotal}</Text>
            </View>
          </View>

          {/* Nota */}
          <View style={styles.noteRow}>
            <MessageCircle size={16} color={tokens.colors.muted} strokeWidth={1.8} />
            <Text style={styles.noteText}>
              {payOnline ? 'Pagas en línea con Wompi. La fecha te la confirmamos por WhatsApp.' : 'Confirmamos fecha y pago contigo por WhatsApp.'}
            </Text>
          </View>

          {error && (
            <Text style={styles.errorText} role="alert">
              {error}
            </Text>
          )}

          <Button variant="primary" fullWidth onPress={handleEnviarReserva} loading={submitting} style={styles.submitBtn}>
            {payOnline ? 'Reservar y pagar' : 'Enviar solicitud de reserva'}
          </Button>
          <LegalConsent kind="booking" style={styles.legalText} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// Medidas de design/app/08-reservar.svg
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
  scrollContent: {
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    marginBottom: 20,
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
    flex: 1,
    textAlign: 'center',
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: tokens.colors.brandDark,
  },
  // Tarjeta de 342×84 con miniatura de 60×60
  tourSummaryCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 11,
    marginBottom: 24,
  },
  thumbWrapper: {
    width: 60,
    height: 60,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 14,
  },
  summaryInfo: {
    flex: 1,
    marginTop: 5,
  },
  summaryTitle: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  summaryMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4.5,
  },
  summaryRating: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: tokens.colors.ink,
    marginLeft: 4,
  },
  summaryLocation: {
    flex: 1,
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.muted,
    marginLeft: 8,
  },
  summaryPrice: {
    fontFamily: tokens.typography.interBold,
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
    color: tokens.colors.coralInk,
    marginLeft: 8,
  },
  field: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13,
    fontWeight: '600',
    color: tokens.colors.ink,
    marginBottom: 7.5,
  },
  // Caja de 56 de alto con el selector a la derecha
  peopleInputContainer: {
    height: 56,
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 15,
    paddingRight: 12,
  },
  peopleCountText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 15,
    color: tokens.colors.ink,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepperBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepperMinus: {
    backgroundColor: tokens.colors.surface200,
  },
  stepperPlus: {
    backgroundColor: tokens.colors.brand,
  },
  stepperValue: {
    width: 34,
    textAlign: 'center',
    fontFamily: tokens.typography.interBold,
    fontSize: 17,
    fontWeight: '700',
    color: tokens.colors.ink,
  },
  referralWrapper: {
    position: 'relative',
    marginBottom: 18.5,
  },
  referralFilled: {
    fontFamily: tokens.typography.interSemiBold,
  },
  appliedBadge: {
    position: 'absolute',
    right: 43,
    bottom: 14,
    height: 24,
    paddingHorizontal: 10,
    borderRadius: tokens.radii.sm,
    backgroundColor: tokens.colors.brandTint,
    justifyContent: 'center',
  },
  appliedText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 11.5,
    fontWeight: '600',
    color: tokens.colors.brandDark,
  },
  // 342×70, radio 16; el total (Fraunces 26) alineado abajo con "Total estimado"
  offerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: -8,
    marginBottom: 16,
  },
  offerText: {
    flex: 1,
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
  },
  groupHint: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
    marginTop: -8,
    marginBottom: 16,
  },
  groupHintOn: {
    color: tokens.colors.brandDark,
    fontFamily: tokens.typography.interSemiBold,
  },
  promoRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  promoInput: {
    flex: 1,
    marginBottom: 0,
  },
  promoBtn: {
    height: 52,
    paddingHorizontal: 16,
  },
  promoMessage: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 6,
  },
  discountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    backgroundColor: tokens.colors.brandTint,
    borderRadius: tokens.radii.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 16,
  },
  discountLabel: {
    flex: 1,
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.brandDark,
  },
  discountAmount: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.brandDark,
  },
  totalOld: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
    textDecorationLine: 'line-through',
  },
  totalCard: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    backgroundColor: tokens.colors.surface200,
    borderRadius: tokens.radii.md,
    paddingHorizontal: 16,
    paddingTop: 15.5,
    paddingBottom: 14,
  },
  totalCalc: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
  },
  totalLabel: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '600',
    color: tokens.colors.ink,
    marginTop: 3.5,
  },
  totalAmount: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 26,
    lineHeight: 32,
    color: tokens.colors.brandDark,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14.5,
    marginBottom: 14,
  },
  legalText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 11.5,
    lineHeight: 16,
    color: tokens.colors.muted,
    textAlign: 'center',
    marginTop: 12,
  },
  noteText: {
    flex: 1,
    fontFamily: tokens.typography.interRegular,
    fontSize: 12.5,
    lineHeight: 16,
    color: tokens.colors.muted,
  },
  errorText: {
    color: tokens.colors.coralInk,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
    fontFamily: tokens.typography.interRegular,
  },
  submitBtn: {
    height: 54,
  },
});
