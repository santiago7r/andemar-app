/** @type {import('next').NextConfig} */
const nextConfig = {
  // Solo en desarrollo: deja abrir la web desde otro equipo de la red local (por ejemplo el
  // celular con Expo Go, que carga el visor 360° en http://192.168.x.x:3000). Sin esto Next
  // bloquea sus recursos de desarrollo y la página no arranca (se queda en "Cargando…").
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*'],
};

export default nextConfig;
