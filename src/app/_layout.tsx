import React, { useEffect, useState } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack, usePathname, useRouter, type Href } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { useAuthStore, IniciarSesionContainer } from '@/features/autenticacion';
import { NotificadorAlertasAgronomo } from '@/features/diagnosticos';

SplashScreen.preventAutoHideAsync();

/**
 * @description Layout raíz de Agro Vision con QueryClientProvider, ThemeProvider, Stack Router,
 * control de sesión y notificador en tiempo real de alertas fitosanitarias para agrónomos y supervisores.
 */
export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );
  const estaAutenticado = useAuthStore((state) => state.estaAutenticado);
  const usuario = useAuthStore((state) => state.usuario);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (estaAutenticado && usuario?.requiereCambioPassword && pathname !== '/mi-cuenta') {
      router.replace('/mi-cuenta' as Href);
    }
  }, [estaAutenticado, usuario?.requiereCambioPassword, pathname, router]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        {estaAutenticado ? (
          <>
            <Stack screenOptions={{ headerShown: false }} />
            <NotificadorAlertasAgronomo />
          </>
        ) : (
          <IniciarSesionContainer />
        )}
      </ThemeProvider>
    </QueryClientProvider>
  );
}
