# Informe de Implementación de Diseño Figma

Este documento registra de forma detallada todo el trabajo realizado en la implementación del diseño de Figma tanto en la web (`web/`) como en la aplicación móvil (`mobile/`).

---

## 1. Decisiones Técnicas y de Diseño
- **Estilos Web**: Se conservan estilos CSS consistentes con CSS Variables y utilidades nativas/CSS modular según el estándar del proyecto, integrando tokens de diseño exactos.
- **Fuentes**:
  - Web: Configurado `next/font/google` con `Fraunces` (subsets latin, peso 600) e `Inter` (subsets latin, pesos 400, 500, 600, 700).
  - Mobile: `@expo-google-fonts/fraunces` y `@expo-google-fonts/inter`.
- **Iconografía**:
  - Web: `lucide-react` con trazo `strokeWidth={2}`.
  - Mobile: `lucide-react-native` y `react-native-svg` con trazo `strokeWidth={2}`.

---

## 2. Componentes Compartidos (Pedido 0)
- Ruta de prueba de componentes en Web: `/dev/componentes`
- Ruta de prueba de componentes en Mobile: `(dev)/componentes` o `/dev-componentes`

---

## 3. Planes para Nuevas Funcionalidades (F1 - F5)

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
