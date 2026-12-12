# Progreso del rediseño Figma

## DATOS Y LÍMITES DEL DISEÑO
- Los datos que muestra el diseño son ejemplos (Camila Rojas, Andrés Mora, el código K7M2X9QA, las reservas y montos del panel, el dominio andemar.co). No los dejes fijos en el código: usa los datos reales de Supabase o un estado vacío.
- Las portadas y la imagen del visor 360° son ilustraciones de relleno: usa la foto o el video real del tour si existe; si no, usa la ilustración (cópiala del SVG: playa, isla o montaña).
- El isotipo (logo) es provisional: cópialo del SVG tal cual.
- No cambies la forma de hacer estilos que ya usa el proyecto: adáptala a los tokens.

## REGLAS DE SEGURIDAD
- Si es un repositorio git: crea la rama diseno-figma (si hay cambios sin guardar, haz antes un commit "antes del rediseño") y haz un commit por pantalla o función. Nunca hagas push.
- No apliques migraciones ni cambios a la base de datos de Supabase real (nada de db push, db reset ni ejecutar SQL contra el proyecto remoto). Si hace falta cambiar la base de datos, escribe el archivo de migración en supabase/migrations/ y no lo ejecutes.
- No toques archivos .env ni claves; no borres archivos o carpetas que no hayas creado tú; no cambies el gestor de paquetes. Instala solo lo necesario (en mobile usa npx expo install).
- Si algo no puede hacerse (por ejemplo, no puedes abrir un navegador), no te detengas: anótalo en el informe y sigue.
- Antes de empezar y al terminar cada fase ejecuta el chequeo de tipos y el lint si existen (por ejemplo npx tsc --noEmit y npm run lint en web/ y en mobile/). No dejes nada roto.

## CÓMO VERIFICAR CADA PANTALLA (obligatorio)
- Web: levanta npm run dev y míralo en el navegador a 1440 px de ancho. App: levanta npx expo start y míralo en su versión web a 390x844 o en un simulador.
- Compáralo con su PNG: colores iguales a los tokens y diferencias de espaciado menores a 2 px. Corrige y vuelve a comparar (máximo 3 vueltas por pantalla).
- No marques una pantalla como lista si no la verificaste; si no pudiste, márcala "sin verificar".

## LISTA DE CONTROL

- [x] Pedido 0: Tema y componentes compartidos (web y mobile) (sin verificar visualmente por limitación de navegador, validado con tsc y curl HTTP 200)
- [x] A1: Bienvenida (App) (verificado a 390×844 contra el PNG el 2026-12-07 con la app en modo web; diferencias ≤1 pt)
- [x] A2: Registro de viajero (App) (verificado a 390×844 contra el PNG el 2026-12-07 con la app en modo web; diferencias ≤2 pt)
- [x] A3: Registro de vendedor (App) (verificado a 390×844 contra el PNG el 2026-12-07 con la app en modo web; diferencias ≤2 pt)
- [x] A4: Iniciar sesión (App) (verificado a 390×844 contra el PNG el 2026-12-07 con la app en modo web; diferencias ≤1 pt)
- [x] A5: Inicio (lista de tours) (App) (verificado a 390×844 contra el PNG el 2026-12-08 con la app en modo web y tours reales; diferencias ≤1 pt)
- [x] A6: Detalle del tour (App) (verificado a 390×844 contra el PNG el 2026-12-08 con la app en modo web y un tour real; diferencias ≤1 pt)
- [x] A7: Visor 360° (App) (verificado a 390×844 contra el PNG el 2026-12-08: la app abre el visor web /visor/[id] en un WebView, con video, línea de tiempo, pausa, giroscopio y Reservar a ≤1 pt. Probado en la versión web de la app con el video de prueba; probado en iPhone con Expo Go el 2026-12-08: arrastre y giroscopio funcionan. Falta probar en Android. Modo VR solo donde hay WebXR)
- [x] A8: Reservar (App) (verificado a 390×844 contra el PNG el 2026-12-08, a ≤1 pt. "Aplicado" solo con un código de vendedor real (función seller_id_for_referral_code); sin tour de ejemplo: si no existe muestra "No encontramos este tour"; la reserva la crea /api/reservas)
- [x] A9: Reserva enviada (App) (verificado a 390×844 contra el PNG el 2026-12-08, a ≤1 pt. Solo datos de la reserva real; la referencia AND-XXXX sale del id de la reserva. "Ver mis reservas" solo aparece con sesión)
- [x] A10: Panel del vendedor (App) (verificado a 390×844 contra el PNG el 2026-12-08, a ≤1,6 pt, con datos de prueba en una copia temporal. Sin datos de ejemplo: sin sesión va a iniciar sesión y una cuenta de viajero ve "Acceso exclusivo para vendedores". Copiar usa expo-clipboard. pestaña "Perfil" abre /perfil)
- [x] W1: Inicio (Web) (verificado visualmente a 1440 px contra el PNG el 2026-12-07; sin desborde a 390 y 768 px)
- [x] W2: Detalle del tour (Web) (verificado visualmente a 1440 px contra el PNG el 2026-12-07; sin desborde a 390 y 768 px; portada usa la ilustración de tarjeta)
- [x] W3: Elegir rol (Web) (verificado visualmente a 1440 px contra el PNG el 2026-12-07; sin desborde a 390 y 768 px)
- [x] W4: Registro de viajero (Web) (verificado visualmente a 1440 px contra el PNG el 2026-12-07; sin desborde a 390 y 768 px)
- [x] W5: Registro de vendedor (Web) (verificado visualmente a 1440 px contra el PNG el 2026-12-07; sin desborde a 390 y 768 px)
- [x] W6: Iniciar sesión (Web) (verificado visualmente a 1440 px contra el PNG el 2026-12-07; sin desborde a 390 y 768 px)
- [x] W7: Panel del vendedor (Web) (verificado visualmente a 1440 px contra el PNG el 2026-12-07 con datos de ejemplo en /dev/panel-vendedor; sin desborde a 390, 768 y 1100 px)
- [x] F1: Código de referido al registrarse (App y Web) (validación en vivo, asociación en Supabase y migración documentada en supabase/migrations/20261031_referral_system.sql)
- [x] F2: Visor 360° como pantalla propia (App) (implementado en mobile/app/tour/[id]/visor-360.tsx y documentado en INFORME.md)
- [x] F3: Elegir rol (Web) (implementado en web/app/registro/page.tsx y web/app/elegir-rol/page.tsx)
- [x] F4: Panel del vendedor en la web: tasa de confirmación y comisión por tour (implementado en web/app/panel-vendedor/page.tsx y documentado en INFORME.md)
- [x] F5: Cuenta, reservas y panel en la app (implementado en A2, A3, A4, A8, A9, A10 y documentado en INFORME.md; Mis reservas y Perfil hechos el 2026-12-08 y probados por el usuario en iPhone con Expo Go, sin diseño propio, con piezas de A8 y A10; conviene diseñarlos en Figma)
- [x] Informe final: design/INFORME.md

## IDEAS PENDIENTES (fuera del diseño)
- [x] Visor 360°: "Modo gafas" (hecho el 2026-12-08, falta probarlo en iPhone con unas gafas) para visores donde se mete el celular (tipo Cardboard): pantalla dividida en dos, celular en horizontal. Idea del usuario (2026-12-08) para que el vendedor muestre el tour.

## Figma: pantallas nuevas y guía de estilo (2026-12-08)
- [x] Variables locales "Andemar": 18 colores (incluye gold-ink #5C3F06), radius/sm·md·lg y space/2·4·8·12, con alcance y sintaxis CSS `var(--…)`.
- [x] 23 estilos de texto (Display/* en Fraunces SemiBold, Texto/* en Inter).
- [x] Componentes en la página "Guía de estilo", sección "Componentes": 25 íconos lucide, Chip, Insignia, Botón (5 estilos × 2 tamaños), Campo, Cabecera de pantalla, Barra de estado, Miniatura de tour, Tarjeta de tour compacta, Tarjeta de reserva, Tarjeta de reserva admin (4 estados), Fila de enlace y Barra de pestañas (viajero y vendedor).
- [x] Sección "2 · Explorar y reservar": 11 · Explorar, 12 · Mis reservas y 13 · Visor 360° · modo gafas (horizontal).
- [x] Sección "4 · Perfil y administración" (14 Perfil viajero, 15 Perfil vendedor, 16 Perfil administrador, 17 Confirmar reservas) y la hoja "Guía de estilo · Andemar": el usuario corrió design/figma/pendiente-perfil-admin-y-guia.js con Scripter el 2026-12-08; revisado en el lienzo.
- [ ] Detalles: el avatar de 14–16 sale angosto (debe ser círculo fijo de 56 px) y en la guía la fila Texto/Antetítulo dice "+1.600000023841858" en vez de "+1,6".
- [x] 12 · Mis reservas revisada en el lienzo.

## Figma: ofertas, panel de administración y verificación en 2 pasos (2026-12-12)
- [ ] Correr design/figma/pendiente-ofertas-admin-y-2-pasos.js con Scripter (una sola vez). Crea debajo de lo existente:
  - 5 · App · Ofertas y verificación: 18 Inicio con ofertas, 19 Detalle con oferta, 20 Reservar con oferta y código, 21–22 Verificación en 2 pasos.
  - 6 · Web · Ofertas: W8 Inicio · sección Ofertas, W9 Detalle · reserva con oferta y código.
  - 7 · Web · Administración: W10 Ofertas, W11 Comisiones, W12 Equipo, W13 Registro, W14 Verificación en 2 pasos, W15 Panel de vendedor · comisiones pagadas.
  - Probado contra un Figma simulado (reglas de auto layout, fuentes, variables y componentes): sin errores. Si falta un componente, color o estilo, se detiene sin dibujar nada.
- [ ] Revisar en el lienzo y compararlo con /dev/ofertas y /dev/verificacion.
