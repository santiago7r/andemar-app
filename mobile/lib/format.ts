// Precios en pesos colombianos con punto de miles y sin espacio: $450.000
const thousands = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });

export function formatCOP(value: number): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}$${thousands.format(Math.abs(Math.round(value)))}`;
}
