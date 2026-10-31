import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check } from 'lucide-react-native';
import Svg, { Circle as SvgCircle, Path as SvgPath } from 'react-native-svg';
import { tokens } from '../lib/tokens';
import Button from '../components/Button';

export default function ReservaEnviadaScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    tourTitle?: string;
    customerName?: string;
    customerPhone?: string;
    peopleCount?: string;
    totalAmount?: string;
    tourCategory?: string;
  }>();

  const customerName = params.customerName || 'Camila';
  const customerPhone = params.customerPhone || '+57 300 123 4567';
  const tourTitle = params.tourTitle || 'Parque Tayrona · 3 días';
  const peopleCount = params.peopleCount || '2';
  const totalAmountNum = params.totalAmount ? Number(params.totalAmount) : 900000;

  const formattedTotal = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(totalAmountNum);

  // Generador de código amigable ej. AND-2041
  const requestCode = `AND-${Math.floor(1000 + Math.random() * 9000)}`;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        {/* Gráfico de celebración y check central */}
        <View style={styles.celebrationContainer}>
          <Svg width={300} height={200} style={StyleSheet.absoluteFill}>
            {/* Puntos de confeti */}
            <SvgCircle cx={70} cy={60} r={5} fill={tokens.colors.accent} />
            <SvgCircle cx={250} cy={50} r={4} fill={tokens.colors.accentGold} />
            <SvgCircle cx={90} cy={140} r={4} fill={tokens.colors.brand} />
            <SvgCircle cx={240} cy={135} r={6} fill={tokens.colors.accent} />
            <SvgCircle cx={45} cy={100} r={3} fill={tokens.colors.accentGold} />
            <SvgCircle cx={275} cy={95} r={3} fill={tokens.colors.brand} />
            <SvgCircle cx={130} cy={25} r={3} fill={tokens.colors.accentGold} />
            <SvgCircle cx={195} cy={20} r={4} fill={tokens.colors.accent} />
            <SvgPath
              d="M60,40 q8,-10 16,0 t16,0"
              fill="none"
              stroke={tokens.colors.accentGold}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <SvgPath
              d="M225,150 q8,-10 16,0 t16,0"
              fill="none"
              stroke={tokens.colors.brand}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </Svg>

          <View style={styles.outerCircle}>
            <View style={styles.innerCircle}>
              <Check size={40} color={tokens.colors.surface100} strokeWidth={3} />
            </View>
          </View>
        </View>

        {/* Título y Mensaje */}
        <Text style={styles.title}>¡Solicitud enviada!</Text>
        <Text style={styles.message}>
          Gracias, {customerName}. Te escribiremos por WhatsApp al {customerPhone} para confirmar fecha y pago.
        </Text>

        {/* Resumen de la reserva */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.rowLabel}>Solicitud</Text>
            <Text style={styles.rowValue}>{requestCode}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.rowLabel}>Tour</Text>
            <Text style={styles.rowValue} numberOfLines={1}>
              {tourTitle}
            </Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.rowLabel}>Personas</Text>
            <Text style={styles.rowValue}>{peopleCount}</Text>
          </View>
          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.rowLabel}>Total estimado</Text>
            <Text style={[styles.rowValue, { color: tokens.colors.ink, fontWeight: '700' }]}>
              {formattedTotal}
            </Text>
          </View>
        </View>

        {/* Línea de pasos Qué Sigue */}
        <View style={styles.stepperSection}>
          {/* Paso 1: Recibido */}
          <View style={styles.stepItem}>
            <View style={styles.stepIconCompleted}>
              <Check size={14} color={tokens.colors.surface100} strokeWidth={2.6} />
            </View>
            <Text style={styles.stepTextActive}>Recibimos tu solicitud</Text>
          </View>
          <View style={styles.stepConnector} />

          {/* Paso 2: WhatsApp */}
          <View style={styles.stepItem}>
            <View style={styles.stepIconCurrent}>
              <View style={styles.currentDot} />
            </View>
            <Text style={styles.stepTextActive}>Te contactamos por WhatsApp</Text>
          </View>
          <View style={styles.stepConnector} />

          {/* Paso 3: Confirmación y pago */}
          <View style={styles.stepItem}>
            <View style={styles.stepIconPending} />
            <Text style={styles.stepTextPending}>Confirmas fecha y pagas</Text>
          </View>
        </View>

        {/* Botones de acción */}
        <View style={styles.actions}>
          <Button
            variant="primary"
            fullWidth
            onPress={() => router.push('/')}
            style={styles.primaryBtn}
          >
            Ver mis reservas
          </Button>

          <Button
            variant="outline"
            fullWidth
            onPress={() => router.push('/')}
            style={styles.outlineBtn}
          >
            Seguir explorando
          </Button>
        </View>

        {/* Indicador de inicio */}
        <View style={styles.homeIndicatorWrapper}>
          <View style={styles.homeIndicator} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
    alignItems: 'center',
  },
  celebrationContainer: {
    width: 300,
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    marginBottom: 8,
  },
  outerCircle: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: tokens.colors.brandTint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: tokens.colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 30,
    color: tokens.colors.brandDark,
    textAlign: 'center',
    marginBottom: 10,
  },
  message: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14.5,
    lineHeight: 22,
    color: tokens.colors.muted,
    textAlign: 'center',
    maxWidth: 320,
    marginBottom: 24,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 16,
    marginBottom: 24,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  rowLabel: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    color: tokens.colors.muted,
  },
  rowValue: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13.5,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  divider: {
    height: 1,
    backgroundColor: tokens.colors.surface200,
    marginVertical: 6,
  },
  stepperSection: {
    width: '100%',
    paddingHorizontal: 12,
    marginBottom: 28,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  stepIconCompleted: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: tokens.colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepIconCurrent: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: tokens.colors.goldTint,
    borderWidth: 2,
    borderColor: tokens.colors.accentGold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: tokens.colors.accentGold,
  },
  stepIconPending: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: tokens.colors.sand,
  },
  stepTextActive: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  stepTextPending: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 14,
    color: tokens.colors.muted,
  },
  stepConnector: {
    width: 2,
    height: 14,
    backgroundColor: tokens.colors.sand,
    marginLeft: 11,
    marginVertical: 2,
  },
  actions: {
    width: '100%',
    gap: 12,
    marginBottom: 16,
  },
  primaryBtn: {
    height: 52,
  },
  outlineBtn: {
    height: 52,
  },
  homeIndicatorWrapper: {
    alignItems: 'center',
    paddingTop: 8,
  },
  homeIndicator: {
    width: 134,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: tokens.colors.ink,
  },
});
