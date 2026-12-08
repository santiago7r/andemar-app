// Tipos y mensajes compartidos por Visor360Web (teléfono) y Visor360Web.web (navegador).

export interface Visor360WebProps {
  /** Página del visor en la web: `${SITE_URL}/visor/${id}` */
  url: string;
  onClose: () => void;
  onReserve: () => void;
  /** No se pudo cargar la página: la pantalla vuelve a la ilustración */
  onError: () => void;
  /** Modo gafas encendido o apagado en la página */
  onGlassesChange?: (on: boolean) => void;
}

export type VisorMessage = 'close' | 'reserve' | 'glasses-on' | 'glasses-off';

/** Mensajes que manda la página /visor/[id] (ver web/components/AppVisor.tsx). */
export function parseVisorMessage(data: unknown): VisorMessage | null {
  if (typeof data !== 'string') return null;
  try {
    const message = JSON.parse(data) as { source?: string; type?: string; on?: boolean };
    if (message.source !== 'andemar-visor') return null;
    if (message.type === 'glasses') return message.on ? 'glasses-on' : 'glasses-off';
    return message.type === 'close' || message.type === 'reserve' ? message.type : null;
  } catch {
    return null;
  }
}
