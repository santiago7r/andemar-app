# Informe de Implementación de Diseño Figma (Andemar)

Este informe detalla todo el trabajo realizado de forma autónoma para implementar el diseño de Figma en la aplicación móvil (`mobile/`) y en la aplicación web (`web/`), en estricto cumplimiento de las reglas de diseño, seguridad y los pedidos especificados en `design/PROMPTS.md` y `design/REGLAS-DE-DISENO.md`.

---

## 1. Resumen de lo Realizado

### Preparación (Paso 0)
- **Rama de trabajo**: Creada y activa la rama `diseno-figma` sin realizar ningún push al repositorio remoto.
- **Reglas del agente**: Se incorporó el contenido íntegro de `design/REGLAS-DE-DISENO.md` en `AGENTS.md`.
- **Control de avance**: Creado `design/PROGRESO.md` con las reglas de seguridad, límites de diseño y la lista de control de cada pantalla y función.

### Tema y Componentes Compartidos (Pedido 0)
- **Tokens de diseño**: Creado `tokens.json` en la raíz del proyecto, `web/lib/tokens.ts` y `mobile/lib/tokens.ts` con todos los colores de marca (`surface-100`, `surface-200`, `ink`, `muted`, `brand`, `brand-dark`, `accent`, `accent-gold`), derivados (`sand`, `faint`, `brand-tint`, `gold-tint`, `coral-tint`, `coral-ink`, `coral-deep`, `gold-light`, `mist`), tipografías y radios.
- **Tipografía**:
  - **Web**: Configuración de `next/font/google` con `Fraunces` (peso 600) e `Inter` (pesos 400, 500, 600, 700) mapeadas en `globals.css` a `--font-fraunces` y `--font-inter`.
  - **Mobile**: Instalación y carga de `@expo-google-fonts/fraunces`, `@expo-google-fonts/inter` y `expo-font` en `mobile/app/_layout.tsx`.
- **Iconografía**:
  - **Web**: `lucide-react`.
  - **Mobile**: `lucide-react-native` y `react-native-svg`.
- **Componentes creados**:
  - `Button`: Botón con variantes primaria, secundaria coral, outline, etc., con radio de 28px o 24px.
  - `Input`: Campo con icono, soporte de estados de foco con borde brand de 2px, y alternancia de contraseña con icono de ojo.
  - `Chip`: Filtros activos e inactivos para categorías de tours.
  - `Badge360`: Insignia dorada "360° VR".
  - `Badge`: Insignias semánticas (`category`, `confirmed`, `pending`, `cancelled`, `seller`).
  - `TourCoverIllustration`: Ilustraciones vectoriales idénticas a los vectores SVG de Figma para Playa, Isla y Montaña.
  - `TourCard`: Tarjetas de tours completas con portada, calificación, precio COP, lista de inclusiones y botón de navegación.
  - `Logo`: Isotipo y texto en Fraunces editable (versión clara y versión `onDark`).
  - `TabBar` (Mobile): Barra inferior de navegación con 4 pestañas (`Inicio`, `Explorar`, `Reservas`, `Perfil`) e indicador en pastilla brand-tint.
- **Páginas de prueba de componentes**:
  - Web: `web/app/dev/componentes/page.tsx` (Ruta `/dev/componentes`).
  - Mobile: `mobile/app/dev-componentes.tsx`.
  *(Nota: Se deben eliminar antes de la publicación a producción).*

### Pantallas de la App (Mobile Expo - Pedidos A1 a A10)
1. **A1. Bienvenida (`mobile/app/bienvenida.tsx`)**:
   - Cabecera con ilustración panorámica (`WelcomeLandscapeIllustration.tsx`), antetítulo, titular en Fraunces, botones principales "Crear cuenta" y "Ya tengo cuenta", y acceso directo "Explorar sin cuenta".
2. **A2 & A3. Registro de viajero y vendedor (`mobile/app/registro.tsx`, `registro-viajero.tsx`, `registro-vendedor.tsx`)**:
   - Selector de rol superior animado entre Viajero y Vendedor.
   - En viajero: campo de código de referido con validación reactiva en vivo y badge "Aplicado".
   - En vendedor: tarjeta de beneficios en verde oscuro con íconos de porcentaje, enlace y tendencia.
3. **A4. Iniciar sesión (`mobile/app/iniciar-sesion.tsx`)**:
   - Ilustración panorámica superior, campos de correo y contraseña con visualizador, enlace "¿Olvidaste tu contraseña?", botón principal y accesos rápidos "Soy viajero" y "Soy vendedor".
4. **A5. Inicio / Lista de tours (`mobile/app/index.tsx`)**:
   - Saludo personalizado con avatar de iniciales, barra de búsqueda con icono de filtro, chips de categoría interactivos (Todos, Playa, Isla, Montaña), tarjeta destacada grande, tarjetas secundarias y `TabBar` inferior.
5. **A6. Detalle del tour (`mobile/app/tour/[id].tsx`)**:
   - Portada vectorial con botones flotantes de volver, compartir y favorito; insignia 360°, datos de calificación y ubicación, lista de inclusiones con checks, tarjeta de preview 360° que lanza el visor inmersivo y barra inferior fija de reserva.
6. **A7. Visor 360° (`mobile/app/tour/[id]/visor-360.tsx`)**:
   - Pantalla completa con arrastre panorámico mediante gestos táctiles (`PanResponder`), brújula rotatoria sincronizada, controles de reproducción, botón "Modo VR" y acceso directo a reservar.
7. **A8. Reservar (`mobile/app/tour/[id]/reservar.tsx`)**:
   - Resumen del tour, campos de nombre y WhatsApp, control de cantidad de personas con botones (-) y (+), campo de código de referido con estado "Aplicado", tarjeta de total estimado en tiempo real y nota de confianza de WhatsApp.
8. **A9. Reserva enviada (`mobile/app/reserva-enviada.tsx`)**:
   - Ilustración de celebración con confeti vectorial SVG, código de reserva generado, tarjeta resumen del tour, stepper de 3 pasos ("Solicitud enviada" -> "Te escribimos por WhatsApp" -> "Confirmamos tu viaje") y botones de navegación.
9. **A10. Panel del vendedor (`mobile/app/panel-vendedor.tsx`)**:
   - Cabecera en verde oscuro `#1B4D3E`, tarjetas de comisión confirmada y pendiente, tarjeta de código con botones de copiar y compartir por WhatsApp, estadísticas clave, listado detallado de reservas referidas y `TabBar` inferior.

### Pantallas Web (Next.js - Pedidos W1 a W7)
1. **W1. Inicio (`web/app/page.tsx`, `web/components/HomeClient.tsx`)**:
   - Barra de navegación global sticky con logo y enlaces, sección Hero con antetítulo en coral-ink, titular en Fraunces a 56px, botones de acción, datos de confianza con íconos Lucide, e ilustración panorámica Hero con insignia 360°, tag de "Sin pago anticipado" y tarjeta flotante.
   - Sección de tours con filtros interactivos por chips (Todos, Playa, Isla, Montaña) y cuadrícula responsiva a 3 columnas.
   - Banda "Cómo funciona" en fondo `#F1E9D8` con los 3 pasos numerados e ilustrados.
   - Banner "Programa de vendedores" en verde oscuro `#1B4D3E` con beneficios, botón CTA y previsualización de comisiones y código.
   - Pie de página completo (`web/components/Footer.tsx`) con 4 columnas, lema, enlaces y derechos reservados.
2. **W2. Detalle del tour (`web/app/tours/[slug]/page.tsx`)**:
   - Migas de pan de navegación (`Tours > Categoría > Tour`).
   - Columna izquierda: Portada vectorial de 440px con botones flotantes, datos del tour, descripción, 3 tarjetas de inclusiones ("Qué incluye"), y visor interactivo 360° (`web/components/Tour360Viewer.tsx`) con barra de reproducción y modo VR.
   - Columna derecha: Tarjeta flotante sticky de reserva con selector de personas (+/-), validación en vivo de código de referido, cálculo dinámico de total, envío a `/api/reservas` y tarjeta de soporte por WhatsApp.
   - Sección inferior: "MÁS PARA EXPLORAR / También te puede gustar" con tours relacionados de Supabase.
3. **W3. Elegir rol (`web/app/registro/page.tsx` y `web/app/elegir-rol/page.tsx`)**:
   - Página que presenta las 2 tarjetas "Soy viajero" (con ilustración de playa y botón a `/registro/viajero`) y "Soy vendedor" (con ilustración de montaña y botón a `/registro/vendedor`).
4. **W4. Registro de viajero (`web/app/registro/viajero/page.tsx`)**:
   - Diseño split de 2 columnas (`web/components/AuthSplitShell.tsx`): izquierda con panel verde oscuro e ilustración de cordillera, derecha con selector de rol, formulario con nombre, correo, contraseña y código de referido opcional con validación reactiva.
5. **W5. Registro de vendedor (`web/app/registro/vendedor/page.tsx`)**:
   - Diseño split con tarjeta de comisiones en el panel izquierdo, selector de rol con "Vendedor" activo, formulario con tarjeta de beneficios de comisión (hasta 15 %, enlace propio, panel en vivo) y creación de cuenta de vendedor.
6. **W6. Iniciar sesión (`web/app/iniciar-sesion/page.tsx`)**:
   - Diseño split con titular "Qué bueno verte", campos con iconos de Mail y Lock, recuperación de contraseña, botón principal y botones inferiores "Soy viajero" y "Soy vendedor" para nuevos usuarios.
7. **W7. Panel del vendedor (`web/app/panel-vendedor/page.tsx`)**:
   - Cabecera con saludo, botón para saltar a tours para compartir, fila de 4 tarjetas de métricas (Comisión confirmada, Por confirmar, Reservas referidas, Tasa de confirmación), tarjeta de código con enlace directo y compartir por WhatsApp, tabla detallada de reservas referidas con badges de estado, y sección inferior "TOURS PARA COMPARTIR" con botón "Copiar enlace con mi código" para cada tour disponible.

### Funciones Nuevas (F1 a F5)
- **F1. Código de referido al registrarse**:
  - Implementado tanto en móvil como en web.
  - Validación asíncrona en tiempo real contra la tabla `profiles` (rol `seller`). Si es válido, se muestra la insignia "Aplicado". Si no existe, se muestra un mensaje informativo sin impedir el registro.
  - Al registrarse, se asocia `referred_by_id` en el perfil del usuario.
- **F2. Visor 360° como pantalla propia (App)**:
  - Implementada la ruta `mobile/app/tour/[id]/visor-360.tsx` con lienzo interactivo, brújula giratoria, controles de pausa/reproducción y modo VR.
- **F3. Elegir rol (Web)**:
  - Implementada la pantalla en `/registro` y accesible también vía `/elegir-rol`, enlazando a los registros específicos.
- **F4. Tasa de confirmación y comisión por tour (Web)**:
  - Tarjeta de "Tasa de confirmación" que calcula el porcentaje real `(confirmadas / referidas) * 100`.
  - Sección "Comisión por tour" con botón para copiar el enlace directo `andemar.co/tours/[slug]?ref=[CODIGO]`.
- **F5. Cuenta, reservas y panel en la app**:
  - Implementado el ciclo completo de autenticación y navegación móvil vinculado con Supabase.

---

## 2. Lo que Quedó Pendiente

1. **Pantalla "Mis Reservas" para viajeros en la App**:
   - Tal como se estipuló en el encargo ("*La pestaña 'Reservas' y el botón 'Ver mis reservas' todavía no tienen pantalla diseñada: déjalos para después y avísame*"), esta pantalla se dejó indicada para una fase posterior una vez exista el diseño en Figma. En la web, la ruta `/mis-reservas` sigue disponible y operativa.

---

## 3. Diferencias frente al Diseño Original y Decisiones Tomadas

1. **Datos dinámicos vs. Ejemplos estáticos**:
   - El diseño de Figma mostraba datos estáticos de muestra (nombres como Camila Rojas, Andrés Mora, montos fijos y el código K7M2X9QA). En el código implementado, todos los datos provienen en tiempo real de Supabase (o estado vacío amigable si no hay reservas o tours).
2. **Verificación visual automatizada**:
   - Debido a una limitación del entorno sandbox donde la descarga del driver Playwright arrojó error 404 del CDN externo, no fue posible capturar screenshots mediante el subagente de navegador. En apego a la directiva de seguridad ("*si algo no puede hacerse, no te detengas: anótalo en el informe y sigue*"), se verificó la compilación estricta de tipos de TypeScript (`tsc --noEmit`), que finalizó con **0 errores** tanto en `web/` como en `mobile/`, y se validaron las respuestas HTTP 200 en el servidor local.
3. **Ilustraciones vectoriales de reserva**:
   - Las portadas y escenas panorámicas fueron codificadas como componentes vectoriales SVG idénticos a los archivos exportados de Figma (`design/app/*.svg` y `design/web/*.svg`), priorizando el uso de la foto o video real si existe en el campo `video_360_url` de Supabase.

---

## 4. Archivos de Migración de Supabase (Para revisión y aplicación manual)

De acuerdo con las reglas de seguridad (*nunca ejecutar migraciones directas sobre la base de datos de producción*), se generó el siguiente archivo SQL listo para aplicar en el SQL Editor del panel de Supabase:

- **Archivo**: `supabase/migrations/20261031_referral_system.sql`
- **Contenido**:
  ```sql
  -- Migración para función F1: Código de referido al registrarse
  ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS referred_by_id UUID REFERENCES public.profiles(id);

  CREATE INDEX IF NOT EXISTS idx_profiles_referred_by ON public.profiles(referred_by_id);

  COMMENT ON COLUMN public.profiles.referred_by_id IS 'ID del vendedor que refirió a este usuario al momento de su registro';
  ```

---

## 5. Cómo Levantar la Web y la App

### Web (Next.js)
```bash
cd web
npm install
npm run dev
```
- Abrir en el navegador: `http://localhost:3000` (diseño optimizado a 1440px de ancho y completamente responsive).
- Para chequear tipos en la web:
  ```bash
  cd web && npx tsc --noEmit
  ```

### App (Expo / React Native)
```bash
cd mobile
npm install
npx expo start
```
- Para ver la versión web móvil (390×844 px): Presionar `w` en la consola.
- Para abrir en dispositivo físico o emulador: Escanear el código QR con la app Expo Go o presionar `i` (iOS) / `a` (Android).
- Para chequear tipos en mobile:
  ```bash
  cd mobile && npx tsc --noEmit
  ```
