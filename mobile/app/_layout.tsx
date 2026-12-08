import { useEffect } from 'react';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Stack } from 'expo-router';
import { useFonts, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import {
  useFonts as useInterFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { ActivityIndicator, View } from 'react-native';
import { tokens } from '../lib/tokens';

export default function RootLayout() {
  // La app va en vertical (app.json permite girar solo para el modo gafas del visor 360°)
  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
  }, []);

  const [frauncesLoaded] = useFonts({
    Fraunces_600SemiBold,
  });

  const [interLoaded] = useInterFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!frauncesLoaded || !interLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: tokens.colors.surface100 }}>
        <ActivityIndicator size="large" color={tokens.colors.brand} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: tokens.colors.brandDark },
        headerTintColor: tokens.colors.surface100,
        headerTitleStyle: {
          fontFamily: tokens.typography.frauncesSemiBold,
          fontWeight: '600',
        },
        contentStyle: { backgroundColor: tokens.colors.surface100 },
      }}
    >
      <Stack.Screen name="bienvenida" options={{ headerShown: false }} />
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="tour/[id]" options={{ headerShown: false }} />
      {/* En el visor se arrastra para mirar: el gesto de volver deslizando desde el borde lo cerraba */}
      <Stack.Screen
        name="tour/[id]/visor-360"
        options={{ headerShown: false, gestureEnabled: false, fullScreenGestureEnabled: false }}
      />
      <Stack.Screen name="tour/[id]/reservar" options={{ headerShown: false }} />
      <Stack.Screen name="reserva-enviada" options={{ headerShown: false }} />
      <Stack.Screen name="registro" options={{ headerShown: false }} />
      <Stack.Screen name="registro-viajero" options={{ headerShown: false }} />
      <Stack.Screen name="registro-vendedor" options={{ headerShown: false }} />
      <Stack.Screen name="iniciar-sesion" options={{ headerShown: false }} />
      <Stack.Screen name="panel-vendedor" options={{ headerShown: false }} />
      <Stack.Screen name="explorar" options={{ headerShown: false }} />
      <Stack.Screen name="mis-reservas" options={{ headerShown: false }} />
      <Stack.Screen name="perfil" options={{ headerShown: false }} />
      <Stack.Screen name="admin-reservas" options={{ headerShown: false }} />
    </Stack>
  );
}
