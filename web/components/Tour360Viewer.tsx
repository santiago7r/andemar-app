'use client';

import React, { useState } from 'react';
import { Play, Pause, RectangleGoggles, ExternalLink } from 'lucide-react';
import tokens from '@/lib/tokens';
import { resolveVideo360, youtubeId } from '@/lib/video';
import Panorama360Player from './Panorama360Player';

interface Tour360ViewerProps {
  videoUrl?: string | null;
  tourTitle: string;
  /** Video largo del tour en YouTube (no listado) */
  youtubeUrl?: string | null;
}

export default function Tour360Viewer({ videoUrl, tourTitle, youtubeUrl }: Tour360ViewerProps) {
  const longVideoId = youtubeId(youtubeUrl);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVR, setIsVR] = useState(false);
  const source = resolveVideo360(videoUrl);

  return (
    <div style={{ marginTop: '40px' }}>
      <h3
        style={{
          fontFamily: tokens.typography.display,
          fontSize: '26px',
          fontWeight: 600,
          color: tokens.colors.brandDark,
          lineHeight: '32px',
          margin: '0 0 20px 0',
        }}
      >
        Míralo en 360° antes de reservar
      </h3>

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '405px',
          borderRadius: '24px',
          overflow: 'hidden',
          backgroundColor: '#0F3A34',
        }}
      >
        {source && isPlaying && source.kind === 'file' ? (
          <Panorama360Player src={source.src} title={tourTitle} />
        ) : source && isPlaying && source.kind === 'youtube' ? (
          <iframe
            src={`${source.embedUrl}&autoplay=1`}
            title={`Visor 360° - ${tourTitle}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; xr-spatial-tracking"
            allowFullScreen
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
            }}
          />
        ) : (
          <>
            {/* SVG Escenario 360 interactivo */}
            <svg
              viewBox="120 1078 720 405"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ width: '100%', height: '100%', display: 'block' }}
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <linearGradient id="Cielo-video-comp" x1="0" y1="1078" x2="0" y2="1361.5" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#0F3A34" />
                  <stop offset="0.5" stopColor="#13695F" />
                  <stop offset="0.85" stopColor="#E58B63" />
                  <stop offset="1" stopColor="#F6C48A" />
                </linearGradient>
                <linearGradient id="Mar-video-comp" x1="0" y1="1353.4" x2="0" y2="1483" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#1B8CA0" />
                  <stop offset="0.5" stopColor="#0E7C90" />
                  <stop offset="1" stopColor="#0A3F4A" />
                </linearGradient>
              </defs>
              <rect x="120" y="1078" width="720" height="405" fill="url(#Cielo-video-comp)" />
              <circle cx="520" cy="1353.4" r="90" fill="#D9A441" opacity="0.22" />
              <circle cx="520" cy="1353.4" r="56" fill="#FFD58A" />
              <rect x="120" y="1353.4" width="720" height="130.6" fill="url(#Mar-video-comp)" />
              <rect x="460" y="1365.4" width="120" height="3" rx="1.5" fill="#FFD58A" opacity="0.55" />
              <rect x="476" y="1380.4" width="84" height="3" rx="1.5" fill="#FFD58A" opacity="0.47" />
              <rect x="446" y="1395.4" width="140" height="3" rx="1.5" fill="#FFD58A" opacity="0.39" />
              <rect x="488" y="1410.4" width="60" height="3" rx="1.5" fill="#FFD58A" opacity="0.31" />
              <path
                d="M120,1235.4 C180,1225.4 230,1249.4 280,1287.4 C320,1317.4 370,1341.4 420,1353.4 L120,1353.4 Z"
                fill="#0C2E28"
              />
              <path
                d="M840,1269.4 C780,1257.4 720,1279.4 670,1307.4 C630,1329.4 590,1345.4 550,1353.4 L840,1353.4 Z"
                fill="#143F36"
              />
              <path d="M180,1241.4 q5,-64.0 0,-128" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M180,1113.4 q-17.0,-4 -34,14" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M180,1113.4 q17.0,-4 34,14" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M180,1113.4 q-12.0,-28 -24,-10" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M180,1113.4 q12.0,-28 24,-10" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M180,1113.4 q0.0,-40 0,-22" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M224,1257.4 q5,-45.0 0,-90" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M224,1167.4 q-17.0,-4 -34,14" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M224,1167.4 q17.0,-4 34,14" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M770,1273.4 q5,-50.0 0,-100" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M770,1173.4 q-17.0,-4 -34,14" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M770,1173.4 q17.0,-4 34,14" fill="none" stroke="#071C18" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>

            {/* Botón Central Play */}
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              aria-label={isPlaying ? 'Pausar visor' : 'Iniciar visor 360°'}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                backgroundColor: 'rgba(251, 248, 243, 0.92)',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'transform 0.15s ease',
              }}
            >
              {isPlaying ? (
                <Pause size={28} color={tokens.colors.brandDark} />
              ) : (
                <Play size={28} color={tokens.colors.brandDark} style={{ marginLeft: '4px' }} fill={tokens.colors.brandDark} />
              )}
            </button>

            {/* Barra de controles inferior */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '64px',
                backgroundColor: 'rgba(15, 26, 22, 0.72)',
                backdropFilter: 'blur(8px)',
                display: 'flex',
                alignItems: 'center',
                padding: '0 24px',
                gap: '16px',
              }}
            >
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: tokens.colors.surface100,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: 0,
                }}
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} fill={tokens.colors.surface100} />}
              </button>

              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '13px',
                  fontWeight: 500,
                  color: tokens.colors.surface100,
                }}
              >
                00:00
              </span>

              {/* Línea de tiempo interactiva */}
              <div
                style={{
                  flex: 1,
                  height: '4px',
                  backgroundColor: 'rgba(251, 248, 243, 0.3)',
                  borderRadius: '2px',
                  position: 'relative',
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: '0%',
                    height: '100%',
                    backgroundColor: tokens.colors.accent,
                    borderRadius: '2px',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    left: '0%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '14px',
                    height: '14px',
                    borderRadius: '50%',
                    backgroundColor: tokens.colors.accent,
                  }}
                />
              </div>

              <span
                style={{
                  fontFamily: tokens.typography.sans,
                  fontSize: '13px',
                  fontWeight: 500,
                  color: tokens.colors.surface100,
                }}
              >
                --:--
              </span>

              {/* Botón Modo VR */}
              <button
                type="button"
                onClick={() => setIsVR(!isVR)}
                style={{
                  backgroundColor: isVR ? tokens.colors.brand : 'transparent',
                  border: `1.5px solid ${tokens.colors.surface100}`,
                  borderRadius: '20px',
                  padding: '6px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: tokens.colors.surface100,
                  fontFamily: tokens.typography.sans,
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RectangleGoggles size={16} />
                <span>Modo VR</span>
              </button>
            </div>
          </>
        )}
      </div>

      <p
        style={{
          margin: '12px 0 0 0',
          fontFamily: tokens.typography.sans,
          fontSize: '14px',
          color: tokens.colors.muted,
        }}
      >
        Video 360° · Arrastra para mirar alrededor. Compatible con gafas VR.
      </p>

      {longVideoId && (
        <a
          href={`https://www.youtube.com/watch?v=${longVideoId}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '8px',
            fontFamily: tokens.typography.sans,
            fontSize: '15px',
            fontWeight: 600,
            color: tokens.colors.brand,
            textDecoration: 'none',
          }}
        >
          Ver el recorrido completo en YouTube
          <ExternalLink size={16} strokeWidth={2} />
        </a>
      )}
    </div>
  );
}
