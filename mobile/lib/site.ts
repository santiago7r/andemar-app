// Dirección de la web de Andemar. La app la usa para su API (registro y reservas),
// que valida y guarda los datos en el servidor en lugar de escribir directo en la base.
export const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL?.replace(/\/$/, '') || '';
