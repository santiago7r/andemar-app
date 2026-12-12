# Plan — Permisos, autenticación y ofertas

Decidido con el usuario el 2026-12-11. Marca cada tarea con `[x]` al terminarla.
Las migraciones de base de datos las aplica el usuario a mano en Supabase → SQL Editor.

## 1. Tipos de cuenta

Cada cuenta tiene **un solo** tipo. Las cuentas God y Admin son exclusivas: no reservan ni venden.

| Tipo | Cómo se obtiene |
|---|---|
| **No registrado** | Cualquier visitante |
| **Viajero** | Se registra eligiendo "Viajero" |
| **Vendedor** | Se registra eligiendo "Vendedor" (o un Admin cambia su tipo) |
| **Admin** | Un God convierte una cuenta ya registrada desde /admin |
| **God** | Solo por SQL en Supabase. Puede haber varios. Ninguna pantalla crea ni quita un God |

## 2. Qué puede hacer cada uno

| Acción | No registrado | Viajero | Vendedor | Admin | God |
|---|:-:|:-:|:-:|:-:|:-:|
| Ver tours, videos 360° y YouTube | ✅ | ✅ | ✅ | ✅ | ✅ |
| Reservar y pagar (con código de vendedor opcional) | ✅ | ✅ | ✅ | — | — |
| Ver sus reservas en "Mis reservas" | — | ✅ | ✅ | — | — |
| Ver sus referidos y comisiones | — | — | ✅ | — | — |
| Crear y editar tours | — | — | — | ✅ | ✅ |
| Cambiar la comisión de un tour | — | — | — | ✅ | ✅ |
| Crear ofertas y códigos promocionales | — | — | — | ✅ | ✅ |
| Ver, confirmar y cancelar reservas | — | — | — | ✅ | ✅ |
| Ver viajeros y vendedores, cambiar su tipo y desactivarlos | — | — | — | ✅ | ✅ |
| Tocar cuentas Admin o God | — | — | — | — | Solo Admin |
| Convertir una cuenta en Admin y quitarle el Admin | — | — | — | — | ✅ |
| Ver el registro de acciones | — | — | — | — | ✅ |
| Verificación en 2 pasos obligatoria | — | — | — | ✅ | ✅ |

Las reservas sin cuenta se gestionan con el nombre y el WhatsApp del formulario. Si traen código de vendedor, la comisión es para ese vendedor, igual que hoy.

## 3. Fases

### Fase A — Tipos de cuenta en la base de datos (la base de todo)
- [x] Migración: agregar `admin` y `god` al tipo `user_role` y pasar las cuentas con `is_admin = true` a `admin`. `is_admin` queda como columna calculada. Migración: `supabase/migrations/20261211_niveles_de_acceso.sql` (probada en una base local; la aplica el usuario).
- [x] Funciones SQL `is_staff()` (Admin o God) y `is_god()`; reescribir con ellas las reglas (RLS) de `tours`, `bookings` y `profiles`.
- [x] Registro: el formulario solo puede crear viajeros o vendedores (ya es así; se vuelve a comprobar).
- [x] Servidor: cambiar `requireAdmin` por `requireStaff(request, 'admin' | 'god')` en todas las rutas `/api/admin/*`.
- [x] Reglas de usuarios: un Admin no puede ver ni modificar cuentas Admin o God; solo God convierte en Admin o lo quita; nadie toca un God desde la web.
- [x] /admin: pestaña "Equipo" solo para God (lista de Admin y God; convertir o quitar Admin).
- [x] Convertir en Admin se bloquea si la cuenta tiene comisiones sin pagar. Al convertirla, su código de referido deja de funcionar y sus comisiones pagadas quedan en el historial. Hasta que exista la Fase B, cualquier vendedor con reservas confirmadas cuenta como pendiente.
- [x] Web y app: los menús y pantallas leen el tipo de cuenta en vez de `is_admin`; un Admin o God no ve "Mis reservas" ni el panel de vendedor.
- [x] La base impide asignar o quitar God desde la web o la app (solo desde el SQL Editor).
- [x] Guía SQL para nombrar un God: `update profiles set role = 'god' where id = '<id del usuario>';`

### Fase B — Comisión congelada en cada reserva (antes de dejar cambiar comisiones y crear ofertas)
- [x] Migración: guardar en cada reserva el `commission_pct` y la `commission_cop` del momento en que se paga, calculados sobre lo que se pagó de verdad.
- [x] Rellenar las reservas existentes con el % actual de su tour.
- [x] La vista `seller_commissions` suma lo guardado en cada reserva, no el % actual del tour.
- [x] Marcar comisiones como pagadas (`commission_paid_at` en cada reserva) desde /admin. Hoy no existe y hace falta para saber si un vendedor tiene comisiones pendientes.
- [x] Migración: `supabase/migrations/20261212_comision_por_reserva.sql` (probada en una base local; la aplica el usuario). La base calcula la comisión, nadie la escribe a mano, y una reserva con comisión pagada no se puede cancelar sin deshacer el pago.
- [x] /admin: pestaña "Comisiones" (Admin y God) con lo ganado, pagado y por pagar de cada vendedor.

### Fase C — Registro de acciones
- [x] Tabla `audit_log`: quién, qué acción, sobre qué, valor anterior y nuevo, cuándo.
- [x] Se llena sola con disparadores en la base para cambios en tours, ofertas, códigos, reservas y cuentas. No se puede borrar ni editar, ni siquiera desde /admin.
- [x] /admin: pestaña "Registro" solo para God, con filtros por persona y por fecha.
- [x] Migración: `supabase/migrations/20261212_registro_de_acciones.sql` (probada en una base local; la aplica el usuario). Anota quién hizo el cambio desde el panel, la app, Wompi o el SQL Editor.

### Fase D — Verificación en 2 pasos (Supabase MFA, código de Google Authenticator o similar)
- [x] Activar MFA (TOTP) en Supabase → Authentication.
- [x] Web: al entrar a /admin sin 2 pasos configurado, se pide configurarlo (código QR); después se pide el código en cada inicio de sesión.
- [x] Servidor y reglas de la base: las acciones de Admin y God exigen sesión con 2 pasos (`aal2`), no basta con la contraseña.
- [x] God puede quitarle el 2 pasos a un Admin que perdió el celular. Si un God lo pierde, se resuelve desde el panel de Supabase.
- [x] App: pantallas para configurar y pedir el código; la pantalla de confirmar reservas exige 2 pasos.
- [x] Migración: `supabase/migrations/20261212_dos_pasos.sql` (probada en una base local; se corre después de unir el PR y configurar el código). God le quita el código a un Admin desde Equipo; a un God, por SQL (instrucción dentro de la migración).

### Fase E — Ofertas especiales
- [x] **Descuento por tiempo:** % o valor fijo sobre un tour entre dos fechas. El tour muestra el precio tachado y el de oferta.
- [x] **Código promocional:** código, % o valor, uno o todos los tours, límite de usos y vencimiento. Campo nuevo en el formulario de reserva (web y app).
- [x] **Precio por grupo:** descuento automático desde N personas, configurable en cada tour.
- [x] **Destacar en Inicio:** sección "Ofertas" en el Inicio de la web y la app con los tours en promoción.
- [x] Los descuentos no se combinan: se aplica solo el mayor entre la oferta por tiempo, el precio por grupo y el código promocional.
- [x] El precio final lo calcula siempre el servidor (`/api/reservas`); el navegador solo lo muestra. Cada reserva guarda el desglose: precio base, descuentos aplicados y total pagado.
- [x] Un código promocional cuenta como usado solo cuando Wompi confirma el pago.
- [x] /admin: pestaña "Ofertas" con descuentos, códigos y uso de cada código.
- [x] Diseño: la sección de ofertas, el precio tachado y el campo de código no están en Figma; se diseñan primero con los tokens existentes. Hechos en código con los tokens (vista previa en /dev/ofertas); para Figma: design/figma/pendiente-ofertas-admin-y-2-pasos.js (falta correrlo con Scripter).
- [x] Migración: `supabase/migrations/20261213_ofertas.sql` (probada en una base local). Se corre ANTES de unir el PR; sin ella la web sigue cobrando el precio normal.

## 4. Antes de empezar: tus cuentas

Como God es exclusivo, tu cuenta God no podrá reservar ni vender. Para probar como viajero y como vendedor necesitarás cuentas aparte, por ejemplo con alias de correo como `tucorreo+viajero@…`.

## 5. Decisiones (2026-12-11)
- Admin puede: tours, reservas, usuarios (viajeros y vendedores), comisiones y ofertas.
- Cuentas God y Admin exclusivas: no reservan ni venden.
- Sin cuenta se puede reservar y pagar; con código de vendedor, la comisión es del vendedor.
- Varios God, nombrados solo por SQL.
- Admin nuevo: God convierte una cuenta existente; se bloquea si tiene comisiones sin pagar.
- La comisión se calcula sobre lo que se pagó.
- Descuentos: solo el mayor.
- 2 pasos obligatorio para Admin y God, en la web y en la app.
- Registro de acciones visible solo para God.
- Orden: A → B → C → D → E. Cada fase es un PR y una migración.
