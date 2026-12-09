import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { Section } from '@/components/LegalPage';
import { legalValue, missingLegalFields, whatsappLabel } from '@/lib/legal';

export const metadata: Metadata = {
  title: 'Política de tratamiento de datos personales',
  description: 'Cómo Andemar recoge, usa y protege tus datos personales según la Ley 1581 de 2012, y cómo ejercer tus derechos.',
  alternates: { canonical: '/privacidad' },
  robots: missingLegalFields().length ? { index: false } : undefined,
};

export default function PrivacidadPage() {
  return (
    <LegalPage
      current="/privacidad"
      title="Política de tratamiento de datos personales"
      intro="Esta política explica qué datos tuyos guardamos, para qué los usamos y cómo puedes conocerlos, corregirlos o pedir que los borremos. Cumple la Ley 1581 de 2012 y el Decreto 1377 de 2013 (compilado en el Decreto 1074 de 2015)."
    >
      <Section title="1. Responsable del tratamiento">
        <ul>
          <li><strong>Responsable:</strong> {legalValue('responsable')}, que opera la marca Andemar.</li>
          <li><strong>Identificación:</strong> {legalValue('documento')}.</li>
          <li><strong>Dirección:</strong> {legalValue('direccion')}.</li>
          <li><strong>Correo:</strong> {legalValue('correo')}.</li>
          <li><strong>WhatsApp:</strong> {whatsappLabel()}.</li>
        </ul>
      </Section>

      <Section title="2. Qué datos recogemos">
        <table>
          <thead>
            <tr><th>Cuándo</th><th>Datos</th></tr>
          </thead>
          <tbody>
            <tr><td>Al crear una cuenta</td><td>Nombre completo, correo electrónico, contraseña (se guarda cifrada; nadie en Andemar puede verla) y tipo de cuenta (viajero o vendedor).</td></tr>
            <tr><td>Al reservar</td><td>Nombre, número de WhatsApp, tour elegido, número de personas, valor y, si llegaste por el enlace de un vendedor, su código.</td></tr>
            <tr><td>Al pagar en línea</td><td>El pago lo procesa Wompi. Andemar <strong>no recibe ni guarda</strong> los datos de tu tarjeta o cuenta: solo el estado del pago (aprobado, rechazado o pendiente) y su número de transacción.</td></tr>
            <tr><td>Si eres vendedor</td><td>Tu código de vendedor y las reservas y comisiones asociadas a él.</td></tr>
          </tbody>
        </table>
        <p>No pedimos datos sensibles (salud, origen étnico, creencias, datos biométricos, entre otros). Si para un tour necesitas contarnos algo de tu salud, es voluntario y solo lo usaremos para atenderte en ese tour.</p>
        <p>Los tours se reservan a nombre de un adulto. No pedimos datos de niños, niñas o adolescentes; si viajan con nosotros, el adulto que reserva responde por ellos.</p>
      </Section>

      <Section title="3. Para qué usamos tus datos">
        <ul>
          <li>Crear y mantener tu cuenta, y permitirte iniciar sesión.</li>
          <li>Recibir, confirmar y gestionar tus reservas, y escribirte por WhatsApp para coordinar fecha, punto de encuentro y pago.</li>
          <li>Procesar pagos y devoluciones a través de Wompi.</li>
          <li>Calcular y pagar las comisiones de los vendedores por las reservas hechas con su código.</li>
          <li>Atender tus preguntas, quejas y reclamos.</li>
          <li>Cumplir obligaciones legales, contables y tributarias, y prevenir fraudes.</li>
        </ul>
        <p>No vendemos tus datos. Solo te enviaremos publicidad si lo autorizas por separado, y podrás dejar de recibirla cuando quieras.</p>
      </Section>

      <Section title="4. Autorización">
        <p>
          Al crear tu cuenta o enviar una reserva nos autorizas a tratar tus datos para las finalidades de esta política. Guardamos registro de esa autorización.
          Puedes revocarla en cualquier momento (ver punto 6), salvo cuando debamos conservar los datos por una obligación legal o contractual, por ejemplo mientras tengas una reserva en curso.
        </p>
      </Section>

      <Section title="5. Tus derechos">
        <p>Como titular de los datos tienes derecho a:</p>
        <ul>
          <li>Conocer, actualizar y rectificar tus datos.</li>
          <li>Pedir prueba de la autorización que nos diste.</li>
          <li>Saber, si lo pides, qué uso le hemos dado a tus datos.</li>
          <li>Revocar la autorización y pedir que borremos tus datos cuando no exista un deber legal o contractual de conservarlos.</li>
          <li>Acceder gratis a tus datos.</li>
          <li>Presentar quejas ante la Superintendencia de Industria y Comercio (SIC), después de haber hecho tu consulta o reclamo ante nosotros.</li>
        </ul>
        <p>Tu nombre lo puedes corregir tú mismo en <strong>Perfil</strong> dentro de la app.</p>
      </Section>

      <Section title="6. Cómo hacer una consulta o un reclamo">
        <p>Escríbenos a <strong>{legalValue('correo')}</strong> o por WhatsApp al <strong>{whatsappLabel()}</strong> con tu nombre, el correo o teléfono con el que te registraste o reservaste, y lo que necesitas.</p>
        <ul>
          <li><strong>Consultas</strong> (saber qué datos tenemos): respondemos en máximo 10 días hábiles. Si no alcanzamos, te avisamos el motivo y respondemos dentro de los 5 días hábiles siguientes.</li>
          <li><strong>Reclamos</strong> (corregir, borrar, revocar la autorización o señalar un incumplimiento): respondemos en máximo 15 días hábiles, prorrogables hasta 8 días hábiles más avisándote el motivo. Si al reclamo le falta información, te la pedimos dentro de los 5 días siguientes; si no la recibimos en 2 meses, entendemos que desististe.</li>
        </ul>
      </Section>

      <Section title="7. Con quién compartimos tus datos">
        <p>Usamos proveedores que guardan o procesan datos por encargo nuestro, solo para prestar el servicio y bajo sus propias medidas de seguridad:</p>
        <ul>
          <li><strong>Supabase</strong>: base de datos y cuentas de usuario.</li>
          <li><strong>Vercel</strong>: alojamiento de la página web.</li>
          <li><strong>Wompi</strong> (Bancolombia): procesamiento de pagos.</li>
          <li><strong>WhatsApp</strong> (Meta): comunicación contigo sobre tus reservas.</li>
        </ul>
        <p>Algunos de estos proveedores guardan la información en servidores fuera de Colombia, lo que constituye una transmisión internacional de datos. Al aceptar esta política la autorizas.</p>
        <p>Si eres viajero y reservaste con el enlace de un vendedor, ese vendedor tiene acceso a tu nombre, tu número de WhatsApp, el tour, el número de personas, el valor y el estado de la reserva, para hacerle seguimiento a su venta. Los vendedores no pueden usar esos datos para otros fines.</p>
        <p>También entregaremos datos a autoridades cuando una ley o una orden judicial lo exija.</p>
      </Section>

      <Section title="8. Seguridad y conservación">
        <p>Protegemos tus datos con conexiones cifradas, contraseñas cifradas y acceso restringido: cada usuario solo puede ver su propia información y solo los administradores de Andemar ven todas las reservas.</p>
        <p>Conservamos los datos mientras tengas una cuenta o reservas activas y, después, durante el tiempo que exijan las normas contables, tributarias y comerciales. Luego los borramos o los dejamos anónimos.</p>
      </Section>

      <Section title="9. Cambios a esta política">
        <p>
          Si cambiamos esta política te lo informaremos en esta página y, si el cambio afecta las finalidades, por correo o WhatsApp antes de aplicarlo. Consulta también los{' '}
          <Link href="/terminos">Términos y condiciones</Link> y la <Link href="/cancelaciones">Política de cancelación</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}
