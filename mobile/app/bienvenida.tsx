import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tokens } from '../lib/tokens';
import Button from '../components/Button';
import Badge360 from '../components/Badge360';
import Logo from '../components/Logo';
import WelcomeLandscapeIllustration from '../components/WelcomeLandscapeIllustration';

// En el diseño (390×844) la hoja blanca empieza en y=420 y deja 90 pt bajo "Inicia sesión",
// de los cuales 34 son la zona del indicador de inicio del iPhone (lo dibuja el sistema, no la app).
const HOME_INDICATOR_ZONE = 34;
const SPACE_BELOW_LOGIN = 56;
const EXPLORE_LINK_HEIGHT = 35; // "Explorar tours…" ocupa parte de ese espacio libre

export default function BienvenidaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      {/* Ilustración de paisaje superior */}
      <View style={styles.landscapeWrapper}>
        <WelcomeLandscapeIllustration />

        {/* Encabezado con logo, bajo la barra de estado del teléfono */}
        <View style={[styles.logoRow, { paddingTop: insets.top + 16 }]}>
          <Logo onDark={true} size="normal" />
        </View>

        {/* Insignia 360° flotante */}
        <View style={styles.badgeWrapper}>
          <Badge360 />
        </View>
      </View>

      {/* Hoja inferior blanca con contenido y acciones */}
      <View
        style={[
          styles.sheet,
          { paddingBottom: Math.max(insets.bottom, HOME_INDICATOR_ZONE) + SPACE_BELOW_LOGIN - EXPLORE_LINK_HEIGHT },
        ]}
      >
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

          {/* Enlace secundario para explorar tours (no está en el diseño; ocupa el espacio libre inferior) */}
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => router.replace('/')}
            style={styles.exploreLink}
          >
            <Text style={styles.exploreText}>Explorar tours sin registrarme</Text>
          </TouchableOpacity>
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
  logoRow: {
    paddingHorizontal: 28,
    zIndex: 10,
  },
  badgeWrapper: {
    position: 'absolute',
    bottom: 36,
    left: 28,
    zIndex: 10,
  },
  sheet: {
    backgroundColor: tokens.colors.surface100,
    borderTopLeftRadius: tokens.radii.lg,
    borderTopRightRadius: tokens.radii.lg,
    paddingHorizontal: 28,
    paddingTop: 32,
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
    marginBottom: 9,
  },
  description: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 15,
    lineHeight: 22,
    color: tokens.colors.muted,
    marginBottom: 22,
  },
  actions: {
    width: '100%',
    gap: 12,
    marginBottom: 18,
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
    height: 17,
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
    justifyContent: 'center',
    height: EXPLORE_LINK_HEIGHT,
  },
  exploreText: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 13,
    color: tokens.colors.muted,
    textDecorationLine: 'underline',
  },
});
