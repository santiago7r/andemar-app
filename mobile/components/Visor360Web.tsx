import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { parseVisorMessage, type Visor360WebProps } from './Visor360Web.shared';

export { parseVisorMessage };
export type { Visor360WebProps };

/**
 * Visor 360° de la web dentro de la app (A7). La web reproduce el video con three.js,
 * lee el giroscopio y dibuja los controles del diseño; la app solo recibe "cerrar" y "reservar".
 */
export function Visor360Web({ url, onClose, onReserve, onError }: Visor360WebProps) {
  const origin = new URL(url).origin;

  const onMessage = (event: WebViewMessageEvent) => {
    const type = parseVisorMessage(event.nativeEvent.data);
    if (type === 'close') onClose();
    if (type === 'reserve') onReserve();
  };

  return (
    <WebView
      source={{ uri: url }}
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
