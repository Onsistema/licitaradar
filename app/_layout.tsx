import { Slot, useRouter, useSegments } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '../src/lib/supabase';
import { useAuthStore } from '../src/store/authStore';
import '../global.css';

const queryClient = new QueryClient();

import { useState } from 'react';

function AuthGuard() {
  const router = useRouter();
  const segments = useSegments();
  const { session, setSession, setUser, setIsAdmin } = useAuthStore();
  const [isInitialized, setIsInitialized] = useState(false);

  const ADMIN_EMAIL = process.env.EXPO_PUBLIC_ADMIN_EMAIL || '';

  useEffect(() => {
    // Escuta mudanças de sessão do Supabase (refresh, logout, login)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      setIsAdmin(sess?.user?.email === ADMIN_EMAIL);
    });

    // Carrega sessão existente na inicialização
    supabase.auth.getSession().then(({ data: { session: sess } }) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      setIsAdmin(sess?.user?.email === ADMIN_EMAIL);
      setIsInitialized(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!session && !inAuthGroup) {
      // Sem sessão tentando acessar raiz ou área protegida → login
      router.replace('/(auth)/login');
    } else if (session && (inAuthGroup || segments[0] === undefined)) {
      // Com sessão na área pública → dashboard
      router.replace('/(app)/dashboard');
    }
  }, [session, segments, isInitialized]);

  return <Slot />;
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGuard />
    </QueryClientProvider>
  );
}
