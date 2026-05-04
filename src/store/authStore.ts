import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthState {
  session: Session | null;
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  error: string | null;
  setSession: (session: Session | null) => void;
  setUser: (user: User | null) => void;
  setIsAdmin: (isAdmin: boolean) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, nome: string, empresa: string, nicho: string, whatsapp: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const ADMIN_EMAIL = process.env.EXPO_PUBLIC_ADMIN_EMAIL || '';

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  isAdmin: false,
  loading: false,
  error: null,

  setSession: (session) => set({ session }),
  setUser: (user) => set({ user }),
  setIsAdmin: (isAdmin) => set({ isAdmin }),
  clearError: () => set({ error: null }),

  signIn: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const isAdmin = data.user?.email === ADMIN_EMAIL;
      set({ session: data.session, user: data.user, isAdmin, loading: false });
    } catch (err: any) {
      const msg = err.message?.includes('Invalid login credentials')
        ? 'E-mail ou senha incorretos.'
        : err.message || 'Erro ao fazer login.';
      set({ error: msg, loading: false });
    }
  },

  signUp: async (email, password, nome, empresa, nicho, whatsapp) => {
    set({ loading: true, error: null });
    try {
      // 1. Criar usuário no Auth
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      if (!data.user) throw new Error('Erro ao criar usuário.');

      // 2. Criar registro na tabela clientes
      const { error: clienteError } = await supabase.from('clientes').insert({
        user_id: data.user.id,
        nome,
        empresa,
        email,
        nicho,
        whatsapp,
        status: 'AGUARDANDO ATIVACAO',
        plano: 'ESSENCIAL',
      });
      if (clienteError) throw clienteError;

      set({ session: data.session, user: data.user, isAdmin: false, loading: false });
    } catch (err: any) {
      const msg = err.message?.includes('already registered')
        ? 'Este e-mail já está cadastrado.'
        : err.message || 'Erro ao criar conta.';
      set({ error: msg, loading: false });
    }
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null, isAdmin: false });
  },
}));
