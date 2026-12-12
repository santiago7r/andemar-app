import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Share, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { LogOut, Copy, Check, Link as LinkIcon, Share as ShareIcon } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { formatCOP } from '../lib/format';
import { supabase } from '../lib/supabase';
import { SITE_URL } from '../lib/site';
import type { Profile, Booking } from '../lib/types';
import { initialsOf } from '../lib/booking';
import TabBar from '../components/TabBar';
import Button from '../components/Button';
import { isStaff } from '../lib/roles';
import { bookingCommission, isCommissionPaid } from '../lib/commission';

// Texto oscuro sobre fondos dorados, tomado del diseño (design/app/10-panel-vendedor.svg)
const GOLD_INK = '#5C3F06';
// Reservas que se ven sin tocar "Ver todas"
const PREVIEW_COUNT = 3;

// La comisión de cada reserva queda guardada al crearla (lib/commission.ts)
const commissionOf = (b: Booking) => bookingCommission(b);


export default function PanelVendedorScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      setLoading(true);
      setLoadError(false);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // Sin sesión se va a iniciar sesión (antes se mostraban datos de ejemplo)
      if (!user) {
        router.replace('/iniciar-sesion');
        return;
      }

      const { data: prof, error: profError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      if (cancelled) return;
      if (profError) {
        setLoadError(true);
        setLoading(false);
        return;
      }
      // Admin y God no venden: van a confirmar reservas
      if (isStaff(prof?.role)) {
        router.replace('/admin-reservas');
        return;
      }
      setProfile((prof as Profile) ?? null);

      if (prof?.role === 'seller') {
        const { data: bData, error: bError } = await supabase
          .from('bookings')
          .select('*, tour:tours(*)')
          .eq('referrer_id', user.id)
          .order('created_at', { ascending: false });
        if (cancelled) return;
        if (bError) setLoadError(true);
        setBookings((bData as Booking[]) ?? []);
      }
      setLoading(false);
    }
    loadData();
    return () => {
      cancelled = true;
    };
  }, [router, reloadKey]);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.replace('/');
  }

  const referralCode = profile?.referral_code ?? '';
  const referralLink = SITE_URL && referralCode ? `${SITE_URL}/?ref=${referralCode}` : '';
  // En pantalla el enlace va sin "https://", como en el diseño
  const referralLinkLabel = referralLink.replace(/^https?:\/\//, '');

  const handleCopy = async () => {
    if (!referralCode) return;
    await Clipboard.setStringAsync(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = useCallback(async () => {
    if (!referralCode) return;
    try {
      await Share.share({
        message: referralLink
          ? `Reserva tours en Colombia con Andemar usando mi enlace: ${referralLink}`
          : `Reserva tours en Colombia con Andemar usando mi código de vendedor: ${referralCode}`,
      });
    } catch {
      // Cancelado por el usuario
    }
  }, [referralCode, referralLink]);

  const stats = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'confirmed');
    const pending = bookings.filter((b) => b.status === 'pending');
    return {
      total: bookings.length,
      confirmed: confirmed.length,
      pending: pending.length,
      confirmedCommission: confirmed.reduce((acc, b) => acc + commissionOf(b), 0),
      paidCommission: confirmed.filter(isCommissionPaid).reduce((acc, b) => acc + commissionOf(b), 0),
      pendingCommission: pending.reduce((acc, b) => acc + commissionOf(b), 0),
    };
  }, [bookings]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={tokens.colors.brand} />
      </View>
    );
  }

  if (loadError && !profile) {
    return (
      <View style={[styles.centered, { paddingHorizontal: 24 }]}>
        <Text style={styles.centeredTitle}>No pudimos cargar tu panel</Text>
        <Text style={styles.centeredText}>Revisa tu conexión e intenta de nuevo.</Text>
        <Button variant="primary" onPress={() => setReloadKey((k) => k + 1)} style={{ marginTop: 16 }}>
          Reintentar
        </Button>
      </View>
    );
  }

  if (!profile || profile.role !== 'seller') {
    return (
      <View style={[styles.centered, { paddingHorizontal: 24 }]}>
        <Text style={styles.centeredTitle}>Acceso exclusivo para vendedores</Text>
        <Text style={styles.centeredText}>Tu cuenta es de viajero. Este panel es para quienes venden tours con Andemar.</Text>
        <Button variant="primary" onPress={() => router.replace('/')} style={{ marginTop: 16 }}>
          Ver tours
        </Button>
        <Button variant="outline" onPress={handleSignOut} style={{ marginTop: 12 }}>
          Cerrar sesión
        </Button>
      </View>
    );
  }

  const firstName = profile.full_name?.trim().split(/\s+/)[0];
  const visibleBookings = showAll ? bookings : bookings.slice(0, PREVIEW_COUNT);
  // Las medidas del diseño cuentan 47 pt de barra de estado; aquí se usa la zona real del teléfono
  const top = insets.top - 47;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        {/* Encabezado verde: 270 pt de alto con esquinas inferiores de 28 */}
        <View style={[styles.header, { height: 270 + top }]}>
          <View style={[styles.userRow, { marginTop: 66 + top }]}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initialsOf(profile.full_name)}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.greeting} numberOfLines={1}>
                {firstName ? `Hola, ${firstName}` : 'Hola'}
              </Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>VENDEDOR</Text>
              </View>
            </View>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleSignOut}
              style={styles.logoutButton}
              aria-label="Cerrar sesión"
            >
              <LogOut size={20} color={tokens.colors.surface100} strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <Text style={styles.commissionLabel}>COMISIÓN CONFIRMADA</Text>
          <Text style={styles.commissionAmount}>{formatCOP(stats.confirmedCommission)}</Text>
          {(stats.pendingCommission > 0 || stats.paidCommission > 0) && (
            <View style={styles.pillRow}>
              {stats.paidCommission > 0 && (
                <View style={[styles.pendingPill, styles.paidPill]}>
                  <Text style={[styles.pendingPillText, styles.paidPillText]}>{formatCOP(stats.paidCommission)} pagado</Text>
                </View>
              )}
              {stats.pendingCommission > 0 && (
                <View style={styles.pendingPill}>
                  <Text style={styles.pendingPillText}>+ {formatCOP(stats.pendingCommission)} por confirmar</Text>
                </View>
              )}
            </View>
          )}
        </View>

        <View style={styles.body}>
          {/* Código de vendedor: se monta 16 pt sobre el encabezado */}
          <View style={styles.codeCard}>
            <Text style={styles.codeLabel}>TU CÓDIGO DE VENDEDOR</Text>
            <View style={styles.codeRow}>
              <Text style={styles.codeText} numberOfLines={1} adjustsFontSizeToFit>
                {referralCode || '—'}
              </Text>
              {referralCode ? (
                <TouchableOpacity activeOpacity={0.8} onPress={handleCopy} style={styles.copyButton}>
                  {copied ? (
                    <Check size={20} color={tokens.colors.ink} strokeWidth={2} />
                  ) : (
                    <Copy size={20} color={tokens.colors.ink} strokeWidth={2} />
                  )}
                  <Text style={styles.copyText}>{copied ? 'Copiado' : 'Copiar'}</Text>
                </TouchableOpacity>
              ) : null}
            </View>
            {referralLink ? (
              <>
                <View style={styles.codeDivider} />
                <View style={styles.linkRow}>
                  <LinkIcon size={18} color={tokens.colors.brand} strokeWidth={2} />
                  <Text style={styles.linkText} numberOfLines={1}>
                    {referralLinkLabel}
                  </Text>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={handleShare}
                    style={styles.linkShare}
                    aria-label="Compartir enlace"
                    hitSlop={8}
                  >
                    <ShareIcon size={20} color={tokens.colors.brand} strokeWidth={2} />
                  </TouchableOpacity>
                </View>
              </>
            ) : null}
          </View>

          {/* Métricas */}
          <View style={styles.metricsRow}>
            {[
              { value: stats.total, label: 'Reservas' },
              { value: stats.confirmed, label: 'Confirmadas' },
              { value: stats.pending, label: 'Pendientes' },
            ].map((m) => (
              <View key={m.label} style={styles.metricCard}>
                <Text style={styles.metricNumber}>{m.value}</Text>
                <Text style={styles.metricLabel}>{m.label}</Text>
              </View>
            ))}
          </View>

          {/* Reservas referidas */}
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Reservas referidas</Text>
            {bookings.length > PREVIEW_COUNT && (
              <TouchableOpacity activeOpacity={0.7} onPress={() => setShowAll((v) => !v)} hitSlop={8}>
                <Text style={styles.viewAll}>{showAll ? 'Ver menos' : 'Ver todas'}</Text>
              </TouchableOpacity>
            )}
          </View>

          {loadError && (
            <Text style={styles.errorText}>No pudimos cargar tus reservas. Desliza hacia abajo o vuelve a abrir el panel.</Text>
          )}

          {bookings.length === 0 && !loadError ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Aún no tienes reservas referidas</Text>
              <Text style={styles.emptyText}>
                Comparte tu código o tu enlace: cuando alguien reserve con él, aparecerá aquí con tu comisión.
              </Text>
            </View>
          ) : (
            visibleBookings.map((booking) => {
              const isConfirmed = booking.status === 'confirmed';
              const isPending = booking.status === 'pending';
              const tint = isConfirmed ? tokens.colors.brandTint : isPending ? tokens.colors.goldTint : tokens.colors.coralTint;
              const ink = isConfirmed ? tokens.colors.brandDark : isPending ? GOLD_INK : tokens.colors.coralInk;
              const tourName = booking.tour?.title?.split('·')[0].trim();
              const people = `${booking.people_count} ${booking.people_count === 1 ? 'persona' : 'personas'}`;
              return (
                <View key={booking.id} style={styles.bookingCard}>
                  <View style={[styles.bookingAvatar, { backgroundColor: isPending ? tokens.colors.goldTint : tokens.colors.brandTint }]}>
                    <Text style={styles.bookingAvatarText}>{initialsOf(booking.customer_name)}</Text>
                  </View>
                  <View style={styles.bookingInfo}>
                    <Text style={styles.bookingName} numberOfLines={1}>
                      {booking.customer_name}
                    </Text>
                    <Text style={styles.bookingSub} numberOfLines={1}>
                      {tourName ? `${people} · ${tourName}` : people}
                    </Text>
                  </View>
                  <View style={styles.bookingRight}>
                    <Text style={styles.bookingAmount}>
                      {booking.status === 'cancelled' ? '—' : formatCOP(commissionOf(booking))}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: tint }]}>
                      <Text style={[styles.statusText, { color: ink }]}>
                        {isConfirmed ? 'Confirmada' : isPending ? 'Pendiente' : 'Cancelada'}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>

      <TabBar variant="seller" activeTab="panel" onShare={handleShare} />
    </View>
  );
}

// Medidas de design/app/10-panel-vendedor.svg
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
  },
  centered: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredTitle: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 24,
    lineHeight: 30,
    color: tokens.colors.brandDark,
    textAlign: 'center',
  },
  centeredText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14,
    lineHeight: 21,
    color: tokens.colors.muted,
    textAlign: 'center',
    marginTop: 8,
  },
  scrollContent: {
    paddingBottom: 21,
  },
  header: {
    backgroundColor: tokens.colors.brandDark,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    paddingHorizontal: 24,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tokens.colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 18.7,
    fontWeight: '700',
    color: tokens.colors.surface100,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
    marginTop: 2,
  },
  greeting: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 17,
    lineHeight: 21,
    fontWeight: '600',
    color: tokens.colors.surface100,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    height: 20,
    paddingHorizontal: 10,
    borderRadius: tokens.radii.sm,
    backgroundColor: tokens.colors.accentGold,
    justifyContent: 'center',
    marginTop: 1,
  },
  roleBadgeText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 10,
    fontWeight: '700',
    color: tokens.colors.ink,
  },
  logoutButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(251, 248, 243, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commissionLabel: {
    fontFamily: tokens.typography.interBold,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: tokens.colors.mist,
    marginTop: 27.5,
  },
  commissionAmount: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 46,
    lineHeight: 54,
    color: tokens.colors.surface100,
    marginTop: 2,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  paidPill: {
    backgroundColor: tokens.colors.brandTint,
  },
  paidPillText: {
    color: tokens.colors.brandDark,
  },
  pendingPill: {
    alignSelf: 'flex-start',
    height: 26,
    paddingHorizontal: 10,
    borderRadius: tokens.radii.sm,
    backgroundColor: tokens.colors.goldTint,
    justifyContent: 'center',
    marginTop: 3,
  },
  pendingPillText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 12,
    fontWeight: '600',
    color: GOLD_INK,
  },
  body: {
    paddingHorizontal: 24,
  },
  codeCard: {
    marginTop: -16,
    height: 148,
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    paddingHorizontal: 17,
    paddingTop: 18.5,
  },
  codeLabel: {
    fontFamily: tokens.typography.interBold,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: tokens.colors.muted,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 40,
    marginTop: 7,
  },
  codeText: {
    flex: 1,
    fontFamily: tokens.typography.interBold,
    fontSize: 27,
    fontWeight: '700',
    letterSpacing: 3,
    color: tokens.colors.brandDark,
    marginRight: 12,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingLeft: 13.5,
    paddingRight: 14,
    borderRadius: 20,
    backgroundColor: tokens.colors.surface200,
  },
  copyText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13.5,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  codeDivider: {
    height: 1,
    backgroundColor: tokens.colors.surface200,
    marginTop: 11.5,
    marginRight: 0.5,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
    marginTop: 12,
  },
  linkText: {
    flex: 1,
    fontFamily: tokens.typography.interMedium,
    fontSize: 13.5,
    fontWeight: '500',
    color: tokens.colors.ink,
    marginLeft: 8,
  },
  linkShare: {
    marginLeft: 8,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  metricCard: {
    flex: 1,
    height: 66,
    borderRadius: tokens.radii.md,
    backgroundColor: tokens.colors.surface200,
    paddingHorizontal: 16,
    paddingTop: 11.5,
  },
  metricNumber: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 26,
    lineHeight: 32,
    color: tokens.colors.brandDark,
  },
  metricLabel: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    color: tokens.colors.muted,
    marginTop: 1,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 16,
    marginBottom: 13,
  },
  listTitle: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  viewAll: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13,
    fontWeight: '600',
    color: tokens.colors.brand,
  },
  errorText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.coralInk,
    marginBottom: 10,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 16,
  },
  emptyTitle: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14.5,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  emptyText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 13,
    lineHeight: 18,
    color: tokens.colors.muted,
    marginTop: 4,
  },
  bookingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 62,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    paddingLeft: 11,
    paddingRight: 13,
    marginBottom: 8,
  },
  bookingAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookingAvatarText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 13,
    fontWeight: '700',
    color: tokens.colors.brandDark,
  },
  bookingInfo: {
    flex: 1,
    marginLeft: 10,
    marginRight: 8,
  },
  bookingName: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14.5,
    lineHeight: 18,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  bookingSub: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    lineHeight: 16,
    color: tokens.colors.muted,
    marginTop: 3,
  },
  bookingRight: {
    alignItems: 'flex-end',
  },
  bookingAmount: {
    fontFamily: tokens.typography.interBold,
    fontSize: 14.5,
    lineHeight: 18,
    fontWeight: '700',
    color: tokens.colors.ink,
  },
  statusBadge: {
    height: 22,
    paddingHorizontal: 10,
    borderRadius: tokens.radii.sm,
    justifyContent: 'center',
    marginTop: 4,
  },
  statusText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 11,
    fontWeight: '600',
  },
});
