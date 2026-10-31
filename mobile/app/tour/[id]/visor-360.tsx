import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  PanResponder,
  Animated,
  Dimensions,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { X, RotateCw, Pause, Play, Glasses } from 'lucide-react-native';
import { tokens } from '../../../lib/tokens';
import { supabase } from '../../../lib/supabase';
import type { Tour } from '../../../lib/types';
import Viewer360Landscape from '../../../components/Viewer360Landscape';

const { width } = Dimensions.get('window');

export default function Visor360Screen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [tour, setTour] = useState<Tour | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isVRMode, setIsVRMode] = useState(false);
  const [showHint, setShowHint] = useState(true);

  // Animación de desplazamiento horizontal y rotación de brújula
  const panX = useRef(new Animated.Value(0)).current;
  const currentOffsetX = useRef(0);
  const headingAngle = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setShowHint(false);
      },
      onPanResponderMove: (_evt, gestureState) => {
        const nextX = (currentOffsetX.current + gestureState.dx) % 360;
        panX.setValue(nextX);
        headingAngle.setValue(-nextX);
      },
      onPanResponderRelease: (_evt, gestureState) => {
        currentOffsetX.current = (currentOffsetX.current + gestureState.dx) % 360;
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

  const tourTitle = tour?.title ? `${tour.title.split('·')[0].trim()} · 360°` : 'Parque Tayrona · 360°';

  const compassRotation = headingAngle.interpolate({
    inputRange: [-360, 360],
    outputRange: ['-360deg', '360deg'],
  });

  return (
    <View style={styles.screen} {...panResponder.panHandlers}>
      {/* Lienzo panorámico 360° reactivo al arrastre */}
      <Animated.View
        style={[
          styles.panoramaContainer,
          {
            transform: [{ translateX: panX }],
          },
        ]}
      >
        <Viewer360Landscape />
      </Animated.View>

      {/* Cabecera superior con botón cerrar, título y brújula */}
      <SafeAreaView style={styles.safeHeader}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.back()}
            style={styles.closeButton}
            aria-label="Cerrar visor 360"
          >
            <X size={20} color={tokens.colors.surface100} strokeWidth={2} />
          </TouchableOpacity>

          <View style={styles.headerTitleCol}>
            <Text style={styles.titleText}>{tourTitle}</Text>
            <Text style={styles.subtitleText}>Arrastra para mirar alrededor</Text>
          </View>

          {/* Brújula interactiva */}
          <View style={styles.compassContainer}>
            <Animated.View
              style={[
                styles.compassRing,
                {
                  transform: [{ rotate: compassRotation }],
                },
              ]}
            >
              <View style={styles.compassCone} />
            </Animated.View>
            <Text style={styles.compassLabel}>N</Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Pista de giro en el centro */}
      {showHint && (
        <View style={styles.hintContainer} pointerEvents="none">
          <View style={styles.hintCircle}>
            <RotateCw size={26} color={tokens.colors.surface100} strokeWidth={2} />
          </View>
          <Text style={styles.hintText}>Gira el teléfono o desliza</Text>
        </View>
      )}

      {/* Tarjeta flotante de controles */}
      <View style={styles.controlsCard}>
        {/* Línea de tiempo */}
        <View style={styles.timelineWrapper}>
          <View style={styles.timelineBg}>
            <View style={[styles.timelineProgress, { width: '33%' }]} />
            <View style={[styles.timelineThumb, { left: '33%' }]} />
          </View>
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>01:12</Text>
            <Text style={styles.timeText}>03:40</Text>
          </View>
        </View>

        {/* Botones de control */}
        <View style={styles.buttonsRow}>
          {/* Botón Pausa / Reproducir */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => setIsPlaying(!isPlaying)}
            style={styles.playPauseBtn}
            aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
          >
            {isPlaying ? (
              <Pause size={22} color={tokens.colors.ink} strokeWidth={3} />
            ) : (
              <Play size={22} fill={tokens.colors.ink} color={tokens.colors.ink} />
            )}
          </TouchableOpacity>

          {/* Botón Modo VR */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setIsVRMode(!isVRMode);
              Alert.alert(
                'Modo VR',
                'Coloca tu teléfono en un visor Cardboard o gafas VR para una experiencia estereoscópica inmersiva.'
              );
            }}
            style={[styles.vrButton, isVRMode && styles.vrButtonActive]}
          >
            <Glasses size={18} color={tokens.colors.surface100} strokeWidth={2} />
            <Text style={styles.vrButtonText}>Modo VR</Text>
          </TouchableOpacity>

          {/* Botón Reservar */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push(`/tour/${id || 'tour-1'}/reservar`)}
            style={styles.reserveButton}
          >
            <Text style={styles.reserveButtonText}>Reservar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Indicador de inicio inferior */}
      <View style={styles.homeIndicatorWrapper}>
        <View style={styles.homeIndicator} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#10352F',
  },
  panoramaContainer: {
    ...StyleSheet.absoluteFill,
    width: '120%',
    left: '-10%',
  },
  safeHeader: {
    zIndex: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  closeButton: {
    width: 40,
    height: 40,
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
  },
  titleText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    fontWeight: '600',
    color: tokens.colors.surface100,
  },
  subtitleText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    color: tokens.colors.surface100,
    opacity: 0.8,
    marginTop: 2,
  },
  compassContainer: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  compassRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(16, 32, 28, 0.55)',
    borderWidth: 1.2,
    borderColor: 'rgba(251, 248, 243, 0.6)',
    alignItems: 'center',
  },
  compassCone: {
    width: 0,
    height: 0,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderBottomWidth: 16,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: tokens.colors.accentGold,
    marginTop: 4,
  },
  compassLabel: {
    position: 'absolute',
    bottom: -16,
    fontFamily: tokens.typography.interBold,
    fontSize: 11,
    fontWeight: '700',
    color: tokens.colors.surface100,
  },
  hintContainer: {
    position: 'absolute',
    top: '38%',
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
    marginBottom: 8,
  },
  hintText: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 13,
    color: tokens.colors.surface100,
    opacity: 0.9,
  },
  controlsCard: {
    position: 'absolute',
    bottom: 34,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(15, 26, 22, 0.82)',
    borderRadius: 24,
    padding: 20,
    zIndex: 20,
  },
  timelineWrapper: {
    marginBottom: 16,
  },
  timelineBg: {
    height: 4,
    backgroundColor: 'rgba(251, 248, 243, 0.3)',
    borderRadius: 2,
    position: 'relative',
  },
  timelineProgress: {
    height: 4,
    backgroundColor: tokens.colors.accent,
    borderRadius: 2,
  },
  timelineThumb: {
    position: 'absolute',
    top: -5,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: tokens.colors.accent,
    marginLeft: -7,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timeText: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 11.5,
    color: tokens.colors.surface100,
    opacity: 0.85,
  },
  buttonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playPauseBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: tokens.colors.accent,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vrButton: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: tokens.colors.surface100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vrButtonActive: {
    backgroundColor: 'rgba(251, 248, 243, 0.25)',
  },
  vrButtonText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14,
    color: tokens.colors.surface100,
    fontWeight: '600',
  },
  reserveButton: {
    height: 44,
    paddingHorizontal: 22,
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
  homeIndicatorWrapper: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  homeIndicator: {
    width: 134,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: tokens.colors.surface100,
  },
});
