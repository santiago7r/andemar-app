import { Tag } from 'lucide-react';
import tokens from '@/lib/tokens';
import { formatCOP } from '@/lib/format';
import { discountBadge, type TourOffer } from '@/lib/pricing';

// Etiqueta de oferta sobre la portada de un tour: "−15 %" o "−$50.000"
export default function OfferBadge({ offer, style }: { offer: TourOffer; style?: React.CSSProperties }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        backgroundColor: tokens.colors.accent,
        color: tokens.colors.ink,
        fontFamily: tokens.typography.sans,
        fontSize: '12px',
        lineHeight: '16px',
        fontWeight: 700,
        padding: '6px 12px',
        borderRadius: '16px',
        ...style,
      }}
    >
      <Tag size={14} strokeWidth={2} />
      Oferta {discountBadge(offer.discount_type, offer.discount_value, formatCOP)}
    </span>
  );
}

/** "hasta el 31 de dic." */
export function offerUntil(offer: TourOffer): string {
  return `hasta el ${new Date(`${offer.ends_on}T12:00:00`).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}`;
}
