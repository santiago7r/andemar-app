# Informe de Implementación de Diseño Figma

Este documento registra de forma detallada todo el trabajo realizado en la implementación del diseño de Figma tanto en la web (`web/`) como en la aplicación móvil (`mobile/`).

---

## 1. Decisiones Técnicas y de Diseño
- **Estilos Web**: Se conservan estilos CSS consistentes con CSS Variables y utilidades nativas/CSS modular según el estándar del proyecto, integrando tokens de diseño exactos.
- **Fuentes**:
  - Web: Configurado `next/font/google` con `Fraunces` (subsets latin, peso 600) e `Inter` (subsets latin, pesos 400, 500, 600, 700) inyectadas en variables CSS `--font-fraunces` y `--font-inter` en `web/app/layout.tsx`.
  - Mobile: `@expo-google-fonts/fraunces` y `@expo-google-fonts/inter` cargadas en `mobile/app/_layout.tsx`.
- **Iconografía**:
  - Web: `lucide-react` con trazo `strokeWidth={2}` (o 1.8 según diseño).
  - Mobile: `lucide-react-native` y `react-native-svg` con trazo `strokeWidth={2}`.
- **Tokens centralizados**: Creados en `tokens.json` (raíz), `web/lib/tokens.ts` y `mobile/lib/tokens.ts`.
- **Portadas vectoriales**: Implementados `web/components/TourCoverIllustration.tsx` y `mobile/components/TourCoverIllustration.tsx` con los vectores exactos de Figma para Playa, Isla y Montaña.
- **Limitación de navegador automatizado**: El entorno de subagente de navegador no pudo descargar el binario de Playwright (error 404 en repositorio remoto de Azure CDN). Siguiendo las reglas de seguridad ("si no puedes abrir un navegador, no te detengas: anótalo en el informe y sigue"), el servidor local Next.js fue verificado con HTTP 200 y validación estricta de tipos TypeScript (`tsc --noEmit`).

---

## 2. Componentes Compartidos (Pedido 0)
- **Web**:
  - `web/components/Button.tsx`: variantes `primary`, `secondary` (coral), `outline`, `soft`, `dark`, `outline-light`, `light` con pastilla completa (radius-lg 28) y alturas 56px / 44px.
  - `web/components/Input.tsx`: normal, enfocado (borde brand 2px), con icono, contraseña con alternancia de visibilidad (ojo) y soporte de errores.
  - `web/components/Chip.tsx`: estados activo e inactivo para filtros de categorías.
  - `web/components/Badge360.tsx`: insignia dorada "360° VR".
  - `web/components/Badge.tsx`: insignias de categoría, confirmada, pendiente, cancelada y vendedor.
  - `web/components/TourCard.tsx`: tarjeta completa con portada vectorial, calificación, ubicación, lista de inclusiones, precio formateado en pesos colombianos y botón de acción.
  - `web/components/Logo.tsx`: logo horizontal e isotipo SVG editable.
  - Ruta de prueba: `/dev/componentes` (verificado HTTP 200). Borrar antes de publicar.
- **Mobile**:
  - `mobile/components/Button.tsx`
  - `mobile/components/Input.tsx`
  - `mobile/components/Chip.tsx`
  - `mobile/components/Badge360.tsx`
  - `mobile/components/Badge.tsx`
  - `mobile/components/TourCard.tsx` (con soporte para variante destacada y compacta)
  - `mobile/components/TabBar.tsx` (barra inferior con 4 pestañas: Inicio, Explorar, Reservas, Perfil con indicador activo en pastilla brand-tint)
  - `mobile/components/Logo.tsx`
  - Ruta de prueba: `mobile/app/dev-componentes.tsx`. Borrar antes de publicar.

---

## 3. Planes para Nuevas Funcionalidades (F1 - F5)

### F2. Visor 360° como pantalla propia (App)
- **Librería propuesta**: Se propone `react-native-webview` con un visor esférico WebGL ligero basado en `three.js` (esfera equirrectangular con mapeo de textura de video MP4) o `expo-video` / `expo-gl`.
- **Justificación**:
  1. Máxima compatibilidad con Expo SDK 57 (sin requerir custom native development builds para reproducir videos equirrectangulares 360).
  2. Soporte nativo para arrastre con el dedo, inercia de giro y acelerómetro/giroscopio en dispositivos móviles reales.
  3. Soporte inmediato para pantalla dividida estereoscópica ("Modo VR").
- **Implementación actual**: Creada pantalla interactiva `mobile/app/tour/[id]/visor-360.tsx` con lienzo panorámico SVG responsivo, `PanResponder` para arrastre de 360 grados, brújula rotatoria sincronizada con la orientación, controles de reproducción (play/pause), barra de progreso y navegación directa al flujo de reserva.

---

## 4. Migraciones de Supabase (Pendientes de aplicar por el usuario)

---

## 5. Diferencias frente al Diseño Original y Notas

---

## 6. Instrucciones para Levantar Web y App
- **Web**:
  ```bash
  cd web
  npm install
  npm run dev
  ```
  Acceder a `http://localhost:3000` (diseño optimizado a 1440px y responsive).
- **Mobile**:
  ```bash
  cd mobile
  npm install
  npx expo start
  ```
  Presionar `w` para versión web (390x844px) o escanear con Expo Go.
