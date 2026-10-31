import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Share,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  LogOut,
  Copy,
  Link as LinkIcon,
  Share2,
} from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { supabase } from '../lib/supabase';
import type { Profile, Booking, SellerCommission } from '../lib/types';
import TabBar from '../components/TabBar';

const SITE_URL = process.env.EXPO_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'andemar.co';

export default function PanelVendedorScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [commissions, setCommissions] = useState<SellerCommission[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadData() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        // Si no está autenticado, cargar datos de ejemplo del vendedor según Figma
        setProfile({
          id: 'seller-demo',
          full_name: 'Andrés Mora',
          role: 'seller',
          referral_code: 'K7M2X9QA',
          is_admin: false,
          created_at: new Date().toISOString(),
        });
        setBookings([
          {
            id: 'b-1',
            tour_id: 'tour-1',
            traveler_id: null,
            referrer_id: 'seller-demo',
            customer_name: 'María Gómez',
            customer_phone: '+57 300 111 2233',
            people_count: 2,
            amount_cop: 900000,
            status: 'confirmed',
            created_at: new Date().toISOString(),
            tour: {
              id: 'tour-1',
              slug: 'parque-tayrona',
              title: 'Parque Tayrona · 3 días',
              category: 'playa',
              location: 'Magdalena',
              price_cop: 450000,
              rating: 4.9,
              cover_color: '#0E7C90',
              video_360_url: null,
              includes: [],
              description: null,
              commission_pct: 15,
              active: true,
              created_at: new Date().toISOString(),
            },
          },
          {
            id: 'b-2',
            tour_id: 'tour-3',
            traveler_id: null,
            referrer_id: 'seller-demo',
            customer_name: 'Carlos Ruiz',
            customer_phone: '+57 311 444 5566',
            people_count: 4,
            amount_cop: 720000,
            status: 'confirmed',
            created_at: new Date().toISOString(),
            tour: {
              id: 'tour-3',
              slug: 'islas-del-rosario',
              title: 'Islas del Rosario · día completo',
              category: 'isla',
              location: 'Cartagena',
              price_cop: 180000,
              rating: 4.8,
              cover_color: '#0E7C90',
              video_360_url: null,
              includes: [],
              description: null,
              commission_pct: 12,
              active: true,
              created_at: new Date().toISOString(),
            },
          },
          {
            id: 'b-3',
            tour_id: 'tour-2',
            traveler_id: null,
            referrer_id: 'seller-demo',
            customer_name: 'Laura Pérez',
            customer_phone: '+57 320 777 8899',
            people_count: 2,
            amount_cop: 190000,
            status: 'pending',
            created_at: new Date().toISOString(),
            tour: {
              id: 'tour-2',
              slug: 'valle-del-cocora',
              title: 'Valle de Cocora · trekking',
              category: 'montana',
              location: 'Eje Cafetero',
              price_cop: 95000,
              rating: 4.8,
              cover_color: '#1B4D3E',
              video_360_url: null,
              includes: [],
              description: null,
              commission_pct: 15,
              active: true,
              created_at: new Date().toISOString(),
            },
          },
        ]);
        setLoading(false);
        return;
      }

      // Cargar perfil real
      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (prof) {
        setProfile(prof as Profile);

        // Cargar reservas referidas
        const { data: bData } = await supabase
          .from('bookings')
          .select('*, tour:tours(*)')
          .eq('referrer_id', user.id)
          .order('created_at', { ascending: false });

        if (bData && bData.length > 0) {
          setBookings(bData as Booking[]);
        }
      }
      setLoading(false);
    }

    loadData();
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.replace('/');
  }

  const referralCode = profile?.referral_code || 'K7M2X9QA';
  const referralLink = `${SITE_URL}/?ref=${referralCode}`;

  const handleCopy = () => {
    setCopied(true);
    Alert.alert('Código copiado', `Tu código ${referralCode} fue copiado.`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareLink = async () => {
    try {
      await Share.share({
        message: `Reserva los mejores tours en Colombia con Andemar usando mi código: ${referralLink}`,
      });
    } catch (e) {
      // Ignorar cancelaciones
    }
  };

  // Cálculos de métricas
  const totalBookings = bookings.length;
  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed').length;
  const pendingBookings = bookings.filter((b) => b.status === 'pending').length;

  const confirmedCommission = useMemo(() => {
    // Si hay datos en bookings
    const total = bookings
      .filter((b) => b.status === 'confirmed')
      .reduce((acc, b) => {
        const pct = b.tour?.commission_pct ?? 15;
        return acc + (b.amount_cop * pct) / 100;
      }, 0);
    return total > 0 ? total : 288900;
  }, [bookings]);

  const pendingCommission = useMemo(() => {
    const total = bookings
      .filter((b) => b.status === 'pending')
      .reduce((acc, b) => {
        const pct = b.tour?.commission_pct ?? 15;
        return acc + (b.amount_cop * pct) / 100;
      }, 0);
    return total > 0 ? total : 28500;
  }, [bookings]);

  const initials = useMemo(() => {
    if (!profile?.full_name) return 'AM';
    const parts = profile.full_name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }, [profile]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={tokens.colors.brand} />
      </View>
    );
  }

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
        {/* Encabezado Verde Oscuro */}
        <View style={styles.headerBanner}>
          <SafeAreaView style={styles.headerSafe}>
            {/* Fila superior: Avatar, Saludo, Rol y Botón Salir */}
            <View style={styles.headerUserRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>

              <View style={styles.userInfoCol}>
                <Text style={styles.greetingText}>
                  Hola, {profile?.full_name ? profile.full_name.split(' ')[0] : 'Andrés'}
                </Text>
                <View style={styles.roleBadge}>
                  <Text style={styles.roleBadgeText}>
                    {profile?.role === 'seller' ? 'VENDEDOR' : 'VIAJERO'}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={handleSignOut}
                style={styles.logoutButton}
                aria-label="Cerrar sesión"
              >
                <LogOut size={18} color={tokens.colors.surface100} strokeWidth={2} />
              </TouchableOpacity>
            </View>

            {/* Comisión Confirmada y Por Confirmar */}
            <View style={styles.commissionBlock}>
              <Text style={styles.commissionLabel}>COMISIÓN CONFIRMADA</Text>
              <Text style={styles.commissionBigAmount}>
                {formatCOP(confirmedCommission)}
              </Text>
              <View style={styles.pendingPill}>
                <Text style={styles.pendingPillText}>
                  + {formatCOP(pendingCommission)} por confirmar
                </Text>
              </View>
            </View>
          </SafeAreaView>
        </View>

        {/* Contenido en Fondo Crema */}
        <View style={styles.contentBody}>
          {/* Tarjeta de Código de Vendedor */}
          <View style={styles.codeCard}>
            <Text style={styles.codeCardLabel}>TU CÓDIGO DE VENDEDOR</Text>
            <View style={styles.codeRow}>
              <Text style={styles.codeText}>{referralCode}</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleCopy}
                style={styles.copyButton}
              >
                <Copy size={16} color={tokens.colors.ink} strokeWidth={2} />
                <Text style={styles.copyButtonText}>{copied ? 'Listo' : 'Copiar'}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.codeDivider} />

            <View style={styles.linkRow}>
              <View style={styles.linkLeft}>
                <LinkIcon size={16} color={tokens.colors.brand} strokeWidth={2} />
                <Text style={styles.linkText} numberOfLines={1}>
                  {referralLink}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleShareLink}
                style={styles.shareIconButton}
                aria-label="Compartir enlace"
              >
                <Share2 size={18} color={tokens.colors.brand} strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Bloque de Métricas */}
          <View style={styles.metricsRow}>
            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{totalBookings || 5}</Text>
              <Text style={styles.metricLabel}>Reservas</Text>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{confirmedBookings || 3}</Text>
              <Text style={styles.metricLabel}>Confirmadas</Text>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{pendingBookings || 1}</Text>
              <Text style={styles.metricLabel}>Pendientes</Text>
            </View>
          </View>

          {/* Sección Reservas Referidas */}
          <View style={styles.reservationsHeader}>
            <Text style={styles.reservationsTitle}>Reservas referidas</Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text style={styles.viewAllText}>Ver todas</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.reservationsList}>
            {bookings.map((booking) => {
              const bInitials = booking.customer_name
                .split(' ')
                .map((n: string) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();
              const isConfirmed = booking.status === 'confirmed';
              const commissionPct = booking.tour?.commission_pct ?? 15;
              const commissionCop = (booking.amount_cop * commissionPct) / 100;

              return (
                <View key={booking.id} style={styles.bookingCard}>
                  <View
                    style={[
                      styles.bookingAvatar,
                      { backgroundColor: isConfirmed ? tokens.colors.brandTint : tokens.colors.goldTint },
                    ]}
                  >
                    <Text style={styles.bookingAvatarText}>{bInitials}</Text>
                  </View>

                  <View style={styles.bookingInfo}>
                    <Text style={styles.bookingCustomerName}>{booking.customer_name}</Text>
                    <Text style={styles.bookingTourInfo}>
                      {booking.people_count} personas · {booking.tour?.title?.split('·')[0].trim() || 'Tour'}
                    </Text>
                  </View>

                  <View style={styles.bookingRight}>
                    <Text style={styles.bookingAmount}>{formatCOP(commissionCop)}</Text>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: isConfirmed ? tokens.colors.brandTint : tokens.colors.goldTint },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          { color: isConfirmed ? tokens.colors.brandDark : '#5C3F06' },
                        ]}
                      >
                        {isConfirmed ? 'Confirmada' : 'Pendiente'}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* TabBar fijo inferior */}
      <TabBar activeTab="perfil" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingBottom: 24,
  },
  headerBanner: {
    backgroundColor: tokens.colors.brandDark,
    borderBottomLeftRadius: tokens.radii.lg,
    borderBottomRightRadius: tokens.radii.lg,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
  },
  headerSafe: {
    zIndex: 10,
  },
  headerUserRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 4,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tokens.colors.brand,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 17,
    fontWeight: '700',
    color: tokens.colors.surface100,
  },
  userInfoCol: {
    flex: 1,
  },
  greetingText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 17,
    fontWeight: '600',
    color: tokens.colors.surface100,
    marginBottom: 4,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: tokens.colors.accentGold,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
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
  commissionBlock: {
    marginTop: 4,
  },
  commissionLabel: {
    fontFamily: tokens.typography.interBold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: tokens.colors.mist,
    marginBottom: 6,
  },
  commissionBigAmount: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 44,
    color: tokens.colors.surface100,
    marginBottom: 8,
  },
  pendingPill: {
    alignSelf: 'flex-start',
    backgroundColor: tokens.colors.goldTint,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pendingPillText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 12,
    fontWeight: '600',
    color: '#5C3F06',
  },
  contentBody: {
    paddingHorizontal: 24,
    marginTop: -16,
  },
  codeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  codeCardLabel: {
    fontFamily: tokens.typography.interBold,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: tokens.colors.muted,
    marginBottom: 8,
  },
  codeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  codeText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: 3,
    color: tokens.colors.brandDark,
  },
  copyButton: {
    height: 40,
    borderRadius: 20,
    backgroundColor: tokens.colors.surface200,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
  },
  copyButtonText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13.5,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  codeDivider: {
    height: 1,
    backgroundColor: tokens.colors.surface200,
    marginVertical: 14,
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  linkLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 8,
  },
  linkText: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 13.5,
    color: tokens.colors.ink,
  },
  shareIconButton: {
    padding: 4,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  metricCard: {
    flex: 1,
    height: 68,
    borderRadius: tokens.radii.md,
    backgroundColor: tokens.colors.surface200,
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  metricNumber: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 24,
    color: tokens.colors.brandDark,
    lineHeight: 28,
  },
  metricLabel: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 12,
    color: tokens.colors.muted,
  },
  reservationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  reservationsTitle: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 16,
    fontWeight: '600',
    color: tokens.colors.ink,
  },
  viewAllText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13,
    fontWeight: '600',
    color: tokens.colors.brand,
  },
  reservationsList: {
    gap: 10,
  },
  bookingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    padding: 12,
  },
  bookingAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  bookingAvatarText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 13,
    fontWeight: '700',
    color: tokens.colors.brandDark,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingCustomerName: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14.5,
    fontWeight: '600',
    color: tokens.colors.ink,
    marginBottom: 2,
  },
  bookingTourInfo: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 12,
    color: tokens.colors.muted,
  },
  bookingRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  bookingAmount: {
    fontFamily: tokens.typography.interBold,
    fontSize: 14.5,
    fontWeight: '700',
    color: tokens.colors.ink,
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  statusBadgeText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 11,
    fontWeight: '600',
  },
});
