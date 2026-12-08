import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Home, Compass, Ticket, User, TrendingUp, Share as ShareIcon } from 'lucide-react-native';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tokens } from '../lib/tokens';

export type TabKey = 'inicio' | 'explorar' | 'reservas' | 'perfil' | 'panel' | 'tours' | 'compartir';

interface TabBarProps {
  activeTab?: TabKey;
  onTabChange?: (tab: TabKey) => void;
  /** 'seller': pestañas del panel del vendedor (A10): Panel, Tours y Compartir */
  variant?: 'traveler' | 'seller';
  /** Pestaña Compartir del vendedor */
  onShare?: () => void;
}

export function TabBar({ activeTab = 'inicio', onTabChange, variant = 'traveler', onShare }: TabBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  // Deduce active tab if not explicitly given
  let currentTab = activeTab;
  if (variant === 'seller') {
    currentTab = activeTab;
  } else if (pathname === '/' || pathname === '/index') {
    currentTab = 'inicio';
  } else if (pathname === '/explorar') {
    currentTab = 'explorar';
  } else if (pathname === '/mis-reservas') {
    currentTab = 'reservas';
  } else if (pathname === '/perfil' || pathname === '/iniciar-sesion' || pathname === '/registro') {
    currentTab = 'perfil';
  }

  const handleTabPress = (tab: TabKey) => {
    if (onTabChange) {
      onTabChange(tab);
      return;
    }

    switch (tab) {
      case 'panel':
        router.replace('/panel-vendedor');
        break;
      case 'tours':
        router.push('/');
        break;
      case 'compartir':
        onShare?.();
        break;
      case 'inicio':
        router.push('/');
        break;
      case 'explorar':
        router.replace('/explorar');
        break;
      case 'reservas':
        router.replace('/mis-reservas');
        break;
      case 'perfil':
        router.replace('/perfil');
        break;
    }
  };

  type TabItem = { key: TabKey; label: string; icon: (color: string, active: boolean) => React.ReactNode };
  const sellerTabs: TabItem[] = [
    { key: 'panel', label: 'Panel', icon: (color, active) => <TrendingUp size={22} color={color} strokeWidth={active ? 2 : 1.8} /> },
    { key: 'tours', label: 'Tours', icon: (color, active) => <Compass size={22} color={color} strokeWidth={active ? 2 : 1.8} /> },
    { key: 'compartir', label: 'Compartir', icon: (color, active) => <ShareIcon size={22} color={color} strokeWidth={active ? 2 : 1.8} /> },
    { key: 'perfil', label: 'Perfil', icon: (color, active) => <User size={22} color={color} strokeWidth={active ? 2 : 1.8} /> },
  ];
  const travelerTabs: TabItem[] = [
    {
      key: 'inicio',
      label: 'Inicio',
      icon: (color) => <Home size={22} color={color} strokeWidth={2} />,
    },
    {
      key: 'explorar',
      label: 'Explorar',
      icon: (color) => <Compass size={22} color={color} strokeWidth={1.8} />,
    },
    {
      key: 'reservas',
      label: 'Reservas',
      icon: (color) => <Ticket size={22} color={color} strokeWidth={1.8} />,
    },
    {
      key: 'perfil',
      label: 'Perfil',
      icon: (color) => <User size={22} color={color} strokeWidth={1.8} />,
    },
  ];
  const tabs = variant === 'seller' ? sellerTabs : travelerTabs;

  return (
    // En el diseño la barra mide 84 pt: 50 de pestañas y 34 de la zona del indicador de inicio,
    // que las etiquetas pisan 7 pt. Se usa la zona real del teléfono (mínimo la del diseño).
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, 34) - 7 }]}>
      <View style={styles.bar}>
        {tabs.map((tab) => {
          const isActive = currentTab === tab.key;
          const color = isActive ? tokens.colors.brand : tokens.colors.muted;

          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.7}
              onPress={() => handleTabPress(tab.key)}
              style={styles.tabItem}
            >
              <View
                style={[
                  styles.iconPill,
                  isActive && { backgroundColor: tokens.colors.brandTint },
                ]}
              >
                {tab.icon(color, isActive)}
              </View>
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color,
                    fontFamily: isActive
                      ? tokens.typography.interSemiBold
                      : tokens.typography.interMedium,
                    fontWeight: isActive ? '600' : '500',
                  },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: tokens.colors.surface100,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.surface200,
    paddingTop: 7,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  iconPill: {
    width: 48,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  tabLabel: {
    fontSize: 11,
    lineHeight: 13,
  },
});

export default TabBar;
