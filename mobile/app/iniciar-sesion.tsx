import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Mail, Lock, Compass, Percent } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { supabase } from '../lib/supabase';
import Button from '../components/Button';
import Input from '../components/Input';
import Logo from '../components/Logo';
import LoginLandscapeIllustration from '../components/LoginLandscapeIllustration';
import { homeForRole } from '../lib/roles';

export default function IniciarSesionScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [resetSending, setResetSending] = useState(false);
  const insets = useSafeAreaInsets();

  async function handleSubmit() {
    setError(null);
    if (!email.trim() || !password) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }

    setLoading(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError || !data.user) {
      setLoading(false);
      setError(
        signInError?.code === 'user_banned' || /banned/i.test(signInError?.message ?? '')
          ? 'Tu cuenta está desactivada. Si crees que es un error, escríbenos.'
          : signInError?.message?.includes('Invalid login credentials')
            ? 'Correo o contraseña incorrectos.'
            : signInError?.message ?? 'No se pudo iniciar sesión.'
      );
      return;
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .maybeSingle();
    setLoading(false);

    router.replace(homeForRole(profile?.role));
  }

  async function handleForgotPassword() {
    setError(null);
    setResetNotice(null);
    if (!email.trim()) {
      setResetNotice('Escribe tu correo arriba y vuelve a tocar "¿Olvidaste tu contraseña?" para enviarte el enlace.');
      return;
    }
    setResetSending(true);
    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
    setResetSending(false);
    if (resetErr) {
      setError('No pudimos enviar el enlace. Revisa el correo e intenta de nuevo.');
      return;
    }
    setResetNotice(`Si ${email.trim()} tiene una cuenta, te enviamos un enlace para crear una contraseña nueva.`);
  }

  return (
    <View style={styles.screen}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          bounces={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Ilustración superior compacta */}
          {/* En el diseño (390×844) la hoja empieza en y=232, 185 pt bajo la barra de estado */}
          <View style={[styles.topLandscape, { height: insets.top + 185 }]}>
            {/* El paisaje sigue bajo las esquinas redondeadas de la hoja, como en el SVG */}
            <View style={[styles.landscapeArt, { top: insets.top - 47 }]}>
              <LoginLandscapeIllustration />
            </View>

            <View style={[styles.logoRow, { paddingTop: insets.top + 17 }]}>
              <Logo onDark={true} size="sm" />
            </View>
          </View>

          {/* Hoja de formulario */}
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 24 }]}>
            <Text style={styles.title}>Qué bueno verte</Text>
            <Text style={styles.subtitle}>
              Entra para ver tus reservas o tu panel de vendedor.
            </Text>

            <View style={styles.form}>
              <Input
                label="Correo electrónico"
                placeholder="camila@correo.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                icon={<Mail size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
              />

              <Input
                label="Contraseña"
                placeholder="••••••••••"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                autoComplete="current-password"
                icon={<Lock size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
              />

              {/* Enlace Olvidaste tu contraseña */}
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleForgotPassword}
                disabled={resetSending}
                style={styles.forgotPasswordWrapper}
              >
                <Text style={styles.forgotPasswordText}>
                  {resetSending ? 'Enviando enlace…' : '¿Olvidaste tu contraseña?'}
                </Text>
              </TouchableOpacity>

              {resetNotice && (
                <Text style={styles.noticeText} role="status">
                  {resetNotice}
                </Text>
              )}
              {error && (
                <Text style={styles.errorText} role="alert">
                  {error}
                </Text>
              )}

              <Button
                variant="primary"
                fullWidth
                onPress={handleSubmit}
                loading={loading}
                style={styles.submitBtn}
              >
                Iniciar sesión
              </Button>

              {/* Separador con texto */}
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>¿Eres nuevo en Andemar?</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Botones de registro por rol */}
              <View style={styles.roleButtonsRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => router.push('/registro?role=traveler')}
                  style={styles.roleBtn}
                >
                  <Compass size={18} color={tokens.colors.ink} strokeWidth={2} />
                  <Text style={styles.roleBtnText}>Soy viajero</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => router.push('/registro?role=seller')}
                  style={styles.roleBtn}
                >
                  <Percent size={18} color={tokens.colors.ink} strokeWidth={2} />
                  <Text style={styles.roleBtnText}>Soy vendedor</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.colors.brandDark,
  },
  scrollContent: {
    flexGrow: 1,
  },
  topLandscape: {
    position: 'relative',
    zIndex: 1,
  },
  landscapeArt: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 321,
  },
  logoRow: {
    paddingHorizontal: 28,
  },
  sheet: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
    borderTopLeftRadius: tokens.radii.lg,
    borderTopRightRadius: tokens.radii.lg,
    paddingHorizontal: 24,
    paddingTop: 31,
    zIndex: 2,
  },
  title: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 28,
    lineHeight: 34,
    color: tokens.colors.brandDark,
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14,
    color: tokens.colors.muted,
    marginBottom: 15,
    lineHeight: 21,
  },
  form: {
    width: '100%',
  },
  forgotPasswordWrapper: {
    alignSelf: 'flex-end',
    marginTop: -4,
    marginBottom: 16,
    paddingVertical: 4,
  },
  forgotPasswordText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13,
    color: tokens.colors.brand,
    fontWeight: '600',
  },
  errorText: {
    color: tokens.colors.coralInk,
    fontSize: 13,
    marginBottom: 12,
    fontFamily: tokens.typography.interRegular,
  },
  noticeText: {
    backgroundColor: tokens.colors.brandTint,
    color: tokens.colors.brandDark,
    borderRadius: tokens.radii.sm,
    padding: 12,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
    fontFamily: tokens.typography.interRegular,
  },
  submitBtn: {
    height: 54,
    marginBottom: 20,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: tokens.colors.sand,
  },
  dividerText: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 12.5,
    color: tokens.colors.muted,
    lineHeight: 15,
    paddingHorizontal: 12,
  },
  roleButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  roleBtn: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    backgroundColor: tokens.colors.surface200,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  roleBtnText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14.5,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
});
