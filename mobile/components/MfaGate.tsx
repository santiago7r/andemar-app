import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Linking, ActivityIndicator } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { ShieldCheck } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { supabase } from '../lib/supabase';
import Button from './Button';
import Input from './Input';

// Verificación en 2 pasos para Admin y God en la app (PLAN-PERMISOS.md, Fase D). Igual que en la web:
// - Sin código configurado: abre la app de autenticación del mismo celular (o se copia la clave) y pide el primer código.
// - Con código configurado: pide el código de 6 dígitos.

type Step =
  | { kind: 'checking' }
  | { kind: 'enroll'; factorId: string; uri: string; secret: string }
  | { kind: 'challenge'; factorId: string }
  | { kind: 'error'; text: string };

export default function MfaGate({ onVerified }: { onVerified: () => void }) {
  const [step, setStep] = useState<Step>({ kind: 'checking' });
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (cancelled) return;
      if (aal?.currentLevel === 'aal2') {
        onVerified();
        return;
      }
      const { data: factors, error } = await supabase.auth.mfa.listFactors();
      if (cancelled) return;
      if (error) {
        setStep({ kind: 'error', text: 'No se pudo revisar la verificación en 2 pasos. Intenta de nuevo.' });
        return;
      }
      const verified = factors.totp.find((f) => f.status === 'verified');
      if (verified) {
        setStep({ kind: 'challenge', factorId: verified.id });
        return;
      }
      for (const f of factors.all.filter((f) => f.status !== 'verified')) {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `Andemar ${new Date().toISOString().slice(0, 10)}`,
        issuer: 'Andemar',
      });
      if (cancelled) return;
      if (enrollError || !enrolled) {
        setStep({ kind: 'error', text: 'No se pudo activar la verificación en 2 pasos. Configúrala en la web, en /admin.' });
        return;
      }
      setStep({ kind: 'enroll', factorId: enrolled.id, uri: enrolled.totp.uri, secret: enrolled.totp.secret });
    })();
    return () => {
      cancelled = true;
    };
  }, [onVerified]);

  async function submit() {
    if (step.kind !== 'enroll' && step.kind !== 'challenge') return;
    const clean = code.replace(/\D/g, '');
    if (clean.length !== 6) {
      setMessage('El código tiene 6 dígitos.');
      return;
    }
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: step.factorId, code: clean });
    setBusy(false);
    if (error) {
      setMessage('Código incorrecto o vencido. Escribe el que aparece ahora en tu app.');
      setCode('');
      return;
    }
    onVerified();
  }

  if (step.kind === 'checking') {
    return <ActivityIndicator size="large" color={tokens.colors.brand} style={{ marginTop: 48 }} />;
  }
  if (step.kind === 'error') {
    return (
      <View style={styles.card}>
        <Text style={styles.error}>{step.text}</Text>
      </View>
    );
  }

  const enrolling = step.kind === 'enroll';

  return (
    <View style={styles.card}>
      <View style={styles.iconBox}>
        <ShieldCheck size={24} color={tokens.colors.brand} strokeWidth={2} />
      </View>
      <Text style={styles.title}>{enrolling ? 'Activa la verificación en 2 pasos' : 'Escribe tu código'}</Text>
      <Text style={styles.text}>
        {enrolling
          ? 'Las cuentas Admin y God necesitan un código del celular además de la contraseña. Agrega Andemar a tu app de autenticación (Google Authenticator u otra) y escribe el código de 6 dígitos.'
          : 'Abre tu app de autenticación y escribe el código de 6 dígitos de Andemar.'}
      </Text>

      {enrolling && step.kind === 'enroll' && (
        <View style={styles.enrollBox}>
          <Button variant="secondary" fullWidth onPress={() => Linking.openURL(step.uri).catch(() => setMessage('No encontramos una app de autenticación. Copia la clave y agrégala a mano.'))}>
            Abrir en la app de autenticación
          </Button>
          <Text style={styles.small}>O copia esta clave y agrégala a mano:</Text>
          <Text selectable style={styles.secret}>
            {step.secret}
          </Text>
          <Button
            variant="outline"
            size="sm"
            onPress={async () => {
              await Clipboard.setStringAsync(step.secret);
              setCopied(true);
            }}
          >
            {copied ? 'Clave copiada' : 'Copiar clave'}
          </Button>
        </View>
      )}

      <Input
        label="Código de 6 dígitos"
        value={code}
        onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        placeholder="123456"
        error={message ?? undefined}
      />
      <Button variant="primary" fullWidth onPress={submit} loading={busy} disabled={busy} style={styles.submit}>
        {enrolling ? 'Activar y entrar' : 'Entrar'}
      </Button>
      {!enrolling && <Text style={styles.small}>¿Perdiste el celular? Pide a un God que te quite el código.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 16,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: tokens.radii.md,
    backgroundColor: tokens.colors.brandTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 22,
    lineHeight: 28,
    color: tokens.colors.brandDark,
  },
  text: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14,
    lineHeight: 20,
    color: tokens.colors.muted,
    marginTop: 8,
    marginBottom: 16,
  },
  enrollBox: {
    gap: 8,
    marginBottom: 16,
  },
  small: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
    marginTop: 8,
  },
  secret: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14,
    lineHeight: 20,
    color: tokens.colors.ink,
    letterSpacing: 1,
  },
  submit: { height: 52, marginTop: 8 },
  error: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14,
    lineHeight: 20,
    color: tokens.colors.coralInk,
  },
});
