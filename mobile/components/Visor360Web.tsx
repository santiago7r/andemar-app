import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, AppState, Platform, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { DeviceMotion, type DeviceMotionMeasurement } from 'expo-sensors';

// Lecturas del movimiento del celular por segundo que se mandan al visor
const MOTION_INTERVAL_MS = 33;

/**
 * Convierte una lectura de DeviceMotion en lo que necesita el visor:
 * - giro: velocidad de giro alrededor de la vertical (grados/s), para mirar a izquierda y derecha;
 * - inclinación: ángulo de la parte de atrás del celular sobre el horizonte, para mirar arriba y abajo.
 * Se usan la velocidad de giro y la gravedad en los ejes del celular (iguales en iOS y Android),
 * no los ángulos de "rotation", que cada plataforma calcula con otra convención.
 */
function readMotion(m: DeviceMotionMeasurement): { yawRateDeg: number; latDeg: number } | null {
  const g = m.accelerationIncludingGravity;
  const r = m.rotationRate;
  if (!r) return null;
  // Sin gravedad (algunos Android) se supone el celular vertical: giro alrededor de su eje y, sin inclinación
  if (!g) {
    const yawAxis = r.beta;
    return Number.isFinite(yawAxis) ? { yawRateDeg: yawAxis, latDeg: 0 } : null;
  }
  // expo-sensors deja la gravedad apuntando hacia el suelo en las dos plataformas
  const norm = Math.hypot(g.x, g.y, g.z);
  if (norm < 1) return null;
  const down = { x: g.x / norm, y: g.y / norm, z: g.z / norm };
  // Velocidad de giro en los ejes del celular (x a la derecha, y hacia arriba, z saliendo de la pantalla).
  // iOS: alpha=z, beta=y, gamma=x. Android: alpha=x, beta=y, gamma=z.
  const w =
    Platform.OS === 'ios'
      ? { x: r.gamma, y: r.beta, z: r.alpha }
      : { x: r.alpha, y: r.beta, z: r.gamma };
  // Giro alrededor de la vertical (positivo = hacia la izquierda, visto desde arriba)
  const yawRateDeg = -(w.x * down.x + w.y * down.y + w.z * down.z);
  // La parte de atrás del celular mira hacia -z: su altura sobre el horizonte es asin(down.z)
  const latDeg = (Math.asin(Math.max(-1, Math.min(1, down.z))) * 180) / Math.PI;
  return { yawRateDeg, latDeg };
}

import { parseVisorMessage, type Visor360WebProps } from './Visor360Web.shared';

export { parseVisorMessage };
export type { Visor360WebProps };

/**
 * Visor 360° de la web dentro de la app (A7). La web reproduce el video con three.js,
 * lee el giroscopio y dibuja los controles del diseño; la app solo recibe "cerrar" y "reservar".
 */
export function Visor360Web({ url, onClose, onReserve, onError }: Visor360WebProps) {
  const origin = new URL(url).origin;
  const webviewRef = useRef<{ injectJavaScript: (script: string) => void } | null>(null);
  const loaded = useRef(false);

  // Giroscopio nativo → visor. La página va por http en desarrollo y ahí el navegador no lo entrega.
  useEffect(() => {
    let subscription: { remove: () => void } | null = null;
    let lastTime = 0;
    let active = AppState.currentState === 'active';
    const appState = AppState.addEventListener('change', (state) => {
      active = state === 'active';
      lastTime = 0;
    });

    let logged = 0;
    (async () => {
      const available = await DeviceMotion.isAvailableAsync().catch(() => false);
      if (__DEV__) console.log(`[visor360] sensor de movimiento disponible: ${available}`);
      if (!available) return;
      // El permiso de "Movimiento y actividad física" no hace falta para leer el giroscopio:
      // se pide por si el sistema lo exige, pero se sigue aunque no se conceda.
      const permission = await DeviceMotion.requestPermissionsAsync().catch(() => null);
      if (__DEV__) console.log(`[visor360] permiso de movimiento: ${permission?.status ?? 'sin respuesta'}`);
      DeviceMotion.setUpdateInterval(MOTION_INTERVAL_MS);
      subscription = DeviceMotion.addListener((measurement) => {
        if (__DEV__ && logged < 2) {
          logged += 1;
          console.log(
            `[visor360] lectura: gravedad=${JSON.stringify(measurement.accelerationIncludingGravity)} giro=${JSON.stringify(measurement.rotationRate)} pagina_cargada=${loaded.current}`
          );
        }
        const now = Date.now();
        const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0;
        lastTime = now;
        if (!active || !loaded.current || dt === 0) return;
        const motion = readMotion(measurement);
        if (!motion) return;
        // Girar el celular a la izquierda mira a la izquierda (el visor cuenta el giro hacia la derecha)
        const yawDelta = -motion.yawRateDeg * dt;
        webviewRef.current?.injectJavaScript(
          `window.__andemarMotion && window.__andemarMotion(${yawDelta.toFixed(3)}, ${motion.latDeg.toFixed(2)}); true;`
        );
      });
    })();

    return () => {
      subscription?.remove();
      appState.remove();
    };
  }, []);

  const onMessage = (event: WebViewMessageEvent) => {
    const type = parseVisorMessage(event.nativeEvent.data);
    if (type === 'close') onClose();
    if (type === 'reserve') onReserve();
  };

  return (
    <WebView
      // El tipo del ref de WebView depende de sus props; aquí solo se usa injectJavaScript
      ref={webviewRef as never}
      source={{ uri: url }}
      onLoadEnd={() => {
        loaded.current = true;
        if (__DEV__) console.log('[visor360] página del visor cargada');
      }}
      style={styles.webview}
      containerStyle={styles.webview}
      onMessage={onMessage}
      onError={onError}
      onHttpError={(e) => {
        if (e.nativeEvent.statusCode >= 400) onError();
      }}
      // La página del visor no debe navegar a otro sitio dentro de la app
      onShouldStartLoadWithRequest={(request) =>
        request.isTopFrame === false || request.url.startsWith(origin) || request.url === 'about:blank'
      }
      allowsInlineMediaPlayback
      mediaPlaybackRequiresUserAction={false}
      allowsFullscreenVideo
      contentInsetAdjustmentBehavior="never"
      bounces={false}
      overScrollMode="never"
      startInLoadingState
      renderLoading={() => (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#FBF8F3" />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  webview: {
    flex: 1,
    backgroundColor: '#10352F',
  },
  loading: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#10352F',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default Visor360Web;
