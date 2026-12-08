'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import tokens from '@/lib/tokens';
import type { Video360Source } from '@/lib/video';
import Panorama360Player from './Panorama360Player';

interface AppVisorProps {
  tourId: string;
  tourSlug: string;
  title: string;
  source: Video360Source | null;
}

type VisorMessage =
  | { type: 'close' }
  | { type: 'reserve'; tourId: string; tourSlug: string }
  // Modo gafas: la app gira la pantalla a horizontal y la devuelve a vertical
  | { type: 'glasses'; on: boolean };

/**
 * Avisa a la app que abrió este visor. En el teléfono la página vive en un WebView
 * (window.ReactNativeWebView); en la versión web de la app, dentro de un iframe.
 */
function sendToApp(message: VisorMessage, goToTour: (slug: string) => void) {
  const payload = JSON.stringify({ source: 'andemar-visor', ...message });
  const rn = (window as unknown as { ReactNativeWebView?: { postMessage: (data: string) => void } }).ReactNativeWebView;
  if (rn) {
    rn.postMessage(payload);
  } else if (window.parent !== window) {
    window.parent.postMessage(payload, '*');
  } else if (message.type === 'reserve') {
    // Abierta directamente en un navegador: se reserva en la página web
    goToTour(message.tourSlug);
  } else if (message.type === 'close') {
    window.history.back();
  }
}

export default function AppVisor({ tourId, tourSlug, title, source }: AppVisorProps) {
  // Sin barras de desplazamiento ni rebote: el visor ocupa toda la pantalla.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const router = useRouter();
  const goToTour = (slug: string) => router.push(`/tours/${slug}`);
  const close = () => sendToApp({ type: 'close' }, goToTour);
  const reserve = () => sendToApp({ type: 'reserve', tourId, tourSlug }, goToTour);

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: '#10352F', overflow: 'hidden' }}>
      {source?.kind === 'file' ? (
        <Panorama360Player
          src={source.src}
          title={title}
          variant="app"
          onClose={close}
          onReserve={reserve}
          onGlassesChange={(on) => sendToApp({ type: 'glasses', on }, goToTour)}
        />
      ) : (
        <NoVideo title={title} youtubeUrl={source?.kind === 'youtube' ? source.embedUrl : null} onClose={close} onReserve={reserve} />
      )}
    </div>
  );
}

/** Tour sin video 360° propio: con YouTube se muestra el video (plano); si no, se dice. */
function NoVideo({
  title,
  youtubeUrl,
  onClose,
  onReserve,
}: {
  title: string;
  youtubeUrl: string | null;
  onClose: () => void;
  onReserve: () => void;
}) {
  const cream = tokens.colors.surface100;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        padding: 'calc(env(safe-area-inset-top, 0px) + 23px) 24px calc(max(env(safe-area-inset-bottom, 0px), 34px) + 18px)',
        color: cream,
        fontFamily: tokens.typography.sans,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar visor 360°"
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: '#10201C',
            border: '1px solid rgba(251, 248, 243, 0.35)',
            color: cream,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
          }}
        >
          <X size={20} />
        </button>
        <span style={{ fontSize: '15px', lineHeight: '19px', fontWeight: 600 }}>{title}</span>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {youtubeUrl ? (
          <iframe
            src={youtubeUrl}
            title={`Video de ${title}`}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            style={{ width: '100%', aspectRatio: '16 / 9', border: 0, borderRadius: '16px' }}
          />
        ) : (
          <p style={{ margin: 0, fontSize: '16px', lineHeight: '24px', textAlign: 'center', opacity: 0.9 }}>
            Este tour todavía no tiene video 360°.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onReserve}
        style={{
          height: '44px',
          borderRadius: '22px',
          border: 'none',
          backgroundColor: tokens.colors.accent,
          color: tokens.colors.ink,
          fontFamily: tokens.typography.sans,
          fontSize: '14px',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Reservar
      </button>
    </div>
  );
}
