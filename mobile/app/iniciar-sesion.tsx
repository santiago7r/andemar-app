import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Mail, Lock, Compass, Percent } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { supabase } from '../lib/supabase';
import Button from '../components/Button';
import Input from '../components/Input';
import Logo from '../components/Logo';
import WelcomeLandscapeIllustration from '../components/WelcomeLandscapeIllustration';

export default function IniciarSesionScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

    router.replace(profile?.role === 'seller' ? '/panel-vendedor' : '/');
  }

  function handleForgotPassword() {
    if (!email.trim()) {
      Alert.alert(
        'Recuperar contraseña',
        'Ingresa tu correo en el campo de texto y vuelve a tocar aquí para enviarte el enlace.'
      );
      return;
    }
    supabase.auth
      .resetPasswordForEmail(email.trim())
      .then(({ error: resetErr }) => {
        if (resetErr) {
          Alert.alert('Error', resetErr.message);
        } else {
          Alert.alert('Enlace enviado', 'Revisa tu correo para restablecer tu contraseña.');
        }
      });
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
          <View style={styles.topLandscape}>
            <WelcomeLandscapeIllustration />

            <SafeAreaView style={styles.headerSafe}>
              <View style={styles.logoRow}>
                <Logo onDark={true} size="normal" />
              </View>
            </SafeAreaView>
          </View>

          {/* Hoja de formulario */}
          <View style={styles.sheet}>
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
                style={styles.forgotPasswordWrapper}
              >
                <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
              </TouchableOpacity>

              {error && <Text style={styles.errorText}>{error}</Text>}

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

            {/* Indicador de inicio */}
            <View style={styles.homeIndicatorWrapper}>
              <View style={styles.homeIndicator} />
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
    height: 230,
    position: 'relative',
    overflow: 'hidden',
  },
  headerSafe: {
    zIndex: 10,
  },
  logoRow: {
    paddingHorizontal: 28,
    paddingTop: 16,
  },
  sheet: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
    borderTopLeftRadius: tokens.radii.lg,
    borderTopRightRadius: tokens.radii.lg,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    marginTop: -20,
    zIndex: 20,
  },
  title: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 28,
    lineHeight: 34,
    color: tokens.colors.brandDark,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14,
    color: tokens.colors.muted,
    marginBottom: 24,
    lineHeight: 20,
  },
  form: {
    width: '100%',
  },
  forgotPasswordWrapper: {
    alignSelf: 'flex-end',
    marginTop: -8,
    marginBottom: 20,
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
  submitBtn: {
    height: 54,
    marginBottom: 24,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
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
    paddingHorizontal: 10,
  },
  roleButtonsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    marginBottom: 16,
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
  homeIndicatorWrapper: {
    alignItems: 'center',
    paddingTop: 16,
  },
  homeIndicator: {
    width: 134,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: tokens.colors.ink,
  },
});
