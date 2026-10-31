import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { tokens } from '../lib/tokens';
import Button from '../components/Button';
import Badge360 from '../components/Badge360';
import Logo from '../components/Logo';
import WelcomeLandscapeIllustration from '../components/WelcomeLandscapeIllustration';

const { height } = Dimensions.get('window');

export default function BienvenidaScreen() {
  const router = useRouter();

  return (
    <View style={styles.screen}>
      {/* Ilustración de paisaje superior */}
      <View style={styles.landscapeWrapper}>
        <WelcomeLandscapeIllustration />

        {/* Encabezado con logo */}
        <SafeAreaView style={styles.headerSafe}>
          <View style={styles.logoRow}>
            <Logo onDark={true} size="normal" />
          </View>
        </SafeAreaView>

        {/* Insignia 360° flotante */}
        <View style={styles.badgeWrapper}>
          <Badge360 />
        </View>
      </View>

      {/* Hoja inferior blanca con contenido y acciones */}
      <View style={styles.sheet}>
        <View style={styles.sheetContent}>
          {/* Título */}
          <Text style={styles.title}>
            El Caribe y los Andes,{'\n'}en un mismo viaje.
          </Text>

          {/* Descripción */}
          <Text style={styles.description}>
            Mira cada destino en 360° antes de reservar, o gana comisión recomendando tours.
          </Text>

          {/* Botones de acción */}
          <View style={styles.actions}>
            <Button
              variant="primary"
              fullWidth
              onPress={() => router.push('/registro?role=traveler')}
              style={styles.primaryBtn}
            >
              Soy viajero · Crear cuenta
            </Button>

            <Button
              variant="outline"
              fullWidth
              onPress={() => router.push('/registro?role=seller')}
              style={styles.outlineBtn}
            >
              Quiero vender tours
            </Button>
          </View>

          {/* Enlace para iniciar sesión */}
          <View style={styles.loginRow}>
            <Text style={styles.loginQuestion}>¿Ya tienes cuenta? </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.push('/iniciar-sesion')}
            >
              <Text style={styles.loginLink}>Inicia sesión</Text>
            </TouchableOpacity>
          </View>

          {/* Enlace secundario para explorar tours */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.push('/')}
            style={styles.exploreLink}
          >
            <Text style={styles.exploreText}>Explorar tours sin registrarme</Text>
          </TouchableOpacity>
        </View>

        {/* Indicador de inicio */}
        <View style={styles.homeIndicatorWrapper}>
          <View style={styles.homeIndicator} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.colors.brandDark,
  },
  landscapeWrapper: {
    flex: 1,
    position: 'relative',
    minHeight: 380,
  },
  headerSafe: {
    zIndex: 10,
  },
  logoRow: {
    paddingHorizontal: 28,
    paddingTop: 16,
  },
  badgeWrapper: {
    position: 'absolute',
    bottom: 24,
    left: 28,
    zIndex: 10,
  },
  sheet: {
    backgroundColor: tokens.colors.surface100,
    borderTopLeftRadius: tokens.radii.lg,
    borderTopRightRadius: tokens.radii.lg,
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 16,
    zIndex: 20,
    marginTop: -20,
  },
  sheetContent: {
    width: '100%',
  },
  title: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 30,
    lineHeight: 36,
    color: tokens.colors.brandDark,
    marginBottom: 12,
  },
  description: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 15,
    lineHeight: 22,
    color: tokens.colors.muted,
    marginBottom: 28,
  },
  actions: {
    width: '100%',
    gap: 12,
    marginBottom: 20,
  },
  primaryBtn: {
    height: 54,
  },
  outlineBtn: {
    height: 54,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  loginQuestion: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14,
    color: tokens.colors.muted,
  },
  loginLink: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14,
    color: tokens.colors.brand,
  },
  exploreLink: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  exploreText: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 13,
    color: tokens.colors.muted,
    textDecorationLine: 'underline',
  },
  homeIndicatorWrapper: {
    alignItems: 'center',
    paddingTop: 12,
  },
  homeIndicator: {
    width: 134,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: tokens.colors.ink,
  },
});
