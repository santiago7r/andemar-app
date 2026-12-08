import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Search, SlidersHorizontal } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { supabase } from '../lib/supabase';
import type { Tour, Profile, TourCategory } from '../lib/types';
import TourCard from '../components/TourCard';
import Chip from '../components/Chip';
import TabBar from '../components/TabBar';
import { markWelcomeHandled, shouldShowWelcome } from '../lib/welcome';

export default function HomeScreen() {
  const router = useRouter();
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

  // Carga de tours
  useEffect(() => {
    supabase
      .from('tours')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          setTours(data as Tour[]);
        } else {
          // Datos iniciales de demostración si la base remota está en pausa
          setTours([
            {
              id: 'tour-1',
              slug: 'parque-tayrona',
              title: 'Parque Tayrona · 3 días',
              category: 'playa',
              location: 'Playa y selva, Magdalena',
              price_cop: 450000,
              rating: 4.9,
              cover_color: '#0E7C90',
              video_360_url: 'https://example.com/tayrona-360.mp4',
              includes: ['Transporte ida y vuelta', 'Alojamiento 2 noches', 'Guía local'],
              description: 'Recorre senderos entre selva y mar, acampa bajo las palmeras.',
              commission_pct: 10,
              active: true,
              created_at: new Date().toISOString(),
            },
            {
              id: 'tour-2',
              slug: 'valle-del-cocora',
              title: 'Valle de Cocora · trekking',
              category: 'montana',
              location: 'Montaña, Eje Cafetero',
              price_cop: 95000,
              rating: 4.8,
              cover_color: '#1B4D3E',
              video_360_url: 'https://example.com/cocora-360.mp4',
              includes: ['Caminata ecológica', 'Almuerzo típico', 'Seguro de asistencia'],
              description: 'Camina entre las palmas de cera más altas del mundo.',
              commission_pct: 10,
              active: true,
              created_at: new Date().toISOString(),
            },
            {
              id: 'tour-3',
              slug: 'islas-del-rosario',
              title: 'Islas del Rosario · día completo',
              category: 'isla',
              location: 'Isla, Cartagena',
              price_cop: 180000,
              rating: 4.8,
              cover_color: '#0E7C90',
              video_360_url: 'https://example.com/rosario-360.mp4',
              includes: ['Lancha rápida ida y vuelta', 'Snorkel guiado', 'Almuerzo caribeño'],
              description: 'Aguas cristalinas y corales a 45 minutos de Cartagena.',
              commission_pct: 12,
              active: true,
              created_at: new Date().toISOString(),
            },
          ]);
        }
        setLoading(false);
      });
  }, []);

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
    if (!profile?.full_name) return 'CR';
    const parts = profile.full_name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }, [profile]);

  const greetingName = profile?.full_name ? profile.full_name.split(' ')[0] : 'Camila';

  if (checkingWelcome) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: tokens.colors.surface100 }}>
        <ActivityIndicator size="large" color={tokens.colors.brand} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Cabecera y Avatar */}
          <View style={styles.headerRow}>
            <View style={styles.greetingCol}>
              <Text style={styles.greeting}>Hola, {greetingName}</Text>
              <Text style={styles.headerTitle}>¿A dónde viajamos hoy?</Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => router.push(profile ? '/panel-vendedor' : '/iniciar-sesion')}
              style={styles.avatarButton}
              aria-label="Perfil de usuario"
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Barra de búsqueda con filtros */}
          <View style={styles.searchRow}>
            <View style={styles.searchInputContainer}>
              <Search size={18} color={tokens.colors.faint} strokeWidth={1.9} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Buscar tours o destinos"
                placeholderTextColor={tokens.colors.faint}
                style={styles.searchInput}
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.filtersBtn}
              onPress={() => setSelectedCategory('todos')}
            >
              <SlidersHorizontal size={18} color={tokens.colors.ink} strokeWidth={1.9} />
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
          ) : filteredTours.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No encontramos tours en esta categoría.</Text>
            </View>
          ) : (
            <View style={styles.toursList}>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  greetingCol: {
    flex: 1,
  },
  greeting: {
    fontFamily: tokens.typography.interMedium,
    fontSize: 14,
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
    fontSize: 17,
    fontWeight: '700',
    color: tokens.colors.surface100,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  searchInputContainer: {
    flex: 1,
    height: 50,
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontFamily: tokens.typography.interRegular,
    fontSize: 15,
    color: tokens.colors.ink,
  },
  filtersBtn: {
    width: 50,
    height: 50,
    borderRadius: tokens.radii.md,
    backgroundColor: tokens.colors.surface200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipsRow: {
    paddingBottom: 20,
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
  },
});
