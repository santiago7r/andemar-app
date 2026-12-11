import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tokens } from '../lib/tokens';
import { formatCOP } from '../lib/format';
import { supabase } from '../lib/supabase';
import { bookingReference, bookingStatusStyle } from '../lib/booking';
import type { Booking } from '../lib/types';
import TabBar from '../components/TabBar';
import Button from '../components/Button';
import ScreenHeader from '../components/ScreenHeader';
import TourCoverIllustration from '../components/TourCoverIllustration';
import { homeForRole, isStaff } from '../lib/roles';

// Sin diseño propio: usa la cabecera de Reservar (A8) y tarjetas como las del panel (A10)
function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    const sameYear = d.getFullYear() === new Date().getFullYear();
    // "8 dic" o "8 dic 2025"
    return d
      .toLocaleDateString('es-CO', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })
      .replace(/ de /g, ' ')
      .replace('.', '');
  } catch {
    return '';
  }
}

export default function MisReservasScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<'loading' | 'guest' | 'ready' | 'error'>('loading');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    const user = auth.user;
    if (!user) {
      setState('guest');
      return;
    }
    const { data: prof } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
    // Un vendedor ve sus reservas en su panel; Admin y God van a confirmar reservas
    if (prof?.role === 'seller' || isStaff(prof?.role)) {
      router.replace(homeForRole(prof?.role));
      return;
    }
    const { data, error } = await supabase
      .from('bookings')
      .select('*, tour:tours(*)')
      .eq('traveler_id', user.id)
      .order('created_at', { ascending: false });
    if (error) {
      setState('error');
      return;
    }
    setBookings((data as Booking[]) ?? []);
    setState('ready');
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  let content: React.ReactNode;
  if (state === 'loading') {
    content = <ActivityIndicator size="large" color={tokens.colors.brand} style={{ marginTop: 48 }} />;
  } else if (state === 'guest') {
    content = (
      <View style={styles.messageCard}>
        <Text style={styles.messageTitle}>Inicia sesión para ver tus reservas</Text>
        <Text style={styles.messageText}>
          Aquí aparecen las reservas que haces con tu cuenta. Si reservaste sin cuenta, te escribimos por WhatsApp
          para confirmar.
        </Text>
        <Button variant="primary" fullWidth onPress={() => router.push('/iniciar-sesion')} style={styles.messageBtn}>
          Iniciar sesión
        </Button>
        <Button variant="outline" fullWidth onPress={() => router.push('/registro')} style={styles.messageBtn2}>
          Crear cuenta
        </Button>
      </View>
    );
  } else if (state === 'error') {
    content = (
      <View style={styles.messageCard}>
        <Text style={styles.messageTitle}>No pudimos cargar tus reservas</Text>
        <Text style={styles.messageText}>Revisa tu conexión e intenta de nuevo.</Text>
        <Button variant="primary" fullWidth onPress={onRefresh} style={styles.messageBtn}>
          Reintentar
        </Button>
      </View>
    );
  } else if (bookings.length === 0) {
    content = (
      <View style={styles.messageCard}>
        <Text style={styles.messageTitle}>Aún no tienes reservas</Text>
        <Text style={styles.messageText}>Cuando reserves un tour aparecerá aquí con su estado.</Text>
        <Button variant="primary" fullWidth onPress={() => router.replace('/')} style={styles.messageBtn}>
          Ver tours
        </Button>
      </View>
    );
  } else {
    content = bookings.map((b) => {
      const status = bookingStatusStyle(b.status);
      const people = `${b.people_count} ${b.people_count === 1 ? 'persona' : 'personas'}`;
      return (
        <TouchableOpacity
          key={b.id}
          activeOpacity={0.85}
          disabled={!b.tour?.id}
          onPress={() => b.tour?.id && router.push(`/tour/${b.tour.id}`)}
          style={styles.card}
        >
          <View style={styles.thumb}>
            {b.tour ? (
              <TourCoverIllustration category={b.tour.category} variant="thumb" width={60} height={60} />
            ) : null}
          </View>
          <View style={styles.info}>
            <Text style={styles.title} numberOfLines={1}>
              {b.tour?.title?.split('·')[0].trim() || 'Tour'}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {people} · {formatDate(b.created_at)}
            </Text>
            <Text style={styles.ref}>{bookingReference(b.id)}</Text>
          </View>
          <View style={styles.right}>
            <Text style={styles.amount}>{formatCOP(b.amount_cop ?? 0)}</Text>
            <View style={[styles.badge, { backgroundColor: status.bg }]}>
              <Text style={[styles.badgeText, { color: status.ink }]}>{status.label}</Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    });
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 17 }]}
        refreshControl={
          state === 'ready' ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tokens.colors.brand} />
          ) : undefined
        }
      >
        <ScreenHeader title="Mis reservas" />
        {content}
      </ScrollView>
      <TabBar activeTab="reservas" />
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
  messageCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 16,
  },
  messageTitle: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  messageText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
    marginTop: 4,
  },
  messageBtn: {
    height: 52,
    marginTop: 16,
  },
  messageBtn2: {
    height: 52,
    marginTop: 8,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 11,
    marginBottom: 8,
  },
  thumb: {
    width: 60,
    height: 60,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: tokens.colors.surface200,
  },
  info: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14.5,
    lineHeight: 18,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  meta: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.muted,
    marginTop: 3,
  },
  ref: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
    color: tokens.colors.faint,
    marginTop: 3,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontFamily: tokens.typography.interBold,
    fontSize: 14.5,
    lineHeight: 18,
    fontWeight: '700',
    color: tokens.colors.ink,
  },
  badge: {
    height: 22,
    paddingHorizontal: 10,
    borderRadius: tokens.radii.sm,
    justifyContent: 'center',
    marginTop: 4,
  },
  badgeText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 11,
    fontWeight: '600',
  },
});
