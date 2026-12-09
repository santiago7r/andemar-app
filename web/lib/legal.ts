// Datos del responsable que aparecen en Términos, Privacidad y Cancelaciones.
// Complétalos aquí antes de lanzar: mientras falte alguno, las tres páginas muestran un aviso de
// borrador y quedan fuera de Google. Estos textos son una base: conviene que un abogado los revise.

export const LEGAL = {
  /** Nombre de la persona natural o razón social de la empresa. Ej.: 'Andemar S.A.S.' */
  responsable: '',
  /** 'NIT 901.234.567-8' o 'C.C. 1.234.567.890' */
  documento: '',
  /** Número del Registro Nacional de Turismo (lo exige la Ley 300 de 1996 a quien presta servicios turísticos) */
  rnt: '',
  /** Dirección física de notificaciones. Ej.: 'Calle 10 # 2-30, Santa Marta, Magdalena' */
  direccion: '',
  /** Correo que atiende consultas, reclamos de datos y cancelaciones */
  correo: '',
  /** WhatsApp de atención, solo números con indicativo. Ej.: '573001234567' */
  whatsapp: '',
  /** Fecha desde la que rigen los documentos */
  vigenteDesde: '9 de diciembre de 2026',
};

export const LEGAL_FIELD_LABELS: Record<Exclude<keyof typeof LEGAL, 'vigenteDesde'>, string> = {
  responsable: 'nombre o razón social del responsable',
  documento: 'NIT o cédula',
  rnt: 'Registro Nacional de Turismo (RNT)',
  direccion: 'dirección de notificaciones',
  correo: 'correo de atención',
  whatsapp: 'WhatsApp de atención',
};

export function missingLegalFields() {
  return (Object.keys(LEGAL_FIELD_LABELS) as (keyof typeof LEGAL_FIELD_LABELS)[])
    .filter((k) => !LEGAL[k].trim())
    .map((k) => LEGAL_FIELD_LABELS[k]);
}

/** Valor para mostrar en los documentos: el dato real o un marcador visible */
export function legalValue(key: keyof typeof LEGAL_FIELD_LABELS) {
  return LEGAL[key].trim() || `[${LEGAL_FIELD_LABELS[key]} por definir]`;
}

export function whatsappLabel() {
  const n = LEGAL.whatsapp.replace(/\D/g, '');
  if (!n) return legalValue('whatsapp');
  // 573001234567 → +57 300 123 4567
  return n.startsWith('57') && n.length === 12 ? `+57 ${n.slice(2, 5)} ${n.slice(5, 8)} ${n.slice(8)}` : `+${n}`;
}
