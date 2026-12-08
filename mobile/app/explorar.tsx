import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Search, X } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import { supabase } from '../lib/supabase';
import type { Tour, TourCategory } from '../lib/types';
import TourCard from '../components/TourCard';
import TabBar from '../components/TabBar';
import Chip from '../components/Chip';
import Button from '../components/Button';
import ScreenHeader from '../components/ScreenHeader';

// Explorar: a diferencia del Inicio (A5: saludo, destacado y lista corta), aquí se busca y se filtra
// todo el catálogo. Sin diseño propio: usa la caja de búsqueda, los chips y las tarjetas compactas de A5.
type Sort = 'recientes' | 'precio' | 'calificacion';
const SORTS: { key: Sort; label: string }[] = [
  { key: 'recientes', label: 'Más recientes' },
  { key: 'precio', label: 'Menor precio' },
  { key: 'calificacion', label: 'Mejor calificados' },
];
const CATEGORIES: { key: 'todos' | TourCategory; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'playa', label: 'Playa' },
  { key: 'isla', label: 'Islas' },
  { key: 'montana', label: 'Montaña' },
];
type Budget = 'todos' | 'hasta200' | '200a500' | 'mas500';
const BUDGETS: { key: Budget; label: string; test: (p: number) => boolean }[] = [
  { key: 'todos', label: 'Cualquier precio', test: () => true },
  { key: 'hasta200', label: 'Hasta $200.000', test: (p) => p <= 200000 },
  { key: '200a500', label: '$200.000 – $500.000', test: (p) => p > 200000 && p <= 500000 },
  { key: 'mas500', label: 'Más de $500.000', test: (p) => p > 500000 },
];

// "Playa y selva, Magdalena" → "Magdalena"
const regionOf = (location: string) => (location.includes(',') ? location.split(',').pop()!.trim() : location.trim());
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

export default function ExplorarScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string; categoria?: string }>();
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [query, setQuery] = useState(params.q ?? '');
  const [category, setCategory] = useState<'todos' | TourCategory>(
    CATEGORIES.some((c) => c.key === params.categoria) ? (params.categoria as TourCategory) : 'todos'
  );
  const [region, setRegion] = useState<string | null>(null);
  const [budget, setBudget] = useState<Budget>('todos');
  const [only360, setOnly360] = useState(false);
  const [sort, setSort] = useState<Sort>('recientes');

  useEffect(() => {
    let cancelled = false;
    supabase
      .from('tours')
      .select('*')
      .eq('active', true)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        setLoadError(Boolean(error));
        setTours(error ? [] : ((data ?? []) as Tour[]));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const regions = useMemo(() => Array.from(new Set(tours.map((t) => regionOf(t.location)))).sort(), [tours]);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    const budgetTest = BUDGETS.find((b) => b.key === budget)!.test;
    const list = tours.filter(
      (t) =>
        (category === 'todos' || t.category === category) &&
        (!region || regionOf(t.location) === region) &&
        budgetTest(t.price_cop) &&
        (!only360 || Boolean(t.video_360_url)) &&
        (!q || normalize(`${t.title} ${t.location} ${t.description ?? ''}`).includes(q))
    );
    if (sort === 'precio') return [...list].sort((a, b) => a.price_cop - b.price_cop);
    if (sort === 'calificacion') return [...list].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    return list;
  }, [tours, query, category, region, budget, only360, sort]);

  const hasFilters = query.trim() !== '' || category !== 'todos' || region !== null || budget !== 'todos' || only360;
  const clearFilters = () => {
    setQuery('');
    setCategory('todos');
    setRegion(null);
    setBudget('todos');
    setOnly360(false);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 17 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <ScreenHeader title="Explorar" />

        <View style={styles.searchBox}>
          <Search size={20} color={tokens.colors.muted} strokeWidth={2} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Destino, actividad o región"
            placeholderTextColor={tokens.colors.faint}
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={8} aria-label="Borrar búsqueda">
              <X size={18} color={tokens.colors.muted} strokeWidth={2} />
            </TouchableOpacity>
          ) : null}
        </View>

        <Text style={styles.label}>Tipo de viaje</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rowScroll} contentContainerStyle={styles.row}>
          {CATEGORIES.map((c) => (
            <Chip key={c.key} active={category === c.key} onPress={() => setCategory(c.key)}>
              {c.label}
            </Chip>
          ))}
          <Chip active={only360} onPress={() => setOnly360((v) => !v)}>
            Con video 360°
          </Chip>
        </ScrollView>

        {regions.length > 1 && (
          <>
            <Text style={styles.label}>Región</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rowScroll} contentContainerStyle={styles.row}>
              <Chip active={region === null} onPress={() => setRegion(null)}>
                Todas
              </Chip>
              {regions.map((r) => (
                <Chip key={r} active={region === r} onPress={() => setRegion(region === r ? null : r)}>
                  {r}
                </Chip>
              ))}
            </ScrollView>
          </>
        )}

        <Text style={styles.label}>Presupuesto por persona</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rowScroll} contentContainerStyle={styles.row}>
          {BUDGETS.map((b) => (
            <Chip key={b.key} active={budget === b.key} onPress={() => setBudget(b.key)}>
              {b.label}
            </Chip>
          ))}
        </ScrollView>

        <View style={styles.resultsHeader}>
          <Text style={styles.resultsCount}>
            {loading ? 'Buscando…' : `${results.length} ${results.length === 1 ? 'tour' : 'tours'}`}
          </Text>
          {hasFilters && (
            <TouchableOpacity onPress={clearFilters} hitSlop={8}>
              <Text style={styles.clear}>Quitar filtros</Text>
            </TouchableOpacity>
          )}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rowScroll} contentContainerStyle={styles.row}>
          {SORTS.map((s) => (
            <Chip key={s.key} active={sort === s.key} onPress={() => setSort(s.key)}>
              {s.label}
            </Chip>
          ))}
        </ScrollView>

        {loading ? (
          <ActivityIndicator size="large" color={tokens.colors.brand} style={{ marginTop: 24 }} />
        ) : loadError ? (
          <View style={styles.messageCard}>
            <Text style={styles.messageTitle}>No pudimos cargar los tours</Text>
            <Text style={styles.messageText}>Revisa tu conexión e intenta de nuevo.</Text>
            <Button
              variant="primary"
              fullWidth
              onPress={() => {
                setLoading(true);
                setReloadKey((k) => k + 1);
              }}
              style={{ height: 52, marginTop: 16 }}
            >
              Reintentar
            </Button>
          </View>
        ) : results.length === 0 ? (
          <View style={styles.messageCard}>
            <Text style={styles.messageTitle}>No hay tours con esos filtros</Text>
            <Text style={styles.messageText}>Prueba con otra búsqueda o quita algún filtro.</Text>
          </View>
        ) : (
          results.map((t) => <TourCard key={t.id} tour={t} variant="compact" />)
        )}
      </ScrollView>
      <TabBar activeTab="explorar" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: tokens.colors.surface100 },
  scroll: { paddingHorizontal: 24, paddingBottom: 24 },
  searchBox: {
    height: 52,
    backgroundColor: '#FFFFFF',
    borderRadius: tokens.radii.md,
    borderWidth: 1,
    borderColor: tokens.colors.sand,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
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
  label: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: tokens.colors.muted,
    marginBottom: 8,
  },
  // Las filas de chips llegan hasta el borde de la pantalla y se desplazan de lado
  rowScroll: { marginHorizontal: -24 },
  row: { gap: 8, paddingBottom: 16, paddingHorizontal: 24 },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 8,
    marginBottom: 8,
  },
  resultsCount: {
    fontFamily: tokens.typography.frauncesSemiBold,
    fontSize: 20,
    lineHeight: 26,
    color: tokens.colors.brandDark,
  },
  clear: {
    fontFamily: tokens.typography.interSemiBold,
    fontSize: 13,
    fontWeight: '600',
    color: tokens.colors.brand,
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
});
