import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { Section } from '@/components/LegalPage';
import { legalValue, missingLegalFields, whatsappLabel } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Política de cancelación',
  description: 'Cuánto te devolvemos si cancelas un tour de Andemar, qué pasa si lo cancelamos nosotros y cómo pedir la devolución.',
  alternates: { canonical: '/cancelaciones' },
  robots: missingLegalFields().length ? { index: false } : undefined,
};

export default function CancelacionesPage() {
  return (
    <LegalPage
      current="/cancelaciones"
      title="Política de cancelación"
      intro="Cuánto te devolvemos si cancelas, qué pasa si el tour lo cancelamos nosotros y cómo pedir la devolución."
    >
      <Section title="1. Si cancelas tú">
        <p>Contamos el tiempo desde que recibimos tu mensaje hasta la hora de inicio del tour acordada contigo.</p>
        <table>
          <thead>
            <tr><th>Cuándo avisas</th><th>Te devolvemos</th></tr>
          </thead>
          <tbody>
            <tr><td>7 días o más antes del tour</td><td><strong>100 %</strong> de lo pagado</td></tr>
            <tr><td>Entre 7 días y 48 horas antes</td><td><strong>50 %</strong> de lo pagado</td></tr>
            <tr><td>Menos de 48 horas antes, o si no llegas al punto de encuentro</td><td>No hay devolución</td></tr>
          </tbody>
        </table>
        <p>Si prefieres cambiar la fecha en vez de cancelar, escríbenos: lo revisamos según la disponibilidad.</p>
        <p>Si tu reserva todavía no está pagada (quedó como solicitud), cancelarla no tiene ningún costo.</p>
      </Section>

      <Section title="2. Si cancelamos nosotros">
        <p>
          Podemos cancelar o aplazar un tour cuando no se pueda hacer con seguridad: mal tiempo o mar picado, cierre del parque o de la vía por parte de una autoridad,
          problemas de orden público u otra causa ajena a ti. En ese caso eliges entre:
        </p>
        <ul>
          <li>una <strong>nueva fecha</strong> sin costo, o</li>
          <li>la <strong>devolución del 100 %</strong> de lo que pagaste.</li>
        </ul>
        <p>Si el tour ya empezó y hay que suspenderlo por una de estas causas, te contamos las opciones en ese momento según lo que alcanzaste a recibir.</p>
      </Section>

      <Section title="3. Cómo pedir la cancelación">
        <p>
          Escríbenos por WhatsApp al <strong>{whatsappLabel()}</strong> o al correo <strong>{legalValue('correo')}</strong> con tu nombre y la referencia de la reserva
          (empieza por <strong>AND-</strong> y la ves en la confirmación y en <strong>Mis reservas</strong>).
        </p>
      </Section>

      <Section title="4. Cómo te devolvemos el dinero">
        <ul>
          <li>Si pagaste en línea, la devolución se hace al mismo medio de pago, a través de Wompi.</li>
          <li>Si pagaste por otro medio, te la hacemos por transferencia a la cuenta que nos indiques.</li>
          <li>La hacemos a más tardar 30 días calendario después de aprobada la cancelación. El tiempo en que se refleja depende de tu banco.</li>
        </ul>
      </Section>

      <Section title="5. Comisiones de vendedores">
        <p>Si una reserva hecha con el código de un vendedor se cancela con devolución total, no genera comisión para ese vendedor.</p>
      </Section>

      <Section title="6. Tus derechos como consumidor">
        <div className="legal-callout">
          <p>
            Esta política no limita los derechos que te da la Ley 1480 de 2011 (Estatuto del Consumidor), como el derecho de retracto y la reversión del pago en compras en línea
            cuando apliquen. Consulta también los <Link href="/terminos">Términos y condiciones</Link>.
          </p>
        </div>
      </Section>
    </LegalPage>
  );
}
