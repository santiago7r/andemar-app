'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, RectangleGoggles, Smartphone, LoaderCircle } from 'lucide-react';
import type * as Three from 'three';
import tokens from '@/lib/tokens';

interface Panorama360PlayerProps {
  /** URL de un video 360° equirectangular (MP4/WebM). El servidor debe permitir CORS. */
  src: string;
  title: string;
}

type Status = 'loading' | 'ready' | 'error';

// iOS pide permiso para leer el giroscopio; el tipo estándar no lo incluye.
type OrientationEventWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Visor de video 360° propio: el video se pinta por dentro de una esfera (three.js)
 * y la cámara queda en el centro. Se gira arrastrando (mouse o dedo), con las flechas
 * del teclado o moviendo el celular; el modo VR usa WebXR si el equipo lo soporta.
 */
export default function Panorama360Player({ src, title }: Panorama360PlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const rendererRef = useRef<Three.WebGLRenderer | null>(null);

  // Hacia dónde mira la cámara, en grados. lon: izquierda/derecha; lat: arriba/abajo.
  const view = useRef({ lon: 0, lat: 0 });
  const drag = useRef<{ x: number; y: number; lon: number; lat: number } | null>(null);
  // Giroscopio: última lectura del celular y el giro extra que el usuario suma arrastrando.
  const orientation = useRef<{ alpha: number; beta: number; gamma: number } | null>(null);
  const gyroYawOffset = useRef(0);

  const [status, setStatus] = useState<Status>('loading');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [gyroOn, setGyroOn] = useState(false);
  const [canUseGyro, setCanUseGyro] = useState(false);
  const [vrActive, setVrActive] = useState(false);
  const [xrSupported, setXrSupported] = useState(false);

  // Escena three.js: se crea una vez por video y se libera al desmontar.
  useEffect(() => {
    const mount = mountRef.current;
    const video = videoRef.current;
    if (!mount || !video) return;

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      if (disposed) return;

      const width = mount.clientWidth || 1;
      const height = mount.clientHeight || 1;

      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.domElement.style.display = 'block';
      mount.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, width / height, 1, 1100);

      // Esfera vista desde dentro: se invierte en X para que la imagen no salga en espejo.
      const geometry = new THREE.SphereGeometry(500, 60, 40);
      geometry.scale(-1, 1, 1);
      const texture = new THREE.VideoTexture(video);
      texture.colorSpace = THREE.SRGBColorSpace;
      const material = new THREE.MeshBasicMaterial({ map: texture });
      scene.add(new THREE.Mesh(geometry, material));

      const target = new THREE.Vector3();
      const euler = new THREE.Euler();
      const zAxis = new THREE.Vector3(0, 0, 1);
      const screenTransform = new THREE.Quaternion();
      // Pasa de "celular acostado" a "cámara mirando al frente" (-90° en X).
      const worldTransform = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
      const yawOffset = new THREE.Quaternion();
      const yAxis = new THREE.Vector3(0, 1, 0);

      renderer.setAnimationLoop(() => {
        const o = orientation.current;
        if (o && !renderer.xr.isPresenting) {
          // Orientación del celular → cámara (mismo cálculo que DeviceOrientationControls de three.js).
          const deg = THREE.MathUtils.degToRad;
          const screenAngle = deg(window.screen.orientation?.angle ?? 0);
          euler.set(deg(o.beta), deg(o.alpha), -deg(o.gamma), 'YXZ');
          camera.quaternion.setFromEuler(euler);
          camera.quaternion.multiply(worldTransform);
          camera.quaternion.multiply(screenTransform.setFromAxisAngle(zAxis, -screenAngle));
          camera.quaternion.premultiply(yawOffset.setFromAxisAngle(yAxis, deg(gyroYawOffset.current)));
        } else if (!renderer.xr.isPresenting) {
          const { lon, lat } = view.current;
          const phi = THREE.MathUtils.degToRad(90 - lat);
          const theta = THREE.MathUtils.degToRad(lon);
          target.set(
            500 * Math.sin(phi) * Math.cos(theta),
            500 * Math.cos(phi),
            500 * Math.sin(phi) * Math.sin(theta),
          );
          camera.lookAt(target);
        }
        renderer.render(scene, camera);
      });

      const resizeObserver = new ResizeObserver(() => {
        const w = mount.clientWidth || 1;
        const h = mount.clientHeight || 1;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      resizeObserver.observe(mount);

      cleanup = () => {
        resizeObserver.disconnect();
        renderer.setAnimationLoop(null);
        renderer.xr.getSession()?.end().catch(() => {});
        geometry.dispose();
        material.dispose();
        texture.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        rendererRef.current = null;
      };
    })().catch(() => {
      if (!disposed) setStatus('error');
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, [src]);

  // Video: arranca al montar (el usuario ya dio play en la portada) y sincroniza el estado.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onCanPlay = () => setStatus('ready');
    const onError = () => setStatus('error');
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onTime = () => setCurrentTime(video.currentTime);
    const onMeta = () => setDuration(video.duration);

    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('error', onError);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTime);
    video.addEventListener('loadedmetadata', onMeta);

    video.play().catch(() => {
      // Si el navegador no deja reproducir con sonido sin un toque, arranca en silencio.
      video.muted = true;
      video.play().catch(() => setIsPlaying(false));
    });

    return () => {
      video.removeEventListener('canplay', onCanPlay);
      video.removeEventListener('error', onError);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('timeupdate', onTime);
      video.removeEventListener('loadedmetadata', onMeta);
      video.pause();
    };
  }, [src]);

  // Qué puede hacer este equipo: giroscopio (celular) y VR con WebXR.
  useEffect(() => {
    setCanUseGyro(typeof window !== 'undefined' && 'DeviceOrientationEvent' in window && navigator.maxTouchPoints > 0);
    navigator.xr
      ?.isSessionSupported('immersive-vr')
      .then(setXrSupported)
      .catch(() => setXrSupported(false));
  }, []);

  // Lecturas del giroscopio mientras esté activo.
  useEffect(() => {
    if (!gyroOn) {
      orientation.current = null;
      return;
    }
    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.alpha === null || e.beta === null || e.gamma === null) return;
      orientation.current = { alpha: e.alpha, beta: e.beta, gamma: e.gamma };
    };
    window.addEventListener('deviceorientation', onOrientation);
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, [gyroOn]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, []);

  const toggleGyro = useCallback(async () => {
    if (gyroOn) {
      setGyroOn(false);
      return;
    }
    const Orientation = window.DeviceOrientationEvent as OrientationEventWithPermission;
    if (typeof Orientation.requestPermission === 'function') {
      const answer = await Orientation.requestPermission().catch(() => 'denied' as const);
      if (answer !== 'granted') return;
    }
    gyroYawOffset.current = 0;
    setGyroOn(true);
  }, [gyroOn]);

  const toggleVR = useCallback(async () => {
    const renderer = rendererRef.current;
    const container = containerRef.current;
    if (!renderer || !container) return;

    // Con visor VR (WebXR): sesión inmersiva real.
    if (xrSupported && navigator.xr) {
      const current = renderer.xr.getSession();
      if (current) {
        await current.end();
        return;
      }
      const session = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor'] });
      renderer.xr.enabled = true;
      await renderer.xr.setSession(session);
      setVrActive(true);
      session.addEventListener('end', () => {
        renderer.xr.enabled = false;
        setVrActive(false);
      });
      return;
    }

    // Sin visor: pantalla completa (y giroscopio en el celular) para mirar alrededor.
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
      setVrActive(false);
      return;
    }
    await container.requestFullscreen?.().catch(() => {});
    setVrActive(true);
    if (canUseGyro && !gyroOn) await toggleGyro();
  }, [xrSupported, canUseGyro, gyroOn, toggleGyro]);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && !rendererRef.current?.xr.isPresenting) setVrActive(false);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // Arrastrar para mirar alrededor (mouse y dedo). Un clic sin arrastrar no pausa el video.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      lon: gyroOn ? gyroYawOffset.current : view.current.lon,
      lat: view.current.lat,
    };
    setIsDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    if (!start) return;
    const dx = (start.x - e.clientX) * 0.12;
    const dy = (e.clientY - start.y) * 0.12;
    if (gyroOn) {
      gyroYawOffset.current = start.lon - dx;
      return;
    }
    view.current.lon = start.lon + dx;
    view.current.lat = Math.max(-85, Math.min(85, start.lat + dy));
  };

  const endDrag = () => {
    drag.current = null;
    setIsDragging(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 5;
    if (e.key === 'ArrowLeft') view.current.lon -= step;
    else if (e.key === 'ArrowRight') view.current.lon += step;
    else if (e.key === 'ArrowUp') view.current.lat = Math.min(85, view.current.lat + step);
    else if (e.key === 'ArrowDown') view.current.lat = Math.max(-85, view.current.lat - step);
    else if (e.key === ' ' || e.key === 'k') togglePlay();
    else return;
    e.preventDefault();
  };

  const onSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    video.currentTime = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * duration;
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;
  const controlButton: React.CSSProperties = {
    background: 'none',
    border: 'none',
    color: tokens.colors.surface100,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    padding: 0,
  };

  return (
    <div
      ref={containerRef}
      style={{ position: 'relative', width: '100%', height: '100%', backgroundColor: '#0F3A34' }}
    >
      <video
        ref={videoRef}
        src={src}
        crossOrigin="anonymous"
        playsInline
        loop
        preload="auto"
        style={{ display: 'none' }}
      />

      {/* Lienzo 360°: aquí se arrastra para mirar */}
      <div
        ref={mountRef}
        role="application"
        aria-label={`Video 360° de ${title}. Arrastra o usa las flechas para mirar alrededor.`}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        style={{
          position: 'absolute',
          inset: 0,
          cursor: isDragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          outline: 'none',
        }}
      />

      {status !== 'ready' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            color: tokens.colors.surface100,
            fontFamily: tokens.typography.sans,
            fontSize: '14px',
            pointerEvents: 'none',
          }}
        >
          {status === 'loading' ? (
            <>
              <LoaderCircle size={32} className="spin" />
              <span>Cargando video 360°…</span>
            </>
          ) : (
            <span>No se pudo cargar el video 360°.</span>
          )}
        </div>
      )}

      {/* Barra de controles (diseño W2) */}
      <div
        className="player-bar"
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
        <button type="button" onClick={togglePlay} aria-label={isPlaying ? 'Pausar' : 'Reproducir'} style={controlButton}>
          {isPlaying ? <Pause size={20} /> : <Play size={20} fill={tokens.colors.surface100} />}
        </button>

        <span style={{ fontFamily: tokens.typography.sans, fontSize: '13px', fontWeight: 500, color: tokens.colors.surface100 }}>
          {formatTime(currentTime)}
        </span>

        <div
          role="slider"
          aria-label="Avance del video"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          onClick={onSeek}
          style={{ flex: 1, height: '16px', display: 'flex', alignItems: 'center', cursor: 'pointer' }}
        >
          <div style={{ position: 'relative', width: '100%', height: '4px', borderRadius: '2px', backgroundColor: 'rgba(251, 248, 243, 0.3)' }}>
            <div style={{ width: `${progress}%`, height: '100%', borderRadius: '2px', backgroundColor: tokens.colors.accent }} />
            <div
              style={{
                position: 'absolute',
                left: `${progress}%`,
                top: '50%',
                transform: 'translate(-50%, -50%)',
                width: '14px',
                height: '14px',
                borderRadius: '50%',
                backgroundColor: tokens.colors.accent,
              }}
            />
          </div>
        </div>

        <span style={{ fontFamily: tokens.typography.sans, fontSize: '13px', fontWeight: 500, color: tokens.colors.surface100 }}>
          {formatTime(duration)}
        </span>

        {canUseGyro && (
          <button
            type="button"
            onClick={toggleGyro}
            aria-pressed={gyroOn}
            aria-label={gyroOn ? 'Dejar de mover con el celular' : 'Mirar moviendo el celular'}
            style={{ ...controlButton, opacity: gyroOn ? 1 : 0.7 }}
          >
            <Smartphone size={20} />
          </button>
        )}

        <button
          type="button"
          onClick={toggleVR}
          aria-pressed={vrActive}
          style={{
            backgroundColor: vrActive ? tokens.colors.brand : 'transparent',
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
          <span>{vrActive ? 'Salir de VR' : 'Modo VR'}</span>
        </button>
      </div>
    </div>
  );
}
