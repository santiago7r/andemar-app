import React, { useState } from 'react';
import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { User, Mail, Lock, Shield, Compass } from 'lucide-react-native';
import { tokens } from '../lib/tokens';
import Button from '../components/Button';
import Input from '../components/Input';
import Chip from '../components/Chip';
import Badge360 from '../components/Badge360';
import Badge from '../components/Badge';
import TourCard from '../components/TourCard';
import TabBar, { TabKey } from '../components/TabBar';
import Logo from '../components/Logo';
import { Tour } from '../lib/types';

const sampleTours: Tour[] = [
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
];

export default function DevComponentesScreen() {
  const [activeChip, setActiveChip] = useState('todos');
  const [activeTab, setActiveTab] = useState<TabKey>('inicio');
  const [email, setEmail] = useState('camila@correo.com');
  const [password, setPassword] = useState('123456');

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Logo size="normal" />
          <Text style={styles.title}>Componentes Móviles</Text>
          <Text style={styles.subtitle}>
            Prueba de tokens, botones, campos, tarjetas y barra inferior según Figma.
          </Text>
        </View>

        {/* Botones */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Botones</Text>
          <View style={styles.rowWrap}>
            <Button variant="primary" style={styles.buttonSpacing}>
              Reservar ahora
            </Button>
            <Button
              variant="secondary"
              icon={<Compass size={18} color={tokens.colors.ink} strokeWidth={2} />}
              style={styles.buttonSpacing}
            >
              Ver en 360°
            </Button>
            <Button variant="outline" style={styles.buttonSpacing}>
              Crear cuenta
            </Button>
            <Button variant="soft" style={styles.buttonSpacing}>
              Copiar
            </Button>
          </View>
        </View>

        {/* Chips e Insignias */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Chips e Insignias</Text>
          <View style={styles.chipRow}>
            {['todos', 'playa', 'isla', 'montana'].map((c) => (
              <Chip
                key={c}
                active={activeChip === c}
                onPress={() => setActiveChip(c)}
                style={{ marginRight: 8 }}
              >
                {c.charAt(0).toUpperCase() + c.slice(1)}
              </Chip>
            ))}
          </View>

          <View style={[styles.rowWrap, { marginTop: 12 }]}>
            <Badge360 style={{ marginRight: 8, marginBottom: 8 }} />
            <Badge variant="category" style={{ marginRight: 8, marginBottom: 8 }}>
              PLAYA
            </Badge>
            <Badge variant="confirmed" style={{ marginRight: 8, marginBottom: 8 }}>
              Confirmada
            </Badge>
            <Badge variant="pending" style={{ marginRight: 8, marginBottom: 8 }}>
              Pendiente
            </Badge>
            <Badge variant="cancelled" style={{ marginRight: 8, marginBottom: 8 }}>
              Cancelada
            </Badge>
          </View>
        </View>

        {/* Inputs */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Campos de entrada</Text>
          <Input
            label="Nombre completo"
            placeholder="Ej. Camila Rojas"
            icon={<User size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
          />
          <Input
            label="Correo electrónico"
            value={email}
            onChangeText={setEmail}
            icon={<Mail size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
          />
          <Input
            label="Contraseña"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            icon={<Lock size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
          />
          <Input
            label="Código de referido"
            placeholder="8 caracteres"
            icon={<Shield size={18} color={tokens.colors.faint} strokeWidth={1.8} />}
          />
        </View>

        {/* TourCards */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TourCard Destacada (Featured)</Text>
          <TourCard tour={sampleTours[0]} variant="featured" />

          <Text style={[styles.sectionTitle, { marginTop: 16 }]}>
            TourCard Compacta (Lista)
          </Text>
          <TourCard tour={sampleTours[1]} variant="compact" />
          <TourCard tour={sampleTours[2]} variant="compact" />
        </View>
      </ScrollView>

      {/* TabBar fijo en la parte inferior */}
      <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.surface100,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 26,
    fontFamily: tokens.typography.frauncesSemiBold,
    color: tokens.colors.brandDark,
    marginTop: 12,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    color: tokens.colors.muted,
    fontFamily: tokens.typography.interRegular,
    lineHeight: 20,
  },
  section: {
    marginBottom: 28,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: tokens.colors.ink,
    fontFamily: tokens.typography.interBold,
    marginBottom: 12,
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chipRow: {
    flexDirection: 'row',
  },
  buttonSpacing: {
    marginRight: 10,
    marginBottom: 10,
  },
});
