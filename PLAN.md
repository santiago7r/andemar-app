# Plan de trabajo — Andemar (web y app)

Marca cada tarea con `[x]` al terminarla. Las etapas van en orden: no empieces la Etapa 5 sin ventas reales.

## Etapa 0 — Cerrar lo que ya está hecho
- [x] Revisar visualmente las 7 pantallas web (W1–W7) contra su PNG a 1440 px y corregir diferencias
- [x] Revisar visualmente las 10 pantallas de la app (A1–A10) contra su PNG a 390×844 y corregir diferencias
- [x] Aplicar en Supabase la migración `supabase/migrations/20261031_referral_system.sql` (manual, en el SQL Editor) — según el usuario, ya aplicada
- [x] Decidir qué hacer con los cambios sin commit en `mobile/package-lock.json` y `web/next-env.d.ts`
- [x] Pasar `npx tsc --noEmit` y `npm run lint` sin errores en `web/` y `mobile/` (la app no tiene script de lint; en web, `.next/dev/types` viejo da un aviso falso que desaparece al correr `npm run dev`)
- [x] Abrir el PR de `diseno-figma` a `main` y unirlo (PR #1; luego PR #2 con admin y Explorar)

## Etapa 1 — Publicar la web y vender
- [x] Publicar la web en Vercel con las variables de entorno de producción (https://andemar-app.vercel.app, sin Wompi todavía)
- [ ] Conectar el dominio propio
- [ ] Pasar Wompi a llaves de producción y `WOMPI_API_URL` de producción (desde el 2026-12-09 funciona con llaves de prueba y `https://sandbox.wompi.co/v1`; Wompi ya aprobó el comercio; se deja en pruebas hasta cargar los tours reales)
- [ ] Configurar el webhook de Wompi: `https://<dominio>/api/wompi/webhook` (hecho en modo pruebas con `https://andemar-app.vercel.app/api/wompi/webhook`; repetirlo en modo producción y con el dominio propio)
- [ ] Hacer una compra real de punta a punta y confirmar que la reserva queda `confirmed` y la comisión aparece en el panel (con tarjeta de prueba ya funcionó el 2026-12-09: la reserva quedó confirmada sola)
- [ ] Cargar los tours reales desde `/admin`, con fotos y videos 360° reales
- [ ] Publicar los términos y condiciones, la política de tratamiento de datos (Ley 1581) y la política de cancelación — borradores hechos en /terminos, /privacidad y /cancelaciones (2026-12-09); falta completar los datos del responsable y el RNT en `web/lib/legal.ts` y que un abogado los revise
- [x] Quitar la página `/dev/componentes`
- [x] Poner título y descripción a cada página para Google (más robots.txt y sitemap.xml; las páginas privadas no se indexan)
- [ ] Conectar una analítica básica
- [ ] (Opcional) Login con Google

- [ ] Permisos God/Admin/Vendedor/Viajero, 2 pasos, registro de acciones y ofertas — plan en `PLAN-PERMISOS.md`

## Etapa 2 — Completar la app
- [x] Diseñar en Figma la pantalla "Mis reservas" de la app
- [x] Programar "Mis reservas" y conectarla a la pestaña "Reservas" y al botón "Ver mis reservas"
- [x] Decidir cómo se paga desde la app (checkout de Wompi de la web o solicitud por WhatsApp) e implementarlo — ya hace ambas: abre el checkout de Wompi si está configurado; si no, queda como solicitud y se coordina por WhatsApp
- [ ] Configurar `EXPO_PUBLIC_SITE_URL` con el dominio real
- [x] Quitar la pantalla `mobile/app/dev-componentes.tsx`
- [ ] Probar el flujo completo en un Android real con Expo Go
- [ ] Probar el flujo completo en un iPhone real con Expo Go

## Etapa 3 — Validar el negocio
- [ ] Conseguir los primeros 5–10 vendedores
- [ ] Definir cómo y cada cuánto se les paga la comisión a los vendedores
- [ ] Medir durante un mes: reservas, tasa de confirmación y comisiones generadas

## Etapa 4 — Publicar la app en las tiendas
- [ ] Crear la cuenta de desarrollador de Google Play (US$25, un solo pago)
- [ ] Crear la cuenta de desarrollador de Apple (US$99 al año)
- [ ] Generar las versiones con `eas build` (Android e iOS)
- [ ] Preparar capturas, la ficha de cada tienda y la política de privacidad
- [ ] Enviar a revisión en Google Play
- [ ] Enviar a revisión en App Store

## Etapa 5 — Pulir (solo con ventas reales)
- [ ] Notificaciones push: reserva nueva y comisión confirmada o pagada
- [ ] Visor 360° con contenido real y modo VR
- [x] Enlace opcional a un video largo en YouTube (no listado) por tour — migración `supabase/migrations/20261210_tours_youtube_url.sql` aplicada; probado en Parque Tayrona el 2026-12-11
- [ ] Mejoras pedidas por vendedores y viajeros
