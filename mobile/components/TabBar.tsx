import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Home, Compass, Ticket, User } from 'lucide-react-native';
import { useRouter, usePathname } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tokens } from '../lib/tokens';

export type TabKey = 'inicio' | 'explorar' | 'reservas' | 'perfil';

interface TabBarProps {
  activeTab?: TabKey;
  onTabChange?: (tab: TabKey) => void;
}

export function TabBar({ activeTab = 'inicio', onTabChange }: TabBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  // Deduce active tab if not explicitly given
  let currentTab = activeTab;
  if (pathname === '/' || pathname === '/index') {
    currentTab = 'inicio';
  } else if (pathname === '/panel-vendedor' || pathname === '/iniciar-sesion' || pathname === '/registro') {
    currentTab = 'perfil';
  }

  const handleTabPress = (tab: TabKey) => {
    if (onTabChange) {
      onTabChange(tab);
      return;
    }

    switch (tab) {
      case 'inicio':
        router.push('/');
        break;
      case 'explorar':
        router.push('/');
        break;
      case 'reservas':
        // Si no está autenticado va a iniciar sesión o panel
        router.push('/panel-vendedor');
        break;
      case 'perfil':
        router.push('/panel-vendedor');
        break;
    }
  };

  const tabs: { key: TabKey; label: string; icon: (color: string, active: boolean) => React.ReactNode }[] = [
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
