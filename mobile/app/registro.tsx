import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Compass,
  Percent,
  User,
  Mail,
  Lock,
  Link as LinkIcon,
  TrendingUp,
} from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { supabase } from '../lib/supabase';
import { SITE_URL } from '../lib/site';
import type { UserRole } from '../lib/types';
import Button from '../components/Button';
import Input from '../components/Input';

export default function RegistroScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ role?: string }>();
  const insets = useSafeAreaInsets();

  const [role, setRole] = useState<UserRole>(
    params.role === 'seller' ? 'seller' : 'traveler'
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.role === 'seller') {
      setRole('seller');
    } else if (params.role === 'traveler') {
      setRole('traveler');
    }
  }, [params.role]);

  async function handleSubmit() {
    setError(null);
    if (!fullName.trim() || !email.trim() || password.length < 6) {
      setError('Completa todos los campos. La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (!SITE_URL) {
      setError('Falta EXPO_PUBLIC_SITE_URL en la configuración de la app.');
      return;
    }

    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();

    // La cuenta la crea la web (/api/auth/registro), igual que en el registro web: así se guarda
    // el vendedor que refirió al viajero y el código de referido sale con el mismo formato.
    try {
      const res = await fetch(`${SITE_URL}/api/auth/registro`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: cleanEmail,
          password,
          role,
          referralCode: role === 'traveler' && referralCode.trim() ? referralCode.trim().toUpperCase() : undefined,
        }),
      });
      const result = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok || result.error) {
        setLoading(false);
        setError(result.error ?? 'No se pudo crear la cuenta. Intenta de nuevo.');
        return;
      }
    } catch {
      setLoading(false);
      setError('No pudimos conectar con Andemar. Revisa tu conexión e intenta de nuevo.');
      return;
    }

    // Cuenta creada: se inicia sesión de una vez
    const { error: signInError } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    setLoading(false);
    if (signInError) {
      router.replace('/iniciar-sesion');
      return;
    }

    router.replace(role === 'seller' ? '/panel-vendedor' : '/');
  }

  const isTraveler = role === 'traveler';

  return (
    <View style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            // Márgenes reales del teléfono; en el diseño (390×844) la barra empieza 21 pt bajo la de estado
            // y "¿Ya tienes cuenta?" queda 11 pt sobre la zona del indicador de inicio.
            { paddingTop: insets.top + 21, paddingBottom: Math.max(insets.bottom, 34) + 11 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Barra superior con botón atrás y selector de rol */}
          <View style={styles.topBar}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.back()}
              style={styles.backButton}
              aria-label="Volver"
            >
              <ArrowLeft size={20} color={tokens.colors.ink} strokeWidth={2} />
            </TouchableOpacity>

            <View style={styles.roleSelector}>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setRole('traveler')}
                style={[styles.roleOption, isTraveler && styles.roleOptionActive]}
              >
                <Compass
                  size={16}
                  color={isTraveler ? tokens.colors.surface100 : tokens.colors.muted}
                  strokeWidth={2}
                />
                <Text
                  style={[
                    styles.roleOptionText,
                    {
                      color: isTraveler ? tokens.colors.surface100 : tokens.colors.muted,
                      fontFamily: isTraveler ? tokens.typography.interSemiBold : tokens.typography.interMedium,
                      fontWeight: isTraveler ? '600' : '500',
                    },
                  ]}
                >
                  Viajero
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setRole('seller')}
                style={[styles.roleOption, !isTraveler && styles.roleOptionActive]}
              >
                <Percent
                  size={16}
                  color={!isTraveler ? tokens.colors.surface100 : tokens.colors.muted}
                  strokeWidth={2}
                />
                <Text
                  style={[
                    styles.roleOptionText,
                    {
                      color: !isTraveler ? tokens.colors.surface100 : tokens.colors.muted,
                      fontFamily: !isTraveler ? tokens.typography.interSemiBold : tokens.typography.interMedium,
                      fontWeight: !isTraveler ? '600' : '500',
                    },
                  ]}
                >
                  Vendedor
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Título y subtítulo */}
          <View style={styles.header}>
            <Text style={styles.title}>
              {isTraveler ? 'Crea tu cuenta de viajero' : 'Vende y gana comisión'}
            </Text>
            <Text style={styles.subtitle}>
              {isTraveler
                ? 'Reserva tours y mira cada destino en 360° antes de viajar.'
                : 'Comparte tu código y recibe un porcentaje de cada reserva confirmada.'}
            </Text>
          </View>

          {/* Formulario */}
          <View style={styles.form}>
            <Input
              label="Nombre completo"
              placeholder={isTraveler ? 'Camila Rojas' : 'Andrés Mora'}
              value={fullName}
              onChangeText={setFullName}
              icon={<User size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
              autoComplete="name"
            />

            <Input
              label="Correo electrónico"
              placeholder={isTraveler ? 'camila@correo.com' : 'andres@correo.com'}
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
              autoComplete="new-password"
              icon={<Lock size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
            />

            {/* Campo exclusivo de viajero: Código de referido */}
            {isTraveler && (
              <Input
                label="Código de referido (opcional)"
                placeholder="Ej. K7M2X9QA"
                value={referralCode}
                onChangeText={setReferralCode}
                autoCapitalize="characters"
                maxLength={8}
                icon={<LinkIcon size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
              />
            )}

            {/* Tarjeta exclusiva de vendedor: Beneficios */}
            {!isTraveler && (
              <View style={styles.benefitsCard}>
                <View style={styles.benefitItem}>
                  <View style={styles.benefitIconBg}>
                    <Percent size={14} color={tokens.colors.ink} strokeWidth={2.2} />
                  </View>
                  <Text style={styles.benefitText}>Hasta 15 % de comisión por reserva</Text>
                </View>

                <View style={styles.benefitItem}>
                  <View style={styles.benefitIconBg}>
                    <LinkIcon size={14} color={tokens.colors.ink} strokeWidth={2.2} />
                  </View>
                  <Text style={styles.benefitText}>Código y enlace propios para compartir</Text>
                </View>

                <View style={styles.benefitItem}>
                  <View style={styles.benefitIconBg}>
                    <TrendingUp size={14} color={tokens.colors.ink} strokeWidth={2.2} />
                  </View>
                  <Text style={styles.benefitText}>Panel con tus ventas en tiempo real</Text>
                </View>
              </View>
            )}

            {error && <Text style={styles.errorText}>{error}</Text>}

            <Button
              variant="primary"
              fullWidth
              onPress={handleSubmit}
              loading={loading}
              style={{ marginTop: 8 }}
            >
              {isTraveler ? 'Crear cuenta de viajero' : 'Crear cuenta de vendedor'}
            </Button>

            <Text style={[styles.legalText, !isTraveler && styles.legalTextWide]}>
              {isTraveler
                ? 'Al crear tu cuenta aceptas los Términos y la Política de privacidad.'
                : 'Recibes un código único de 8 caracteres al registrarte.'}
            </Text>
          </View>

          {/* Enlace para iniciar sesión */}
          <View style={styles.loginRow}>
            <Text style={styles.loginQuestion}>¿Ya tienes cuenta? </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => router.replace('/iniciar-sesion')}
            >
              <Text style={styles.loginLink}>Inicia sesión</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
  },
  scrollContent: {
    paddingHorizontal: 24,
    flexGrow: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 25,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleSelector: {
    flex: 1,
    height: 44,
    backgroundColor: tokens.colors.surface200,
    borderRadius: 22,
    flexDirection: 'row',
    padding: 4,
  },
  roleOption: {
    flex: 1,
    height: 36,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  roleOptionActive: {
    backgroundColor: tokens.colors.brandDark,
  },
  roleOptionText: {
    fontSize: 14,
  },
  header: {
    marginBottom: 15,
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
    lineHeight: 21,
    color: tokens.colors.muted,
  },
  form: {
    marginBottom: 24,
  },
  benefitsCard: {
    backgroundColor: tokens.colors.brandDark,
    borderRadius: tokens.radii.md,
    // Medidas del SVG (A3): tarjeta de 110 pt, filas cada 30 pt
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 6,
    gap: 6,
    marginTop: 4,
    marginBottom: 12,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
    gap: 12,
  },
  benefitIconBg: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: tokens.colors.accentGold,
    justifyContent: 'center',
    alignItems: 'center',
  },
  benefitText: {
    fontSize: 13.5,
    fontFamily: tokens.typography.interMedium,
    color: tokens.colors.surface100,
    fontWeight: '500',
  },
  errorText: {
    color: tokens.colors.coralInk,
    fontSize: 13,
    marginBottom: 12,
    fontFamily: tokens.typography.interRegular,
  },
  legalText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 11.5,
    color: tokens.colors.muted,
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 16,
    paddingHorizontal: 50,
  },
  // El texto del vendedor va en una sola línea
  legalTextWide: {
    paddingHorizontal: 0,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 'auto',
  },
  loginQuestion: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14,
    color: tokens.colors.muted,
  },
  loginLink: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14,
    color: tokens.colors.brand,
  },
});
