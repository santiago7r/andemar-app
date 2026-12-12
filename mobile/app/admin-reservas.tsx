import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, RefreshControl, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MessageCircle } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { formatCOP } from '../lib/format';
import { supabase } from '../lib/supabase';
import { SITE_URL } from '../lib/site';
import { bookingReference, bookingStatusStyle } from '../lib/booking';
import type { Booking } from '../lib/types';
import Button from '../components/Button';
import Chip from '../components/Chip';
import ScreenHeader from '../components/ScreenHeader';
import MfaGate from '../components/MfaGate';

// Lo que devuelve GET /api/admin/bookings de la web (la misma lista que /admin)
interface AdminBooking {
  id: string;
  createdAt: string;
  status: Booking['status'];
  customerName: string;
  customerPhone: string;
  peopleCount: number;
  amountCop: number;
  tourTitle: string;
  hasAccount: boolean;
  seller: { name: string; code: string } | null;
  commissionCop: number;
  commissionPaidAt?: string | null;
  paidOnline: boolean;
}

type Filter = 'pending' | 'confirmed' | 'cancelled' | 'all';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'pending', label: 'Pendientes' },
  { key: 'confirmed', label: 'Confirmadas' },
  { key: 'cancelled', label: 'Canceladas' },
  { key: 'all', label: 'Todas' },
];

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }).replace(/ de /g, ' ').replace('.', '');
}

// wa.me necesita el número con indicativo y sin signos; los celulares colombianos de 10 dígitos llevan 57
function whatsappUrl(phone: string, name: string, tour: string) {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('3')) digits = `57${digits}`;
  const text = `Hola ${name.split(' ')[0]}, te escribimos de Andemar por tu reserva de ${tour}.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

// Sin diseño propio: tarjetas como las de Mis reservas y el panel del vendedor
export default function AdminReservasScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<'loading' | 'guest' | 'forbidden' | 'mfa' | 'error' | 'ready'>('loading');
  const [errorText, setErrorText] = useState('');
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [filter, setFilter] = useState<Filter>('pending');
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const authHeaders = useCallback(async (): Promise<Record<string, string> | null> => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : null;
  }, []);

  const load = useCallback(async () => {
    if (!SITE_URL) {
      setErrorText('Falta EXPO_PUBLIC_SITE_URL en la configuración de la app.');
      setState('error');
      return;
    }
    const headers = await authHeaders();
    if (!headers) {
      setState('guest');
      return;
    }
    try {
      // El servidor revisa que la cuenta sea Admin o God y que haya pasado el segundo paso
      const res = await fetch(`${SITE_URL}/api/admin/bookings`, { headers });
      const data = (await res.json().catch(() => ({}))) as { bookings?: AdminBooking[]; error?: string; code?: string };
      if (res.status === 403 && data.code === 'mfa_required') {
        setState('mfa');
        return;
      }
      if (res.status === 401 || res.status === 403) {
        setState('forbidden');
        return;
      }
      if (!res.ok || !data.bookings) {
        setErrorText(data.error ?? 'No se pudieron cargar las reservas.');
        setState('error');
        return;
      }
      setBookings(data.bookings);
      setState('ready');
    } catch {
      setErrorText('No pudimos conectar con Andemar. Revisa tu conexión.');
      setState('error');
    }
  }, [authHeaders]);

  useEffect(() => {
    load();
  }, [load]);

  const onMfaVerified = useCallback(() => {
    setState('loading');
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    setMessage(null);
    await load();
    setRefreshing(false);
  };

  async function changeStatus(booking: AdminBooking, status: 'confirmed' | 'cancelled') {
    setBusyId(booking.id);
    setMessage(null);
    try {
      const headers = await authHeaders();
      const res = await fetch(`${SITE_URL}/api/admin/bookings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(headers ?? {}) },
        body: JSON.stringify({ bookingId: booking.id, status }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setMessage({ ok: false, text: data.error ?? 'No se pudo actualizar la reserva.' });
      } else {
        setBookings((list) => list.map((b) => (b.id === booking.id ? { ...b, status } : b)));
        setMessage({
          ok: true,
          text: `${bookingReference(booking.id)} de ${booking.customerName} quedó ${status === 'confirmed' ? 'confirmada' : 'cancelada'}.`,
        });
      }
    } catch {
      setMessage({ ok: false, text: 'No pudimos conectar con Andemar. Intenta de nuevo.' });
    }
    setBusyId(null);
    setConfirmCancelId(null);
  }

  const counts = useMemo(
    () => ({
      pending: bookings.filter((b) => b.status === 'pending').length,
      confirmed: bookings.filter((b) => b.status === 'confirmed').length,
      cancelled: bookings.filter((b) => b.status === 'cancelled').length,
      all: bookings.length,
    }),
    [bookings]
  );
  const visible = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  let content: React.ReactNode;
  if (state === 'loading') {
    content = <ActivityIndicator size="large" color={tokens.colors.brand} style={{ marginTop: 48 }} />;
  } else if (state === 'mfa') {
    // Al verificar el código, la sesión pasa a nivel aal2 y se vuelven a pedir las reservas
    content = <MfaGate onVerified={onMfaVerified} />;
  } else if (state === 'guest' || state === 'forbidden') {
    content = (
      <View style={styles.messageCard}>
        <Text style={styles.messageTitle}>Solo para administradores</Text>
        <Text style={styles.messageText}>
          {state === 'guest'
            ? 'Inicia sesión con tu cuenta de administrador para confirmar reservas.'
            : 'Tu cuenta no es de administrador.'}
        </Text>
        <Button
          variant="primary"
          fullWidth
          onPress={() => (state === 'guest' ? router.push('/iniciar-sesion') : router.replace('/'))}
          style={styles.messageBtn}
        >
          {state === 'guest' ? 'Iniciar sesión' : 'Ver tours'}
        </Button>
      </View>
    );
  } else if (state === 'error') {
    content = (
      <View style={styles.messageCard}>
        <Text style={styles.messageTitle}>No pudimos cargar las reservas</Text>
        <Text style={styles.messageText}>{errorText}</Text>
        <Button variant="primary" fullWidth onPress={onRefresh} style={styles.messageBtn}>
          Reintentar
        </Button>
      </View>
    );
  } else {
    content = (
      <>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {FILTERS.map((f) => (
            <Chip key={f.key} active={filter === f.key} onPress={() => setFilter(f.key)}>
              {`${f.label} · ${counts[f.key]}`}
            </Chip>
          ))}
        </ScrollView>

        {message && (
          <Text style={[styles.notice, { color: message.ok ? tokens.colors.brandDark : tokens.colors.coralInk }]}>
            {message.text}
          </Text>
        )}

        {visible.length === 0 ? (
          <View style={styles.messageCard}>
            <Text style={styles.messageTitle}>
              {filter === 'pending' ? 'No hay reservas por confirmar' : 'No hay reservas aquí'}
            </Text>
            <Text style={styles.messageText}>Desliza hacia abajo para actualizar.</Text>
          </View>
        ) : (
          visible.map((b) => {
            const status = bookingStatusStyle(b.status);
            const busy = busyId === b.id;
            const people = `${b.peopleCount} ${b.peopleCount === 1 ? 'persona' : 'personas'}`;
            return (
              <View key={b.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.name} numberOfLines={1}>
                      {b.customerName}
                    </Text>
                    <Text style={styles.meta} numberOfLines={1}>
                      {b.tourTitle}
                    </Text>
                    <Text style={styles.meta} numberOfLines={1}>
                      {people} · {formatDate(b.createdAt)} · {bookingReference(b.id)}
                    </Text>
                    <Text style={styles.meta} numberOfLines={1}>
                      {b.customerPhone}
                      {b.hasAccount ? ' · con cuenta' : ' · sin cuenta'}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.amount}>{formatCOP(b.amountCop)}</Text>
                    <View style={[styles.badge, { backgroundColor: status.bg }]}>
                      <Text style={[styles.badgeText, { color: status.ink }]}>{status.label}</Text>
                    </View>
                  </View>
                </View>

                {(b.seller || b.paidOnline) && (
                  <Text style={styles.extra}>
                    {b.seller
                      ? `Vendedor: ${b.seller.name} (${b.seller.code}) · comisión ${formatCOP(b.commissionCop)}${b.commissionPaidAt ? ' (pagada)' : ''}`
                      : ''}
                    {b.seller && b.paidOnline ? '\n' : ''}
                    {b.paidOnline ? 'Pagada en línea con Wompi' : ''}
                  </Text>
                )}

                <View style={styles.actions}>
                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.whatsapp}
                    onPress={() => Linking.openURL(whatsappUrl(b.customerPhone, b.customerName, b.tourTitle)).catch(() => {})}
                    aria-label={`Escribir a ${b.customerName} por WhatsApp`}
                  >
                    <MessageCircle size={18} color={tokens.colors.brand} strokeWidth={2} />
                    <Text style={styles.whatsappText}>WhatsApp</Text>
                  </TouchableOpacity>

                  {b.status === 'pending' && confirmCancelId !== b.id && (
                    <View style={styles.buttons}>
                      <Button variant="outline" size="sm" onPress={() => setConfirmCancelId(b.id)} disabled={busy}>
                        Cancelar
                      </Button>
                      <Button variant="primary" size="sm" onPress={() => changeStatus(b, 'confirmed')} loading={busy}>
                        Confirmar
                      </Button>
                    </View>
                  )}
                  {b.status === 'confirmed' && confirmCancelId !== b.id && (
                    <Button variant="outline" size="sm" onPress={() => setConfirmCancelId(b.id)} disabled={busy}>
                      Cancelar
                    </Button>
                  )}
                  {b.status === 'cancelled' && (
                    <Button variant="soft" size="sm" onPress={() => changeStatus(b, 'confirmed')} loading={busy}>
                      Reactivar
                    </Button>
                  )}
                </View>

                {/* Cancelar pide confirmación aquí mismo: el cliente pierde su reserva */}
                {confirmCancelId === b.id && (
                  <View style={styles.cancelBox}>
                    <Text style={styles.cancelText}>¿Cancelar la reserva de {b.customerName}?</Text>
                    <View style={styles.buttons}>
                      <Button variant="outline" size="sm" onPress={() => setConfirmCancelId(null)} disabled={busy}>
                        No
                      </Button>
                      <Button variant="secondary" size="sm" onPress={() => changeStatus(b, 'cancelled')} loading={busy}>
                        Sí, cancelar
                      </Button>
                    </View>
                  </View>
                )}
              </View>
            );
          })
        )}
      </>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 17, paddingBottom: Math.max(insets.bottom, 34) + 16 },
        ]}
        refreshControl={
          state === 'ready' ? (
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tokens.colors.brand} />
          ) : undefined
        }
      >
        <ScreenHeader title="Reservas" onBack={() => (router.canGoBack() ? router.back() : router.replace('/perfil'))} />
        {content}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.surface100 },
  scroll: { paddingHorizontal: 24 },
  filters: { gap: 8, paddingBottom: 16 },
  notice: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 12,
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
  messageBtn: { height: 52, marginTop: 16 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 16,
    marginBottom: 8,
  },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start' },
  name: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  meta: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12.5,
    lineHeight: 17,
    color: tokens.colors.muted,
    marginTop: 2,
  },
  amount: {
    fontFamily: tokens.typography.interBold,
    fontSize: 15,
    lineHeight: 20,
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
  badgeText: { fontFamily: tokens.typography.interSemiBold, fontSize: 11, fontWeight: '600' },
  extra: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    lineHeight: 17,
    color: tokens.colors.muted,
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surface200,
    gap: 8,
  },
  whatsapp: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  whatsappText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13,
    fontWeight: '600',
    color: tokens.colors.brand,
    flexShrink: 1,
  },
  buttons: { flexDirection: 'row', gap: 8 },
  cancelBox: {
    marginTop: 12,
    padding: 12,
    borderRadius: tokens.radii.sm,
    backgroundColor: tokens.colors.coralTint,
    gap: 10,
  },
  cancelText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13,
    fontWeight: '600',
    color: tokens.colors.coralInk,
  },
});
