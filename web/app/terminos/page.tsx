import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { Section } from '@/components/LegalPage';
import { legalValue, missingLegalFields, whatsappLabel } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Términos y condiciones',
  description: 'Condiciones para reservar tours con Andemar, pagar en línea, usar tu cuenta y vender tours con código de vendedor.',
  alternates: { canonical: '/terminos' },
  robots: missingLegalFields().length ? { index: false } : undefined,
};

export default function TerminosPage() {
  return (
    <LegalPage
      current="/terminos"
      title="Términos y condiciones"
      intro="Estas son las reglas para usar la web y la app de Andemar, reservar nuestros tours y participar como vendedor. Al crear una cuenta o hacer una reserva las aceptas."
    >
      <Section title="1. Quiénes somos">
        <p>
          Andemar es una marca de {legalValue('responsable')}, identificado con {legalValue('documento')}, con domicilio en {legalValue('direccion')} e inscrito en el
          Registro Nacional de Turismo con el número {legalValue('rnt')}. Andemar organiza y opera los tours que ofrece en la web y en la app.
        </p>
        <p>Atención al cliente: {legalValue('correo')} y WhatsApp {whatsappLabel()}.</p>
      </Section>

      <Section title="2. Cuentas">
        <ul>
          <li>Para crear una cuenta debes ser mayor de 18 años y dar datos verdaderos.</li>
          <li>Tu cuenta es personal: cuida tu contraseña y avísanos si alguien más la usa.</li>
          <li>Hay dos tipos de cuenta: <strong>viajero</strong>, para reservar y ver tus reservas, y <strong>vendedor</strong>, para recomendar tours con tu código y ganar comisión.</li>
          <li>Podemos suspender cuentas que den datos falsos, intenten fraudes o incumplan estos términos.</li>
        </ul>
      </Section>

      <Section title="3. Tours y precios">
        <ul>
          <li>Los precios están en pesos colombianos, son <strong>por persona</strong> e incluyen solo lo que aparece en “Incluye” en la página de cada tour.</li>
          <li>Los videos 360°, fotos e ilustraciones muestran cómo es el lugar, pero el clima, la marea o la temporada pueden cambiar lo que veas el día del tour.</li>
          <li>Algunos tours pasan por parques naturales u otras zonas con reglas propias (horarios, cierres temporales, cupos). Si una autoridad cierra la zona, aplicamos la <Link href="/cancelaciones">Política de cancelación</Link>.</li>
        </ul>
      </Section>

      <Section title="4. Cómo funciona una reserva">
        <ol>
          <li>Eliges el tour, el número de personas y nos dejas tu nombre y WhatsApp.</li>
          <li>Si el pago en línea está disponible, pagas con Wompi y la reserva queda <strong>confirmada</strong> cuando Wompi aprueba el pago.</li>
          <li>Si no pagas en línea, la reserva queda como <strong>solicitud pendiente</strong>: te escribimos por WhatsApp para acordar la fecha y el pago, y queda confirmada cuando recibimos el pago.</li>
          <li>La fecha, la hora y el punto de encuentro te los confirmamos por WhatsApp.</li>
        </ol>
        <p>Si no podemos prestar el tour en la fecha que pediste, te ofrecemos otra fecha o te devolvemos el 100 % de lo pagado.</p>
      </Section>

      <Section title="5. Pagos">
        <ul>
          <li>Los pagos en línea los procesa <strong>Wompi</strong>. Andemar no recibe ni guarda los datos de tu tarjeta o cuenta.</li>
          <li>Si pagaste en línea y fuiste víctima de fraude, la operación no fue solicitada o el servicio no se prestó, puedes pedir la <strong>reversión del pago</strong> según el artículo 51 de la Ley 1480 de 2011.</li>
        </ul>
      </Section>

      <Section title="6. Cancelaciones y cambios">
        <p>Las devoluciones dependen de cuándo avises. Todo está en la <Link href="/cancelaciones">Política de cancelación</Link>.</p>
      </Section>

      <Section title="7. Durante el tour">
        <ul>
          <li>Llega a tiempo al punto de encuentro con tu documento de identidad y lo que te indiquemos para cada tour.</li>
          <li>Cuéntanos antes del viaje cualquier condición de salud o movilidad que debamos tener en cuenta.</li>
          <li>Sigue las indicaciones del guía y las reglas de cada lugar. Podemos retirar del tour a quien ponga en riesgo su seguridad o la de los demás, sin devolución.</li>
          <li>Respondemos por la prestación del tour según la ley. No respondemos por objetos personales que no estén a cargo nuestro.</li>
        </ul>
      </Section>

      <Section title="8. Programa de vendedores">
        <ul>
          <li>Cada vendedor recibe un código único. Las reservas hechas con su enlace o código le generan una comisión del porcentaje que se muestra en su panel para cada tour.</li>
          <li>La comisión se gana solo cuando la reserva queda confirmada y pagada. No genera comisión una reserva hecha por el mismo vendedor, ni una reserva cancelada con devolución total.</li>
          <li>Andemar le informa al vendedor cómo y cuándo se le paga la comisión.</li>
          <li>El vendedor no es empleado ni representante de Andemar: actúa por su cuenta y no puede prometer precios, descuentos ni condiciones distintas a las publicadas.</li>
          <li>No se permite el envío masivo de mensajes no solicitados, la publicidad engañosa ni las reservas falsas. Si los detectamos, podemos anular las comisiones afectadas y cerrar la cuenta.</li>
          <li>Los datos de los viajeros que ve el vendedor solo pueden usarse para hacer seguimiento a esas reservas, según la <Link href="/privacidad">Política de tratamiento de datos</Link>.</li>
        </ul>
      </Section>

      <Section title="9. Datos personales">
        <p>Tratamos tus datos según la <Link href="/privacidad">Política de tratamiento de datos personales</Link>.</p>
      </Section>

      <Section title="10. Protección de niños, niñas y adolescentes">
        <div className="legal-callout">
          <p>
            Andemar rechaza la explotación y el abuso sexual de niños, niñas y adolescentes. Estos delitos se castigan con cárcel en Colombia, según la Ley 679 de 2001
            y la Ley 1336 de 2009. Si conoces un caso, denúncialo a la Línea 141 del ICBF o a la Policía Nacional (123).
          </p>
        </div>
      </Section>

      <Section title="11. Propiedad intelectual">
        <p>La marca Andemar, los textos, ilustraciones, videos y el diseño de la web y la app son nuestros o tenemos permiso para usarlos. No puedes copiarlos ni usarlos con fines comerciales sin autorización.</p>
      </Section>

      <Section title="12. Quejas y ley aplicable">
        <p>
          Si algo no salió bien, escríbenos a {legalValue('correo')} o por WhatsApp al {whatsappLabel()}: respondemos tus peticiones, quejas y reclamos en máximo 15 días hábiles.
          Estos términos se rigen por las leyes de Colombia, incluido el Estatuto del Consumidor (Ley 1480 de 2011). También puedes acudir a la Superintendencia de Industria y Comercio.
        </p>
        <p>Si cambiamos estos términos, los publicaremos aquí con su nueva fecha. Los cambios no afectan las reservas ya confirmadas.</p>
      </Section>
    </LegalPage>
  );
}
