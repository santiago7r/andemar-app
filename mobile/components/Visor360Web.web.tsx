import React, { useEffect } from 'react';
import { parseVisorMessage, type Visor360WebProps } from './Visor360Web.shared';

/**
 * Versión web de la app (npx expo start --web): react-native-webview no funciona en el navegador,
 * así que la página del visor se carga en un iframe y avisa con postMessage.
 */
export function Visor360Web({ url, onClose, onReserve, onGlassesChange }: Visor360WebProps) {
  const origin = new URL(url).origin;

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== origin) return;
      const type = parseVisorMessage(event.data);
      if (type === 'close') onClose();
      if (type === 'reserve') onReserve();
      if (type === 'glasses-on') onGlassesChange?.(true);
      if (type === 'glasses-off') onGlassesChange?.(false);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [origin, onClose, onReserve, onGlassesChange]);

  return React.createElement('iframe', {
    src: url,
    title: 'Visor 360°',
    allow: 'autoplay; fullscreen; gyroscope; accelerometer; xr-spatial-tracking',
    style: { border: 0, width: '100%', height: '100%', backgroundColor: '#10352F', display: 'block' },
  });
}

export default Visor360Web;
