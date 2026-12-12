import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, SlidersHorizontal, User } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { supabase } from '../lib/supabase';
import type { Tour, Profile, TourCategory } from '../lib/types';
import TourCard from '../components/TourCard';
import Chip from '../components/Chip';
import TabBar from '../components/TabBar';
import { markWelcomeHandled, shouldShowWelcome } from '../lib/welcome';
import { attachOffers, loadLiveOffers } from '../lib/offers';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'todos' | TourCategory>('todos');
  // Mientras se revisa si hay sesión (solo la primera vez), no se dibuja el inicio para que no parpadee
  const [checkingWelcome, setCheckingWelcome] = useState(shouldShowWelcome());

  // Carga de sesión y perfil
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      // Sin sesión, la primera vez que se abre la app va a la bienvenida (A1)
      if (shouldShowWelcome()) {
        markWelcomeHandled();
        if (!data.session?.user) {
          router.replace('/bienvenida');
          return;
        }
        setCheckingWelcome(false);
      }
      if (data.session?.user) {
        supabase
          .from('profiles')
          .select('*')
          .eq('id', data.session.user.id)
          .maybeSingle()
          .then(({ data: prof }) => {
            if (prof) setProfile(prof as Profile);
          });
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle()
          .then(({ data: prof }) => {
            if (prof) setProfile(prof as Profile);
          });
      } else {
        setProfile(null);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  // Carga de tours (si falla se muestra un aviso con "Reintentar", nunca tours de ejemplo)
  useEffect(() => {
    setLoading(true);
    setLoadError(false);
    supabase
      .from('tours')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setLoadError(true);
          setTours([]);
        } else {
          const loaded = (data ?? []) as Tour[];
          setTours(loaded);
          // Las ofertas llegan aparte; si fallan, los tours se ven con su precio normal
          loadLiveOffers(supabase).then((offers) => {
            if (offers.length) setTours(attachOffers(loaded, offers));
          });
        }
        setLoading(false);
      });
  }, [reloadKey]);

  const offerTours = useMemo(
    () => (selectedCategory === 'todos' ? tours.filter((t) => t.offer?.featured) : []),
    [tours, selectedCategory]
  );

  const filteredTours = useMemo(() => {
    return tours.filter((t) => {
      const matchesCategory =
        selectedCategory === 'todos' || t.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.location.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [tours, selectedCategory, searchQuery]);

  const initials = useMemo(() => {
    if (!profile?.full_name?.trim()) return null;
    const parts = profile.full_name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }, [profile]);

  // Sin sesión no hay nombre: el saludo queda genérico y el avatar lleva a iniciar sesión
  const firstName = profile?.full_name?.trim().split(' ')[0];
  const greeting = firstName ? `Hola, ${firstName}` : 'Hola, viajero';

  if (checkingWelcome) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: tokens.colors.surface100 }}>
        <ActivityIndicator size="large" color={tokens.colors.brand} />
      </View>
    );
  }

  return (
    <View style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 16 }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Cabecera y Avatar */}
          <View style={styles.headerRow}>
            <View style={styles.greetingCol}>
              <Text style={styles.greeting}>{greeting}</Text>
              <Text style={styles.headerTitle}>¿A dónde viajamos hoy?</Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push(profile ? (profile.role === 'seller' ? '/panel-vendedor' : '/perfil') : '/iniciar-sesion')}
              style={styles.avatarButton}
              aria-label={profile ? 'Mi cuenta' : 'Iniciar sesión'}
            >
              <View style={styles.avatar}>
                {initials ? (
                  <Text style={styles.avatarText}>{initials}</Text>
                ) : (
                  <User size={22} color={tokens.colors.surface100} strokeWidth={2} />
                )}
              </View>
            </TouchableOpacity>
          </View>

          {/* Barra de búsqueda con filtros */}
          <View style={styles.searchInputContainer}>
            <Search size={20} color={tokens.colors.muted} strokeWidth={2} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar tours o destinos"
              placeholderTextColor={tokens.colors.faint}
              style={styles.searchInput}
            />

            {/* Los filtros completos (región, presupuesto, 360°, orden) están en Explorar */}
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.filtersBtn}
              onPress={() =>
                router.push({
                  pathname: '/explorar',
                  params: {
                    ...(searchQuery.trim() ? { q: searchQuery.trim() } : {}),
                    ...(selectedCategory !== 'todos' ? { categoria: selectedCategory } : {}),
                  },
                })
              }
              aria-label="Más filtros"
            >
              <SlidersHorizontal size={18} color={tokens.colors.ink} strokeWidth={2} />
            </TouchableOpacity>
          </View>

          {/* Chips de categorías */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            <Chip
              active={selectedCategory === 'todos'}
              onPress={() => setSelectedCategory('todos')}
              style={styles.chipMargin}
            >
              Todos
            </Chip>
            <Chip
              active={selectedCategory === 'playa'}
              onPress={() => setSelectedCategory('playa')}
              style={styles.chipMargin}
            >
              Playa
            </Chip>
            <Chip
              active={selectedCategory === 'isla'}
              onPress={() => setSelectedCategory('isla')}
              style={styles.chipMargin}
            >
              Isla
            </Chip>
            <Chip
              active={selectedCategory === 'montana'}
              onPress={() => setSelectedCategory('montana')}
              style={styles.chipMargin}
            >
              Montaña
            </Chip>
          </ScrollView>

          {/* Lista de tours */}
          {loading ? (
            <ActivityIndicator
              size="large"
              color={tokens.colors.brand}
              style={{ marginTop: 40 }}
            />
          ) : loadError ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No pudimos cargar los tours. Revisa tu conexión.</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setReloadKey((k) => k + 1)}
                style={styles.retryBtn}
              >
                <Text style={styles.retryText}>Reintentar</Text>
              </TouchableOpacity>
            </View>
          ) : filteredTours.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                {tours.length === 0 ? 'Todavía no hay tours publicados.' : 'No encontramos tours con esa búsqueda.'}
              </Text>
            </View>
          ) : (
            <View style={styles.toursList}>
              {/* Ofertas vigentes marcadas para el Inicio */}
              {offerTours.length > 0 && (
                <View style={styles.offersBlock}>
                  <Text style={styles.offersEyebrow}>OFERTAS</Text>
                  {offerTours.map((tour) => (
                    <TourCard key={`oferta-${tour.id}`} tour={tour} variant="compact" />
                  ))}
                </View>
              )}

              {/* Primer tour destacado */}
              <TourCard tour={filteredTours[0]} variant="featured" />

              {/* Siguientes tours en formato compacto */}
              {filteredTours.slice(1).map((tour) => (
                <TourCard key={tour.id} tour={tour} variant="compact" />
              ))}
            </View>
          )}
        </ScrollView>

        {/* TabBar fijo inferior */}
        <TabBar activeTab="inicio" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  offersBlock: {
    gap: 8,
    marginBottom: 8,
  },
  offersEyebrow: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 1.2,
    color: tokens.colors.coralInk,
  },
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  greetingCol: {
    flex: 1,
  },
  greeting: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 14,
    lineHeight: 17,
    color: tokens.colors.muted,
    marginBottom: 4,
  },
  headerTitle: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 24,
    lineHeight: 30,
    color: tokens.colors.brandDark,
  },
  avatarButton: {
    marginLeft: 12,
    marginTop: 7,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tokens.colors.brandDark,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontFamily: tokens.typography.interBold,
    fontSize: 18.7,
    fontWeight: '700',
    color: tokens.colors.surface100,
  },
  // Caja de 342×52 con el botón de filtros (36×36, radio 12) dentro, como en el SVG
  searchInputContainer: {
    height: 52,
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 15,
    paddingRight: 7,
    gap: 10,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontFamily: tokens.typography.interRegular,
    fontSize: 15,
    color: tokens.colors.ink,
  },
  filtersBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: tokens.colors.surface200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipsRow: {
    paddingBottom: 16,
    gap: 8,
  },
  chipMargin: {
    marginRight: 0,
  },
  toursList: {
    width: '100%',
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: tokens.typography.interRegular,
    fontSize: 14,
    color: tokens.colors.muted,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 16,
    paddingHorizontal: 16,
    height: 40,
    borderRadius: 20,
    backgroundColor: tokens.colors.surface200,
    justifyContent: 'center',
  },
  retryText: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 14,
    color: tokens.colors.ink,
  },
});
