import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check } from 'lucide-react-native';
import Svg, { Circle as SvgCircle, Path as SvgPath } from 'react-native-svg';
import { tokens } from '../lib/tokens';
import { formatCOP } from '../lib/format';
import { bookingReference } from '../lib/booking';
import { supabase } from '../lib/supabase';
import Button from '../components/Button';

// Medidas de design/app/09-reserva-enviada.svg (coordenadas del diseño menos los 47 de la barra de estado)
const CELEBRATION_HEIGHT = 190;

export default function ReservaEnviadaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    bookingId?: string;
    tourTitle?: string;
    customerName?: string;
    customerPhone?: string;
    peopleCount?: string;
    totalAmount?: string;
  }>();

  // Solo datos de la reserva real: si falta alguno, esa parte no se muestra (nada de ejemplo)
  const firstName = params.customerName?.trim().split(/\s+/)[0];
  const phone = params.customerPhone?.trim();
  const total = params.totalAmount ? Number(params.totalAmount) : NaN;
  // Referencia corta y fija de la reserva: los primeros 4 caracteres de su id
  const requestCode = params.bookingId ? bookingReference(params.bookingId) : null;

  // "Ver mis reservas" solo con sesión: las reservas sin cuenta no quedan en "Mis reservas"
  const [hasSession, setHasSession] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setHasSession(Boolean(data.session)));
  }, []);

  const rows: { label: string; value: string }[] = [];
  if (requestCode) rows.push({ label: 'Solicitud', value: requestCode });
  if (params.tourTitle) rows.push({ label: 'Tour', value: params.tourTitle });
  if (params.peopleCount) rows.push({ label: 'Personas', value: params.peopleCount });
  if (Number.isFinite(total) && total > 0) rows.push({ label: 'Total estimado', value: formatCOP(total) });

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top, paddingBottom: Math.max(insets.bottom, 34) + 24 },
        ]}
        bounces={false}
      >
        {/* Confeti y check */}
        <View style={styles.celebration}>
          <Svg width={390} height={CELEBRATION_HEIGHT} viewBox={`0 47 390 ${CELEBRATION_HEIGHT}`} style={styles.celebrationSvg}>
            <SvgCircle cx={103} cy={120} r={5} fill={tokens.colors.accent} />
            <SvgCircle cx={291} cy={106} r={4} fill={tokens.colors.accentGold} />
            <SvgCircle cx={125} cy={202} r={4} fill={tokens.colors.brand} />
            <SvgCircle cx={279} cy={196} r={6} fill={tokens.colors.accent} />
            <SvgCircle cx={77} cy={158} r={3} fill={tokens.colors.accentGold} />
            <SvgCircle cx={317} cy={154} r={3} fill={tokens.colors.brand} />
            <SvgCircle cx={165} cy={72} r={3} fill={tokens.colors.accentGold} />
            <SvgCircle cx={235} cy={66} r={4} fill={tokens.colors.accent} />
            <SvgPath d="M91,88 q8,-10 16,0 t16,0" fill="none" stroke={tokens.colors.accentGold} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <SvgPath d="M265,220 q8,-10 16,0 t16,0" fill="none" stroke={tokens.colors.brand} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
            <SvgCircle cx={195} cy={150} r={62} fill={tokens.colors.brandTint} />
            <SvgCircle cx={195} cy={150} r={44} fill={tokens.colors.brand} />
            <SvgPath
              d="M20 6L9 17l-5-5"
              transform="translate(173 128) scale(1.83)"
              fill="none"
              stroke={tokens.colors.surface100}
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </View>

        <Text style={styles.title}>¡Solicitud enviada!</Text>
        <Text style={styles.message}>
          {firstName ? `Gracias, ${firstName}. ` : 'Gracias. '}
          {phone
            ? `Te escribiremos por WhatsApp al ${phone} para confirmar fecha y pago.`
            : 'Te escribiremos por WhatsApp para confirmar fecha y pago.'}
        </Text>

        {rows.length > 0 && (
          <View style={styles.summaryCard}>
            {rows.map((row, i) => (
              <View key={row.label} style={[styles.summaryRow, i > 0 && styles.summaryRowDivided]}>
                <Text style={styles.rowLabel}>{row.label}</Text>
                <Text style={styles.rowValue} numberOfLines={1}>
                  {row.value}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Qué sigue */}
        <View style={styles.steps}>
          <View style={styles.stepItem}>
            <View style={[styles.stepIcon, styles.stepDone]}>
              <Check size={12} color={tokens.colors.surface100} strokeWidth={3} />
            </View>
            <Text style={styles.stepText}>Recibimos tu solicitud</Text>
          </View>
          <View style={styles.stepConnector} />
          <View style={styles.stepItem}>
            <View style={[styles.stepIcon, styles.stepCurrent]}>
              <View style={styles.currentDot} />
            </View>
            <Text style={styles.stepText}>Te contactamos por WhatsApp</Text>
          </View>
          <View style={styles.stepConnector} />
          <View style={styles.stepItem}>
            <View style={[styles.stepIcon, styles.stepPending]} />
            <Text style={[styles.stepText, styles.stepTextPending]}>Confirmas fecha y pagas</Text>
          </View>
        </View>

        {hasSession ? (
          <>
            <Button variant="primary" fullWidth onPress={() => router.replace('/mis-reservas')} style={styles.primaryBtn}>
              Ver mis reservas
            </Button>
            <Button variant="outline" fullWidth onPress={() => router.replace('/')} style={styles.secondaryBtn}>
              Seguir explorando
            </Button>
          </>
        ) : (
          <Button variant="primary" fullWidth onPress={() => router.replace('/')} style={styles.primaryBtn}>
            Seguir explorando
          </Button>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  celebration: {
    height: CELEBRATION_HEIGHT,
    marginHorizontal: -24,
    alignItems: 'center',
  },
  celebrationSvg: {
    width: 390,
  },
  title: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 30,
    lineHeight: 36,
    color: tokens.colors.brandDark,
    textAlign: 'center',
    marginTop: 7,
  },
  message: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14.5,
    lineHeight: 22,
    color: tokens.colors.muted,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 10,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    paddingHorizontal: 15,
    paddingTop: 6.5,
    paddingBottom: 10.5,
    marginTop: 22.5,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 28,
    gap: 16,
  },
  summaryRowDivided: {
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surface200,
  },
  rowLabel: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    color: tokens.colors.muted,
  },
  rowValue: {
    flexShrink: 1,
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13.5,
    fontWeight: '600',
    color: tokens.colors.ink,
    textAlign: 'right',
  },
  steps: {
    marginTop: 22,
    marginBottom: 20.5,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
  },
  stepIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepDone: {
    backgroundColor: tokens.colors.brand,
  },
  stepCurrent: {
    backgroundColor: tokens.colors.goldTint,
    borderWidth: 2,
    borderColor: tokens.colors.accentGold,
  },
  currentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: tokens.colors.accentGold,
  },
  stepPending: {
    width: 22,
    height: 22,
    marginLeft: 1,
    marginRight: 13,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: tokens.colors.sand,
  },
  stepConnector: {
    width: 2,
    height: 10,
    marginLeft: 11,
    backgroundColor: tokens.colors.sand,
  },
  stepText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  stepTextPending: {
    fontFamily: tokens.typography.interMedium,
    fontWeight: '500',
    color: tokens.colors.muted,
  },
  primaryBtn: {
    height: 52,
  },
  secondaryBtn: {
    height: 52,
    marginTop: 10,
  },
});
