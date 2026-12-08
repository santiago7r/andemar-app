import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PanResponder,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as ScreenOrientation from 'expo-screen-orientation';
import { X, RefreshCw } from 'lucide-react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { tokens } from '../../../lib/tokens';
import { supabase } from '../../../lib/supabase';
import type { Tour } from '../../../lib/types';
import Viewer360Landscape, { PANORAMA_PAN } from '../../../components/Viewer360Landscape';
import Visor360Web from '../../../components/Visor360Web';
import { SITE_URL } from '../../../lib/site';

// Visor 360° (A7). El video lo reproduce la web: la app abre ${SITE_URL}/visor/[id] en un WebView, que
// trae los controles del diseño (línea de tiempo, pausa, giroscopio, reservar) y avisa "cerrar" y
// "reservar". Si falta EXPO_PUBLIC_SITE_URL o la página no carga, se muestra la ilustración del diseño,
// que se puede deslizar (sin controles de video, porque no habría video detrás).
// Medidas de design/app/07-visor-360.svg (390×844, barra de estado de 47).

// Grados que gira la brújula al deslizar de un extremo al otro del panorama
const COMPASS_RANGE_DEG = 90;

export default function Visor360Screen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const [tour, setTour] = useState<Tour | null>(null);
  const [showHint, setShowHint] = useState(true);
  const [webFailed, setWebFailed] = useState(false);
  // Modo gafas: pantalla en horizontal y sin barra de estado; al salir del visor vuelve a vertical
  const [glasses, setGlasses] = useState(false);
  const handleGlasses = useCallback((on: boolean) => {
    setGlasses(on);
    ScreenOrientation.lockAsync(
      on ? ScreenOrientation.OrientationLock.LANDSCAPE : ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch(() => {});
  }, []);
  useEffect(
    () => () => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
    },
    []
  );

  // Desplazamiento del panorama, limitado al dibujo extra de cada lado
  const panX = useRef(new Animated.Value(0)).current;
  const offsetX = useRef(0);
  const clamp = (x: number) => Math.max(-PANORAMA_PAN, Math.min(PANORAMA_PAN, x));

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => setShowHint(false),
      onPanResponderMove: (_evt, g) => panX.setValue(clamp(offsetX.current + g.dx)),
      onPanResponderRelease: (_evt, g) => {
        offsetX.current = clamp(offsetX.current + g.dx);
      },
    })
  ).current;

  useEffect(() => {
    if (!id) return;
    supabase
      .from('tours')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setTour(data as Tour);
      });
  }, [id]);

  // Sin datos del tour solo se dice "Visor 360°" (antes decía "Parque Tayrona" para cualquiera)
  const tourTitle = tour?.title ? `${tour.title.split('·')[0].trim()} · 360°` : 'Visor 360°';

  // Deslizar a la izquierda equivale a girar la vista a la derecha
  const compassRotation = panX.interpolate({
    inputRange: [-PANORAMA_PAN, PANORAMA_PAN],
    outputRange: [`${COMPASS_RANGE_DEG / 2}deg`, `-${COMPASS_RANGE_DEG / 2}deg`],
  });

  // El diseño deja 32 pt bajo los controles (34 de zona del indicador de inicio)
  const controlsBottom = Math.max(insets.bottom, 34) - 2;

  if (SITE_URL && id && !webFailed) {
    return (
      <View style={styles.screen}>
        <StatusBar style="light" hidden={glasses} />
        <Visor360Web
          url={`${SITE_URL}/visor/${encodeURIComponent(id)}`}
          onClose={() => router.back()}
          onReserve={() => router.push(`/tour/${id}/reservar`)}
          onError={() => setWebFailed(true)}
          onGlassesChange={handleGlasses}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen} {...panResponder.panHandlers}>
      {/* Panorama deslizable: más ancho que la pantalla, centrado igual que en el diseño */}
      <Animated.View
        style={[
          styles.panorama,
          { left: -PANORAMA_PAN, width: width + PANORAMA_PAN * 2, transform: [{ translateX: panX }] },
        ]}
      >
        <Viewer360Landscape />
      </Animated.View>

      {/* Cabecera: cerrar, título y brújula */}
      <View style={[styles.header, { top: insets.top + 21 }]} pointerEvents="box-none">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.back()}
          style={styles.closeButton}
          aria-label="Cerrar visor 360°"
        >
          <X size={20} color={tokens.colors.surface100} strokeWidth={2} />
        </TouchableOpacity>

        <View style={styles.headerTitleCol} pointerEvents="none">
          <Text style={styles.titleText} numberOfLines={1}>
            {tourTitle}
          </Text>
          <Text style={styles.subtitleText}>Arrastra para mirar alrededor</Text>
        </View>

        <View style={styles.compassContainer} pointerEvents="none">
          <Animated.View style={{ transform: [{ rotate: compassRotation }] }}>
            <Svg width={44} height={44} viewBox="322 68 44 44">
              <Circle cx="344" cy="90" r="22" fill="#10201C" opacity={0.55} />
              <Path d="M344,90 L333,73 A20,20 0 0 1 355,73 Z" fill={tokens.colors.accentGold} opacity={0.9} />
              <Circle cx="344" cy="90" r="21.4" fill="none" stroke="#FBF8F3" strokeWidth="1.2" opacity={0.6} />
            </Svg>
          </Animated.View>
          <Text style={styles.compassLabel}>N</Text>
        </View>
      </View>

      {/* Pista en el centro hasta el primer deslizamiento */}
      {showHint && (
        <View style={[styles.hintContainer, { top: insets.top + 253 }]} pointerEvents="none">
          <View style={styles.hintCircle}>
            <RefreshCw size={28} color={tokens.colors.surface100} strokeWidth={1.8} />
          </View>
          <Text style={styles.hintText}>Desliza para mirar alrededor</Text>
        </View>
      )}

      {/* Controles: por ahora solo reservar */}
      <View style={[styles.controlsCard, { bottom: controlsBottom }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => (id ? router.push(`/tour/${id}/reservar`) : router.back())}
          style={styles.reserveButton}
        >
          <Text style={styles.reserveButtonText}>Reservar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#10352F',
    overflow: 'hidden',
  },
  panorama: {
    position: 'absolute',
    top: 0,
    bottom: 0,
  },
  header: {
    position: 'absolute',
    left: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'flex-start',
    zIndex: 10,
  },
  closeButton: {
    width: 40,
    height: 40,
    marginTop: 2,
    borderRadius: 20,
    backgroundColor: '#10201C',
    borderWidth: 1,
    borderColor: 'rgba(251, 248, 243, 0.35)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleCol: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingTop: 5,
  },
  titleText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    lineHeight: 19,
    fontWeight: '600',
    color: tokens.colors.surface100,
  },
  subtitleText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.surface100,
    opacity: 0.8,
    marginTop: 2.5,
  },
  compassContainer: {
    width: 44,
    alignItems: 'center',
  },
  compassLabel: {
    marginTop: 3.5,
    fontFamily: tokens.typography.interBold,
    fontSize: 11,
    lineHeight: 13,
    fontWeight: '700',
    color: tokens.colors.surface100,
  },
  hintContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 15,
  },
  hintCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(16, 32, 28, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  hintText: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 13,
    lineHeight: 16,
    color: tokens.colors.surface100,
    opacity: 0.9,
  },
  controlsCard: {
    position: 'absolute',
    left: 16,
    right: 16,
    backgroundColor: 'rgba(15, 26, 22, 0.78)',
    borderRadius: 24,
    padding: 20,
    zIndex: 20,
  },
  reserveButton: {
    height: 44,
    borderRadius: 22,
    backgroundColor: tokens.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reserveButtonText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
});
