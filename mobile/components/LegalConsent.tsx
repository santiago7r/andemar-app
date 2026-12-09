import { Linking, Text, type StyleProp, type TextStyle } from 'react-native';
import { tokens } from '../lib/tokens';
import { SITE_URL } from '../lib/site';

// Texto de aceptación con enlaces a los documentos legales de la web (/terminos, /privacidad, /cancelaciones).
// Enviar el formulario con este texto visible es la autorización de datos (Ley 1581).
type Kind = 'traveler' | 'seller' | 'booking';

function DocLink({ path, children }: { path: string; children: string }) {
  return (
    <Text
      role="link"
      style={{ color: tokens.colors.brand, fontFamily: tokens.typography.interSemiBold, fontWeight: '600' }}
      onPress={() => SITE_URL && Linking.openURL(`${SITE_URL}${path}`).catch(() => {})}
    >
      {children}
    </Text>
  );
}

export default function LegalConsent({ kind, style }: { kind: Kind; style?: StyleProp<TextStyle> }) {
  if (kind === 'booking') {
    return (
      <Text style={style}>
        Al enviar aceptas los <DocLink path="/terminos">Términos</DocLink>, la{' '}
        <DocLink path="/cancelaciones">Política de cancelación</DocLink> y autorizas el tratamiento de tus datos según la{' '}
        <DocLink path="/privacidad">Política de datos</DocLink>.
      </Text>
    );
  }
  return (
    <Text style={style}>
      {kind === 'seller' ? 'Recibes un código único de 8 caracteres al registrarte. ' : ''}
      Al crear tu cuenta aceptas los <DocLink path="/terminos">Términos</DocLink> y autorizas el tratamiento de tus datos según la{' '}
      <DocLink path="/privacidad">Política de datos</DocLink>.
    </Text>
  );
}
