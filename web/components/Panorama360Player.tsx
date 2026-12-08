'use client';

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Play, Pause, RectangleGoggles, Smartphone, LoaderCircle, X, RefreshCw, Glasses } from 'lucide-react';
import type * as Three from 'three';
import tokens from '@/lib/tokens';


// Valor que no cambia mientras la página está abierta (para useSyncExternalStore)
const noopSubscribe = () => () => {};
interface Panorama360PlayerProps {
  /** URL de un video 360° equirectangular (MP4/WebM). El servidor debe permitir CORS. */
  src: string;
  title: string;
  /**
   * web: barra de controles del detalle del tour (W2).
   * app: pantalla completa del visor de la app (A7): cabecera con cerrar y brújula, y tarjeta de controles.
   */
  variant?: 'web' | 'app';
  onClose?: () => void;
  onReserve?: () => void;
  /** Modo gafas (visores donde se mete el celular): la app gira la pantalla a horizontal */
  onGlassesChange?: (on: boolean) => void;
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
export default function Panorama360Player({ src, title, variant = 'web', onClose, onReserve, onGlassesChange }: Panorama360PlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Brújula (variante app): gira con la dirección real de la cámara, sin pasar por el estado de React.
  const compassRef = useRef<SVGGElement>(null);
  const [showHint, setShowHint] = useState(true);
  // Movimiento que manda la app (variante app): el celular lee su giroscopio de forma nativa y llama
  // a window.__andemarMotion(giroEnGrados, inclinacionEnGrados). Sirve aunque la página vaya por http,
  // donde el navegador no entrega el giroscopio. El dedo sigue sumando giro, como en YouTube.
  const nativeMotion = useRef({ pendingYaw: 0, targetLat: null as number | null });
  const [hasNativeMotion, setHasNativeMotion] = useState(false);
  const [nativeMotionOn, setNativeMotionOn] = useState(true);
  const nativeMotionOnRef = useRef(true);
  // Modo gafas: la imagen se dibuja dos veces, una por ojo (StereoEffect de three.js)
  const [glasses, setGlasses] = useState(false);
  const glassesRef = useRef(false);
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
  // Solo en el navegador (en el servidor es false): así no cambia el HTML de la primera carga
  const canUseGyro = useSyncExternalStore(
    noopSubscribe,
    () => 'DeviceOrientationEvent' in window && navigator.maxTouchPoints > 0,
    () => false
  );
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

      const { StereoEffect } = await import('three/examples/jsm/effects/StereoEffect.js');
      if (disposed) return;
      const stereo = new StereoEffect(renderer);
      // Separación entre ojos de una persona (en metros, la escala de la escena)
      stereo.setEyeSeparation(0.064);
      let stereoOn = false;

      const target = new THREE.Vector3();
      const euler = new THREE.Euler();
      const zAxis = new THREE.Vector3(0, 0, 1);
      const screenTransform = new THREE.Quaternion();
      // Pasa de "celular acostado" a "cámara mirando al frente" (-90° en X).
      const worldTransform = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
      const yawOffset = new THREE.Quaternion();
      const yAxis = new THREE.Vector3(0, 1, 0);
      const lookDirection = new THREE.Vector3();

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
          const motion = nativeMotion.current;
          if (motion.pendingYaw !== 0) {
            // Se reparte en varios cuadros para que el giro se vea suave (llega ~30 veces por segundo)
            const step = motion.pendingYaw * 0.5;
            view.current.lon += step;
            motion.pendingYaw -= step;
            if (Math.abs(motion.pendingYaw) < 0.001) motion.pendingYaw = 0;
          }
          if (motion.targetLat !== null) {
            view.current.lat += (motion.targetLat - view.current.lat) * 0.3;
          }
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
        if (compassRef.current) {
          camera.getWorldDirection(lookDirection);
          const heading = THREE.MathUtils.radToDeg(Math.atan2(lookDirection.z, lookDirection.x));
          compassRef.current.setAttribute('transform', `rotate(${heading.toFixed(1)} 22 22)`);
        }
        if (glassesRef.current !== stereoOn) {
          // Las gafas amplían la imagen: un campo de visión más abierto se siente más natural
          stereoOn = glassesRef.current;
          camera.fov = stereoOn ? 90 : 75;
          camera.updateProjectionMatrix();
          if (!stereoOn) {
            renderer.setScissorTest(false);
            renderer.setViewport(0, 0, mount.clientWidth || 1, mount.clientHeight || 1);
          }
        }
        if (stereoOn) stereo.render(scene, camera);
        else renderer.render(scene, camera);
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
    const onTime = () => {
      setCurrentTime(video.currentTime);
      if (Number.isFinite(video.duration)) setDuration(video.duration);
    };
    const onMeta = () => setDuration(video.duration);

    video.addEventListener('canplay', onCanPlay);
    video.addEventListener('error', onError);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTime);
    video.addEventListener('loadedmetadata', onMeta);
    // Si el video ya venía cargado (caché), esos eventos pasaron antes de escucharlos
    if (video.readyState >= 1) onMeta();
    if (video.readyState >= 3) onCanPlay();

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

  // Movimiento nativo de la app: la primera lectura activa el modo (por defecto encendido).
  useEffect(() => {
    if (variant !== 'app') return;
    const w = window as unknown as { __andemarMotion?: (yawDeg: number, latDeg: number) => void };
    w.__andemarMotion = (yawDeg, latDeg) => {
      if (!Number.isFinite(yawDeg) || !Number.isFinite(latDeg)) return;
      setHasNativeMotion(true);
      if (!nativeMotionOnRef.current) return;
      nativeMotion.current.pendingYaw += yawDeg;
      nativeMotion.current.targetLat = Math.max(-85, Math.min(85, latDeg));
    };
    return () => {
      delete w.__andemarMotion;
    };
  }, [variant]);

  const setGlassesMode = useCallback(
    (on: boolean) => {
      glassesRef.current = on;
      setGlasses(on);
      setShowHint(false);
      onGlassesChange?.(on);
      // En las gafas no hay cómo tocar la pantalla: el video sigue solo
      if (on) videoRef.current?.play().catch(() => {});
    },
    [onGlassesChange]
  );

  const toggleNativeMotion = useCallback(() => {
    const next = !nativeMotionOnRef.current;
    nativeMotionOnRef.current = next;
    setNativeMotionOn(next);
    nativeMotion.current = { pendingYaw: 0, targetLat: null };
  }, []);

  // Qué puede hacer este equipo: giroscopio (celular) y VR con WebXR.
  useEffect(() => {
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
    setShowHint(false);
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
    // Con el movimiento del celular, arriba/abajo lo decide la inclinación
    if (hasNativeMotion && nativeMotionOnRef.current) return;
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

      {variant === 'app' && glasses && <GlassesOverlay onExit={() => setGlassesMode(false)} />}

      {variant === 'app' && !glasses && (
        <AppChrome
          title={title}
          compassRef={compassRef}
          showHint={showHint && status === 'ready'}
          gyroOn={gyroOn || (hasNativeMotion && nativeMotionOn)}
          canUseGyro={canUseGyro}
          nativeMotion={hasNativeMotion}
          onToggleNativeMotion={toggleNativeMotion}
          // Sin seguimiento de la cabeza las gafas no sirven: solo con el movimiento del celular
          onGlasses={!xrSupported && hasNativeMotion ? () => setGlassesMode(true) : undefined}
          xrSupported={xrSupported}
          vrActive={vrActive}
          isPlaying={isPlaying}
          progress={progress}
          currentTime={currentTime}
          duration={duration}
          onClose={onClose}
          onReserve={onReserve}
          onTogglePlay={togglePlay}
          onToggleGyro={toggleGyro}
          onToggleVR={toggleVR}
          onSeek={onSeek}
        />
      )}

      {/* Barra de controles (diseño W2) */}
      {variant === 'web' && (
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
      )}
    </div>
  );
}

interface AppChromeProps {
  title: string;
  compassRef: React.RefObject<SVGGElement | null>;
  showHint: boolean;
  gyroOn: boolean;
  canUseGyro: boolean;
  /** La app manda el giroscopio del celular: el botón lo enciende y apaga */
  nativeMotion: boolean;
  onToggleNativeMotion: () => void;
  /** Entrar al modo gafas (solo si el celular manda su movimiento) */
  onGlasses?: () => void;
  xrSupported: boolean;
  vrActive: boolean;
  isPlaying: boolean;
  progress: number;
  currentTime: number;
  duration: number;
  onClose?: () => void;
  onReserve?: () => void;
  onTogglePlay: () => void;
  onToggleGyro: () => void;
  onToggleVR: () => void;
  onSeek: (e: React.MouseEvent<HTMLDivElement>) => void;
}

// Zonas seguras del teléfono (la página usa viewport-fit=cover). Medidas de design/app/07-visor-360.svg,
// donde la barra de estado ocupa 47 pt: por eso "arriba" se cuenta desde el borde de la zona segura.
const SAFE_TOP = 'env(safe-area-inset-top, 0px)';
const SAFE_BOTTOM_GAP = 'calc(max(env(safe-area-inset-bottom, 0px), 34px) - 2px)';

/** Cabecera, pista y controles del visor 360° de la app (A7), sobre el video. */
function AppChrome({
  title,
  compassRef,
  showHint,
  gyroOn,
  canUseGyro,
  nativeMotion,
  onToggleNativeMotion,
  onGlasses,
  xrSupported,
  vrActive,
  isPlaying,
  progress,
  currentTime,
  duration,
  onClose,
  onReserve,
  onTogglePlay,
  onToggleGyro,
  onToggleVR,
  onSeek,
}: AppChromeProps) {
  const cream = tokens.colors.surface100;
  const sans = tokens.typography.sans;
  const pill: React.CSSProperties = {
    height: '44px',
    borderRadius: '22px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    fontFamily: sans,
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    boxSizing: 'border-box',
  };
  // Con WebXR: Modo VR real. Sin WebXR pero con giroscopio (lo normal en el celular): mirar moviéndolo.
  const secondary = xrSupported
    ? { label: vrActive ? 'Salir de VR' : 'Modo VR', icon: <RectangleGoggles size={20} />, onClick: onToggleVR, pressed: vrActive }
    : nativeMotion
      ? { label: 'Giroscopio', icon: <Smartphone size={20} />, onClick: onToggleNativeMotion, pressed: gyroOn }
      : canUseGyro
      ? { label: 'Giroscopio', icon: <Smartphone size={20} />, onClick: onToggleGyro, pressed: gyroOn }
      : null;

  return (
    <>
      {/* Cabecera: cerrar, título y brújula */}
      <div
        style={{
          position: 'absolute',
          top: `calc(${SAFE_TOP} + 21px)`,
          left: '24px',
          right: '24px',
          display: 'flex',
          alignItems: 'flex-start',
          pointerEvents: 'none',
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar visor 360°"
          style={{
            pointerEvents: 'auto',
            width: '40px',
            height: '40px',
            marginTop: '2px',
            borderRadius: '50%',
            backgroundColor: '#10201C',
            border: '1px solid rgba(251, 248, 243, 0.35)',
            color: cream,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
            flexShrink: 0,
          }}
        >
          <X size={20} strokeWidth={2} />
        </button>

        <div style={{ flex: 1, minWidth: 0, textAlign: 'center', padding: '5px 8px 0', color: cream, fontFamily: sans }}>
          <div style={{ fontSize: '15px', lineHeight: '19px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {title} · 360°
          </div>
          <div style={{ fontSize: '12px', lineHeight: '16px', opacity: 0.8, marginTop: '2.5px' }}>
            {gyroOn ? 'Mueve el teléfono para mirar' : 'Arrastra para mirar alrededor'}
          </div>
        </div>

        <div style={{ width: '44px', display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
          <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r="22" fill="#10201C" opacity={0.55} />
            <g ref={compassRef}>
              <path d="M22,22 L11,5 A20,20 0 0 1 33,5 Z" fill={tokens.colors.accentGold} opacity={0.9} />
            </g>
            <circle cx="22" cy="22" r="21.4" fill="none" stroke={cream} strokeWidth="1.2" opacity={0.6} />
          </svg>
          <span style={{ marginTop: '3.5px', fontFamily: sans, fontSize: '11px', lineHeight: '13px', fontWeight: 700, color: cream }}>N</span>
          {/* Modo gafas: no está en el diseño (A7); va bajo la brújula con su mismo estilo */}
          {onGlasses && (
            <button
              type="button"
              onClick={onGlasses}
              aria-label="Modo gafas"
              title="Modo gafas"
              style={{
                pointerEvents: 'auto',
                marginTop: '12px',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: 'rgba(16, 32, 28, 0.55)',
                border: '1.2px solid rgba(251, 248, 243, 0.6)',
                color: cream,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <Glasses size={22} strokeWidth={2} />
            </button>
          )}
        </div>
      </div>

      {/* Pista hasta el primer arrastre */}
      {showHint && (
        <div
          style={{
            position: 'absolute',
            top: `calc(${SAFE_TOP} + 253px)`,
            left: 0,
            right: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
            color: cream,
          }}
        >
          <div
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: 'rgba(16, 32, 28, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <RefreshCw size={28} strokeWidth={1.8} />
          </div>
          <span style={{ marginTop: '12px', fontFamily: sans, fontSize: '13px', lineHeight: '16px', fontWeight: 500, opacity: 0.9 }}>
            {gyroOn ? 'Gira el teléfono o desliza' : 'Desliza para mirar alrededor'}
          </span>
        </div>
      )}

      {/* Tarjeta de controles: 358×168, radio 24 */}
      <div
        style={{
          position: 'absolute',
          left: '16px',
          right: '16px',
          bottom: SAFE_BOTTOM_GAP,
          height: '168px',
          boxSizing: 'border-box',
          padding: '24px 20px 0',
          borderRadius: '24px',
          backgroundColor: 'rgba(15, 26, 22, 0.78)',
          color: cream,
          fontFamily: sans,
        }}
      >
        <div
          role="slider"
          aria-label="Avance del video"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          onClick={onSeek}
          style={{ height: '16px', display: 'flex', alignItems: 'center', cursor: 'pointer' }}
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

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '9px',
            fontSize: '11.5px',
            lineHeight: '14px',
            fontWeight: 500,
            opacity: 0.85,
          }}
        >
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '21px' }}>
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pausar' : 'Reproducir'}
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: tokens.colors.accent,
              color: tokens.colors.ink,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
              flexShrink: 0,
            }}
          >
            {isPlaying ? <Pause size={24} strokeWidth={3} /> : <Play size={24} fill={tokens.colors.ink} />}
          </button>

          {secondary && (
            <button
              type="button"
              onClick={secondary.onClick}
              aria-pressed={secondary.pressed}
              style={{
                ...pill,
                width: '104px',
                border: `1.5px solid ${cream}`,
                backgroundColor: secondary.pressed ? 'rgba(251, 248, 243, 0.2)' : 'transparent',
                color: cream,
                padding: 0,
              }}
            >
              {secondary.icon}
              <span>{secondary.label}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReserve}
            style={{
              ...pill,
              width: '130px',
              marginLeft: 'auto',
              border: 'none',
              backgroundColor: tokens.colors.accent,
              color: tokens.colors.ink,
            }}
          >
            Reservar
          </button>
        </div>
      </div>
    </>
  );
}

/**
 * Encima de la vista doble del modo gafas: una línea que marca el centro (para acomodar el celular
 * en el visor), un aviso que se va solo y el botón para salir.
 */
function GlassesOverlay({ onExit }: { onExit: () => void }) {
  const [showTip, setShowTip] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setShowTip(false), 5000);
    return () => clearTimeout(timer);
  }, []);
  const cream = tokens.colors.surface100;
  return (
    <>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: '50%',
          width: '2px',
          marginLeft: '-1px',
          backgroundColor: '#10201C',
          pointerEvents: 'none',
        }}
      />
      {showTip && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            maxWidth: '320px',
            padding: '12px 16px',
            borderRadius: '16px',
            backgroundColor: 'rgba(16, 32, 28, 0.85)',
            color: cream,
            fontFamily: tokens.typography.sans,
            fontSize: '14px',
            lineHeight: '20px',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          Pon el celular en las gafas con la línea en el centro y gira la cabeza para mirar.
        </div>
      )}
      <button
        type="button"
        onClick={onExit}
        style={{
          position: 'absolute',
          bottom: '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          height: '36px',
          padding: '0 16px',
          borderRadius: '18px',
          border: '1px solid rgba(251, 248, 243, 0.35)',
          backgroundColor: 'rgba(16, 32, 28, 0.7)',
          color: cream,
          fontFamily: tokens.typography.sans,
          fontSize: '13px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          cursor: 'pointer',
        }}
      >
        <X size={16} strokeWidth={2} />
        Salir de las gafas
      </button>
    </>
  );
}
