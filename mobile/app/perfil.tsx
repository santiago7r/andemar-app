import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight, ClipboardCheck, Ticket, TrendingUp, User } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { supabase } from '../lib/supabase';
import { initialsOf } from '../lib/booking';
import type { Profile } from '../lib/types';
import TabBar from '../components/TabBar';
import Button from '../components/Button';
import Input from '../components/Input';
import ScreenHeader from '../components/ScreenHeader';
import { ROLE_LABELS, isStaff } from '../lib/roles';

// Sin diseño propio: usa la cabecera de Reservar (A8), los campos de Registro y los tokens
export default function PerfilScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);

  useEffect(() => {
    (async () => {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) {
        setEmail(auth.user.email ?? '');
        const { data } = await supabase.from('profiles').select('*').eq('id', auth.user.id).maybeSingle();
        if (data) {
          setProfile(data as Profile);
          setName((data as Profile).full_name ?? '');
        }
      }
      setLoading(false);
    })();
  }, []);

  const isSeller = profile?.role === 'seller';
  // Admin y God solo administran: no tienen reservas ni panel de vendedor
  const staff = isStaff(profile?.role);
  const trimmed = name.trim();
  const changed = Boolean(profile) && trimmed !== (profile?.full_name ?? '').trim();

  async function handleSave() {
    if (!profile) return;
    setNotice(null);
    if (trimmed.length < 2) {
      setNotice({ kind: 'error', text: 'Escribe tu nombre completo.' });
      return;
    }
    setSaving(true);
    // La base solo deja cambiar el nombre (grant update (full_name))
    const { error } = await supabase.from('profiles').update({ full_name: trimmed }).eq('id', profile.id);
    setSaving(false);
    if (error) {
      setNotice({ kind: 'error', text: 'No pudimos guardar tu nombre. Intenta de nuevo.' });
      return;
    }
    setProfile({ ...profile, full_name: trimmed });
    setNotice({ kind: 'ok', text: 'Guardamos tu nombre.' });
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.replace('/');
  }

  let content: React.ReactNode;
  if (loading) {
    content = <ActivityIndicator size="large" color={tokens.colors.brand} style={{ marginTop: 48 }} />;
  } else if (!profile) {
    content = (
      <View style={styles.card}>
        <View style={[styles.avatar, { backgroundColor: tokens.colors.brandTint }]}>
          <User size={26} color={tokens.colors.brand} strokeWidth={2} />
        </View>
        <Text style={styles.guestTitle}>Aún no has iniciado sesión</Text>
        <Text style={styles.guestText}>Con una cuenta guardas tus reservas y las ves aquí.</Text>
        <Button variant="primary" fullWidth onPress={() => router.push('/iniciar-sesion')} style={styles.btn}>
          Iniciar sesión
        </Button>
        <Button variant="outline" fullWidth onPress={() => router.push('/registro')} style={styles.btn2}>
          Crear cuenta
        </Button>
      </View>
    );
  } else {
    content = (
      <>
        <View style={styles.identity}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initialsOf(profile.full_name)}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.name} numberOfLines={1}>
              {profile.full_name || 'Sin nombre'}
            </Text>
            {email ? (
              <Text style={styles.email} numberOfLines={1}>
                {email}
              </Text>
            ) : null}
            <View
              style={[
                styles.roleBadge,
                isSeller && { backgroundColor: tokens.colors.accentGold },
                staff && { backgroundColor: tokens.colors.brandDark },
              ]}
            >
              <Text style={[styles.roleText, isSeller && { color: tokens.colors.ink }]}>
                {ROLE_LABELS[profile.role]?.toUpperCase() ?? 'VIAJERO'}
              </Text>
            </View>
          </View>
        </View>

        {!staff && (
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.linkRow}
          onPress={() => router.replace(isSeller ? '/panel-vendedor' : '/mis-reservas')}
        >
          {isSeller ? (
            <TrendingUp size={20} color={tokens.colors.brand} strokeWidth={2} />
          ) : (
            <Ticket size={20} color={tokens.colors.brand} strokeWidth={2} />
          )}
          <Text style={styles.linkText}>{isSeller ? 'Mi panel de vendedor' : 'Mis reservas'}</Text>
          <ChevronRight size={20} color={tokens.colors.faint} strokeWidth={2} />
        </TouchableOpacity>
        )}

        {/* Solo Admin y God: confirmar y cancelar reservas (el servidor vuelve a revisar el permiso) */}
        {staff && (
          <TouchableOpacity activeOpacity={0.8} style={styles.linkRow} onPress={() => router.push('/admin-reservas')}>
            <ClipboardCheck size={20} color={tokens.colors.brand} strokeWidth={2} />
            <Text style={styles.linkText}>Confirmar reservas</Text>
            <ChevronRight size={20} color={tokens.colors.faint} strokeWidth={2} />
          </TouchableOpacity>
        )}

        <Text style={styles.section}>TUS DATOS</Text>
        <Input
          label="Nombre completo"
          value={name}
          onChangeText={(t) => {
            setName(t);
            setNotice(null);
          }}
          autoComplete="name"
          icon={<User size={20} color={tokens.colors.muted} strokeWidth={1.8} />}
        />
        {notice && (
          <Text style={[styles.notice, { color: notice.kind === 'ok' ? tokens.colors.brandDark : tokens.colors.coralInk }]}>
            {notice.text}
          </Text>
        )}
        <Button
          variant="primary"
          fullWidth
          onPress={handleSave}
          loading={saving}
          disabled={!changed || saving}
          style={styles.btn}
        >
          Guardar cambios
        </Button>
        <Button variant="outline" fullWidth onPress={handleSignOut} style={styles.btn2}>
          Cerrar sesión
        </Button>
      </>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 17 }]}
        keyboardShouldPersistTaps="handled"
      >
        <ScreenHeader title="Perfil" />
        {content}
      </ScrollView>
      <TabBar variant={isSeller ? 'seller' : 'traveler'} activeTab="perfil" onShare={() => router.replace('/panel-vendedor')} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
  },
  scroll: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  card: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 16,
    paddingTop: 24,
  },
  guestTitle: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: tokens.colors.ink,
    marginTop: 12,
  },
  guestText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
    textAlign: 'center',
    marginTop: 4,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: tokens.colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 20,
    fontWeight: '700',
    color: tokens.colors.surface100,
  },
  name: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  email: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    height: 20,
    paddingHorizontal: 10,
    borderRadius: tokens.radii.sm,
    backgroundColor: tokens.colors.brandTint,
    justifyContent: 'center',
    marginTop: 4,
  },
  roleText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 10,
    fontWeight: '700',
    color: tokens.colors.brandDark,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 56,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    marginBottom: 32,
  },
  linkText: {
    flex: 1,
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  section: {
    fontFamily: tokens.typography.interBold,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: tokens.colors.muted,
    marginBottom: 12,
  },
  notice: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    marginTop: -4,
  },
  btn: {
    height: 52,
    marginTop: 16,
  },
  btn2: {
    height: 52,
    marginTop: 8,
  },
});
