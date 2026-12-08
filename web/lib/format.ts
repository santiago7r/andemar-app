/**
 * Precio en pesos con punto de miles y sin espacio: $450.000, $5.000.
 * Se arma a mano porque Intl con 'es-CO' deja un espacio tras el $ y no agrupa
 * los números de 4 cifras (5000), y así el texto es igual en servidor y navegador.
 */
export function formatCOP(value: number): string {
  const sign = value < 0 ? '-' : '';
  const digits = String(Math.abs(Math.round(value)));
  return `${sign}$${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

const CATEGORY_LABELS: Record<string, string> = {
  playa: 'Playa',
  isla: 'Isla',
  montana: 'Montaña',
};

/** Nombre visible de la categoría: 'montana' → 'Montaña' */
export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category] ?? category;
}
