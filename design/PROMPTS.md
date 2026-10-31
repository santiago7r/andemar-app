# Pedidos para Antigravity (copiar y pegar, en orden)

Cómo usarlos:
1. Abre el proyecto en Antigravity y verifica que `AGENTS.md` ya tiene el contenido de `design/REGLAS-DE-DISENO.md`.
2. Haz primero el pedido 0. Después sigue con la app (A1 a A10) y la web (W1 a W7), un pedido por conversación.
3. Después de cada pedido: levanta la app o la web, mírala junto al PNG y haz commit si quedó bien.
4. Las funciones que el diseño pide y el código aún no tiene van al final (F1 a F5). Hazlas una por una.

Los nombres de archivo son exactos: los SVG están en `design/app/` y `design/web/`; los PNG, en `design/preview/` (empiezan por `app-` o `web-`).

## 0. Tema y componentes (primero)

```
Antes de tocar pantallas, configura el sistema visual.
Lee design/REGLAS-DE-DISENO.md, design/preview/web-00-guia-de-estilo.png y design/web/00-guia-de-estilo.svg (guía de estilo).
1) Tokens: pon colores, tipografías (Fraunces e Inter), radios y espaciado en un solo lugar y úsalos en Tailwind (web) y en el tema de la app. Si ya existe tokens.json, úsalo como origen.
2) Componentes compartidos, con los mismos nombres en web y app: Button (primario, secundario y contorno), Input (normal, enfocado y con ícono), Chip, Badge360 (insignia "360° VR") y TourCard; en la app, también TabBar.
3) No cambies pantallas todavía. Muéstrame una página de prueba con todos los componentes y compárala con la guía de estilo.
```

## App (Expo)

### A1. Bienvenida

```
Implementa la pantalla "Bienvenida" de la app (Expo).
Referencia visual: design/preview/app-01-bienvenida.png
Medidas y colores exactos: design/app/01-bienvenida.svg
Busca la pantalla equivalente en la app (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la app (npx expo start, o pulsa w para verla en el navegador), saca una captura a 390×844, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir la app, dímelo y comparo con una captura que adjunte yo.
```

### A2. Registro de viajero

```
Implementa la pantalla "Registro de viajero" de la app (Expo).
Referencia visual: design/preview/app-02-registro-viajero.png
Medidas y colores exactos: design/app/02-registro-viajero.svg
Busca la pantalla equivalente en la app (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la app (npx expo start, o pulsa w para verla en el navegador), saca una captura a 390×844, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir la app, dímelo y comparo con una captura que adjunte yo.
```

### A3. Registro de vendedor

```
Implementa la pantalla "Registro de vendedor" de la app (Expo).
Referencia visual: design/preview/app-03-registro-vendedor.png
Medidas y colores exactos: design/app/03-registro-vendedor.svg
Busca la pantalla equivalente en la app (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la app (npx expo start, o pulsa w para verla en el navegador), saca una captura a 390×844, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir la app, dímelo y comparo con una captura que adjunte yo.
```

### A4. Iniciar sesión

```
Implementa la pantalla "Iniciar sesión" de la app (Expo).
Referencia visual: design/preview/app-04-iniciar-sesion.png
Medidas y colores exactos: design/app/04-iniciar-sesion.svg
Busca la pantalla equivalente en la app (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la app (npx expo start, o pulsa w para verla en el navegador), saca una captura a 390×844, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir la app, dímelo y comparo con una captura que adjunte yo.
```

### A5. Inicio (lista de tours)

```
Implementa la pantalla "Inicio (lista de tours)" de la app (Expo).
Referencia visual: design/preview/app-05-inicio.png
Medidas y colores exactos: design/app/05-inicio.svg
Busca la pantalla equivalente en la app (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la app (npx expo start, o pulsa w para verla en el navegador), saca una captura a 390×844, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir la app, dímelo y comparo con una captura que adjunte yo.
```

### A6. Detalle del tour

```
Implementa la pantalla "Detalle del tour" de la app (Expo).
Referencia visual: design/preview/app-06-detalle-tour.png
Medidas y colores exactos: design/app/06-detalle-tour.svg
Busca la pantalla equivalente en la app (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la app (npx expo start, o pulsa w para verla en el navegador), saca una captura a 390×844, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir la app, dímelo y comparo con una captura que adjunte yo.
```

### A7. Visor 360°

```
Implementa la pantalla "Visor 360°" de la app (Expo).
Referencia visual: design/preview/app-07-visor-360.png
Medidas y colores exactos: design/app/07-visor-360.svg
Busca la pantalla equivalente en la app (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la app (npx expo start, o pulsa w para verla en el navegador), saca una captura a 390×844, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir la app, dímelo y comparo con una captura que adjunte yo.
```

### A8. Reservar

```
Implementa la pantalla "Reservar" de la app (Expo).
Referencia visual: design/preview/app-08-reservar.png
Medidas y colores exactos: design/app/08-reservar.svg
Busca la pantalla equivalente en la app (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la app (npx expo start, o pulsa w para verla en el navegador), saca una captura a 390×844, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir la app, dímelo y comparo con una captura que adjunte yo.
```

### A9. Reserva enviada

```
Implementa la pantalla "Reserva enviada" de la app (Expo).
Referencia visual: design/preview/app-09-reserva-enviada.png
Medidas y colores exactos: design/app/09-reserva-enviada.svg
Busca la pantalla equivalente en la app (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la app (npx expo start, o pulsa w para verla en el navegador), saca una captura a 390×844, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir la app, dímelo y comparo con una captura que adjunte yo.
```

### A10. Panel del vendedor

```
Implementa la pantalla "Panel del vendedor" de la app (Expo).
Referencia visual: design/preview/app-10-panel-vendedor.png
Medidas y colores exactos: design/app/10-panel-vendedor.svg
Busca la pantalla equivalente en la app (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la app (npx expo start, o pulsa w para verla en el navegador), saca una captura a 390×844, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir la app, dímelo y comparo con una captura que adjunte yo.
```

## Web (Next.js)

### W1. Inicio

```
Implementa la pantalla "Inicio" de la web (Next.js).
Referencia visual: design/preview/web-01-inicio.png
Medidas y colores exactos: design/web/01-inicio.svg
Es la página principal: portada, tours, cómo funciona y programa de vendedores.
Busca la página equivalente (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
El diseño es de 1440 px de ancho: hazlo responsive (en pantallas pequeñas apila las columnas) sin cambiar los tokens.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la web (npm run dev), saca una captura a 1440 px de ancho, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir el navegador, dímelo y comparo con una captura que adjunte yo.
```

### W2. Detalle del tour

```
Implementa la pantalla "Detalle del tour" de la web (Next.js).
Referencia visual: design/preview/web-02-detalle-tour.png
Medidas y colores exactos: design/web/02-detalle-tour.svg
La reserva se hace en la tarjeta de la derecha.
Busca la página equivalente (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
El diseño es de 1440 px de ancho: hazlo responsive (en pantallas pequeñas apila las columnas) sin cambiar los tokens.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la web (npm run dev), saca una captura a 1440 px de ancho, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir el navegador, dímelo y comparo con una captura que adjunte yo.
```

### W3. Elegir rol

```
Implementa la pantalla "Elegir rol" de la web (Next.js).
Referencia visual: design/preview/web-03-elegir-rol.png
Medidas y colores exactos: design/web/03-elegir-rol.svg
El visitante escoge entre viajero y vendedor antes de registrarse.
Busca la página equivalente (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
El diseño es de 1440 px de ancho: hazlo responsive (en pantallas pequeñas apila las columnas) sin cambiar los tokens.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la web (npm run dev), saca una captura a 1440 px de ancho, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir el navegador, dímelo y comparo con una captura que adjunte yo.
```

### W4. Registro de viajero

```
Implementa la pantalla "Registro de viajero" de la web (Next.js).
Referencia visual: design/preview/web-04-registro-viajero.png
Medidas y colores exactos: design/web/04-registro-viajero.svg
Busca la página equivalente (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
El diseño es de 1440 px de ancho: hazlo responsive (en pantallas pequeñas apila las columnas) sin cambiar los tokens.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la web (npm run dev), saca una captura a 1440 px de ancho, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir el navegador, dímelo y comparo con una captura que adjunte yo.
```

### W5. Registro de vendedor

```
Implementa la pantalla "Registro de vendedor" de la web (Next.js).
Referencia visual: design/preview/web-05-registro-vendedor.png
Medidas y colores exactos: design/web/05-registro-vendedor.svg
Busca la página equivalente (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
El diseño es de 1440 px de ancho: hazlo responsive (en pantallas pequeñas apila las columnas) sin cambiar los tokens.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la web (npm run dev), saca una captura a 1440 px de ancho, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir el navegador, dímelo y comparo con una captura que adjunte yo.
```

### W6. Iniciar sesión

```
Implementa la pantalla "Iniciar sesión" de la web (Next.js).
Referencia visual: design/preview/web-06-iniciar-sesion.png
Medidas y colores exactos: design/web/06-iniciar-sesion.svg
Busca la página equivalente (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
El diseño es de 1440 px de ancho: hazlo responsive (en pantallas pequeñas apila las columnas) sin cambiar los tokens.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la web (npm run dev), saca una captura a 1440 px de ancho, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir el navegador, dímelo y comparo con una captura que adjunte yo.
```

### W7. Panel del vendedor

```
Implementa la pantalla "Panel del vendedor" de la web (Next.js).
Referencia visual: design/preview/web-07-panel-vendedor.png
Medidas y colores exactos: design/web/07-panel-vendedor.svg
Incluye métricas, código y enlace, tabla de reservas referidas y comisión por tour.
Busca la página equivalente (o créala si no existe), reutiliza los componentes y tokens existentes y sigue design/REGLAS-DE-DISENO.md.
El diseño es de 1440 px de ancho: hazlo responsive (en pantallas pequeñas apila las columnas) sin cambiar los tokens.
Si la pantalla incluye algo que el código aún no soporta (ver F1 a F5 en design/PROMPTS.md), no lo inventes: implementa el resto y dime qué quedó pendiente.
Al terminar: levanta la web (npm run dev), saca una captura a 1440 px de ancho, compárala con el PNG y corrige las diferencias de espaciado, tamaño de texto y color. Si no puedes abrir el navegador, dímelo y comparo con una captura que adjunte yo.
```

## Funciones nuevas que pide el diseño (una por una)

Antes de escribir código, el agente debe decirte qué va a cambiar en la base de datos (migraciones de Supabase) y esperar tu visto bueno.

### F1. Código de referido al registrarse (app y web)

```
El diseño de registro de viajero (design/preview/app-02-registro-viajero.png y design/preview/web-04-registro-viajero.png) tiene un campo opcional "Código de referido" (8 caracteres) y en el formulario de reserva aparece con la insignia "Aplicado".
Impleméntalo en app y web: valida el código contra los vendedores, guarda a qué vendedor queda asociada la cuenta o la reserva, y muestra un mensaje claro si el código no existe, sin bloquear el registro.
Antes de escribir código, muéstrame el plan y las migraciones de Supabase que necesitas.
```

### F2. Visor 360° como pantalla propia (app)

```
Implementa la pantalla del visor 360° de la app (design/preview/app-07-visor-360.png, design/app/07-visor-360.svg): video 360° del tour a pantalla completa, arrastre para mirar alrededor, brújula, pausa, línea de tiempo, botón "Modo VR" y botón "Reservar".
Usa el video 360° que ya guarda cada tour. Antes de escribir código, dime qué librería propones y por qué.
```

### F3. Elegir rol (web)

```
Implementa la pantalla "Elegir rol" de la web (design/preview/web-03-elegir-rol.png): dos tarjetas, "Soy viajero" y "Soy vendedor", que llevan a su registro. Conéctala con el flujo de registro actual.
```

### F4. Panel del vendedor en la web: tasa de confirmación y comisión por tour

```
En el panel del vendedor de la web (design/preview/web-07-panel-vendedor.png) agrega la tarjeta "Tasa de confirmación" (reservas confirmadas / reservas referidas) y la sección "Comisión por tour" con el botón "Copiar enlace con mi código" en cada tour.
Calcula todo con los datos reales de Supabase. Antes de escribir código, muéstrame las consultas que usarás.
```

### F5. Cuenta, reservas y panel en la app

```
Hoy el flujo de cuenta, reservas y panel del vendedor solo existe en la web. Impleméntalo en la app: iniciar sesión, registro de viajero y de vendedor, reservar, reserva enviada y panel del vendedor (A2, A3, A4, A8, A9 y A10 de design/PROMPTS.md).
La pestaña "Reservas" y el botón "Ver mis reservas" todavía no tienen pantalla diseñada: déjalos para después y avísame.
Usa la misma autenticación y las mismas tablas de Supabase que la web. Antes de escribir código, muéstrame el plan por etapas.
```
