import {
  View, Text, ScrollView, TouchableOpacity, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../src/lib/supabase';
import { useAuthStore } from '../../src/store/authStore';
import { colors, radius, shadows, cardDark } from '../../src/lib/tokens';

interface DashboardData {
  totalAlertas: number; alertasNaoLidos: number;
  ultimaColeta: string | null; plano: string; status: string;
  nicho: string; nome: string; empresa: string; vencimento: string | null;
}

const STATUS_MAP: Record<string, { bg: string; text: string; border: string; label: string }> = {
  'ATIVO':                { bg: colors.greenBg,   text: colors.green,   border: `${colors.green}40`,   label: '● Plano Ativo' },
  'AGUARDANDO ATIVACAO':  { bg: colors.warningBg, text: colors.warning, border: `${colors.warning}40`, label: '● Aguardando Ativação' },
  'INADIMPLENTE':         { bg: colors.errorBg,   text: colors.error,   border: `${colors.error}40`,   label: '● Inadimplente' },
  'CANCELADO':            { bg: colors.darkCard,  text: colors.darkTextMuted, border: colors.darkBorder, label: '● Cancelado' },
};

function MetricCard({ icon, value, label, accent }: {
  icon: string; value: string | number; label: string; accent?: boolean;
}) {
  return (
    <View style={{
      flex: 1, ...cardDark,
      borderColor: accent ? colors.green : colors.darkBorder,
      ...(accent ? { borderColor: `${colors.green}60` } : {}),
    }}>
      <Text style={{ fontSize: 28, marginBottom: 10 }}>{icon}</Text>
      <Text style={{
        fontSize: 32, fontWeight: '800',
        color: accent ? colors.green : colors.white,
        letterSpacing: -1,
      }}>
        {value}
      </Text>
      <Text style={{ color: colors.darkTextMuted, fontSize: 12, marginTop: 4, fontWeight: '600' }}>
        {label}
      </Text>
    </View>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const { user, signOut, isAdmin } = useAuthStore();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const { data: c } = await supabase.from('clientes').select('*').eq('user_id', user?.id).single();
      if (!c) return;
      const { count: total } = await supabase.from('alertas').select('*', { count: 'exact', head: true }).eq('cliente_id', c.id);
      const { count: naoLidos } = await supabase.from('alertas').select('*', { count: 'exact', head: true }).eq('cliente_id', c.id).eq('lido', false);
      const { data: ultimo } = await supabase.from('alertas').select('data_envio').eq('cliente_id', c.id).order('data_envio', { ascending: false }).limit(1).single();
      setData({
        totalAlertas: total || 0, alertasNaoLidos: naoLidos || 0,
        ultimaColeta: ultimo?.data_envio || null, plano: c.plano || 'ESSENCIAL',
        status: c.status || 'AGUARDANDO ATIVACAO', nicho: c.nicho || '—',
        nome: c.nome || '', empresa: c.empresa || '', vencimento: c.data_vencimento,
      });
    } catch (e) { console.error(e); }
    finally { setLoading(false); setRefreshing(false); }
  }, [user?.id]);

  useEffect(() => { carregar(); }, [carregar]);

  const statusInfo = STATUS_MAP[data?.status || 'AGUARDANDO ATIVACAO'];
  const primeiroNome = data?.nome?.split(' ')[0] || '';

  return (
    <View style={{ flex: 1, backgroundColor: colors.darkBg }}>
      {/* ── Header ─────────────────────────────────────────────── */}
      <View style={{
        backgroundColor: colors.darkCard,
        paddingTop: 56, paddingHorizontal: 24, paddingBottom: 24,
        borderBottomWidth: 1, borderBottomColor: colors.darkBorder,
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            {/* Logo no header */}
            <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: 2 }}>
              <Text style={{ fontSize: 20, fontWeight: '800', color: colors.white, letterSpacing: -0.5 }}>Licita</Text>
              <Text style={{ fontSize: 20, fontWeight: '800', color: colors.green, letterSpacing: -0.5 }}>Radar</Text>
            </View>
            <Text style={{ color: colors.darkTextMuted, fontSize: 13 }}>
              Olá, {primeiroNome || 'usuário'} · {data?.empresa || ''}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            {isAdmin && (
              <TouchableOpacity
                style={{
                  backgroundColor: colors.warning,
                  paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.md,
                }}
                onPress={() => router.push('/(app)/admin')}
              >
                <Text style={{ color: '#000', fontWeight: '800', fontSize: 12, letterSpacing: 0.5 }}>ADMIN</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={{
                width: 40, height: 40, borderRadius: 20,
                backgroundColor: colors.primaryLight,
                alignItems: 'center', justifyContent: 'center',
              }}
              onPress={() => signOut()}
            >
              <Text style={{ fontSize: 17 }}>🚪</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Status badge */}
        {data && (
          <View style={{
            marginTop: 16, alignSelf: 'flex-start',
            backgroundColor: statusInfo.bg,
            borderRadius: radius.full, paddingHorizontal: 14, paddingVertical: 7,
            borderWidth: 1, borderColor: statusInfo.border,
          }}>
            <Text style={{ color: statusInfo.text, fontSize: 12, fontWeight: '700', letterSpacing: 0.3 }}>
              {statusInfo.label}
            </Text>
          </View>
        )}
      </View>

      {/* ── Body ────────────────────────────────────────────────── */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 20 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); carregar(); }} tintColor={colors.green} />}
      >
        {loading ? (
          <View style={{ alignItems: 'center', marginTop: 80 }}>
            {/* Radar animado simples */}
            <View style={{ width: 80, height: 80, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              {[72, 52, 32].map((s, i) => (
                <View key={i} style={{
                  position: 'absolute', width: s, height: s, borderRadius: s / 2,
                  borderWidth: 1.5, borderColor: colors.green,
                  opacity: 0.2 + i * 0.3,
                }} />
              ))}
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: colors.green, ...shadows.greenGlow }} />
            </View>
            <Text style={{ color: colors.darkTextMuted, fontSize: 15 }}>Carregando painel...</Text>
          </View>
        ) : (
          <>
            {/* Métricas */}
            <View style={{ flexDirection: 'row', gap: 12, marginBottom: 16 }}>
              <MetricCard icon="📊" value={data?.totalAlertas ?? '—'} label="ALERTAS TOTAIS" />
              <MetricCard icon="🔔" value={data?.alertasNaoLidos ?? '—'} label="NÃO LIDOS" accent={(data?.alertasNaoLidos ?? 0) > 0} />
            </View>

            {/* Nicho monitorado */}
            <View style={{ ...cardDark, marginBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.darkTextMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 6 }}>
                  NICHO MONITORADO
                </Text>
                <Text style={{ color: colors.white, fontSize: 16, fontWeight: '700' }}>{data?.nicho || '—'}</Text>
                {data?.ultimaColeta && (
                  <Text style={{ color: colors.darkTextMuted, fontSize: 11, marginTop: 6 }}>
                    Última sync: {new Date(data.ultimaColeta).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </Text>
                )}
              </View>
              <View style={{
                width: 48, height: 48, borderRadius: 24,
                backgroundColor: colors.greenBg,
                borderWidth: 1.5, borderColor: `${colors.green}40`,
                alignItems: 'center', justifyContent: 'center',
                marginLeft: 16,
              }}>
                <Text style={{ fontSize: 22 }}>🎯</Text>
              </View>
            </View>

            {/* Plano */}
            <View style={{ ...cardDark, marginBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View>
                <Text style={{ color: colors.darkTextMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 6 }}>
                  SEU PLANO
                </Text>
                <Text style={{ color: colors.white, fontSize: 20, fontWeight: '800' }}>{data?.plano}</Text>
                {data?.vencimento && (
                  <Text style={{ color: colors.darkTextMuted, fontSize: 12, marginTop: 4 }}>
                    Vence {new Date(data.vencimento).toLocaleDateString('pt-BR')}
                  </Text>
                )}
              </View>
              <View style={{
                width: 52, height: 52, borderRadius: 26,
                backgroundColor: data?.plano === 'PROFISSIONAL' ? colors.greenBg : colors.primaryLight,
                borderWidth: 1.5,
                borderColor: data?.plano === 'PROFISSIONAL' ? `${colors.green}50` : colors.darkBorder,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{ fontSize: 24 }}>{data?.plano === 'PROFISSIONAL' ? '⭐' : '🏷️'}</Text>
              </View>
            </View>

            {/* CTA Principal */}
            <TouchableOpacity
              style={{
                backgroundColor: colors.green,
                borderRadius: radius.xl, padding: 24,
                flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                ...shadows.greenGlow, marginBottom: 16,
              }}
              onPress={() => router.push('/(app)/alertas')}
            >
              <View>
                <Text style={{ color: colors.white, fontWeight: '800', fontSize: 18, letterSpacing: -0.3 }}>
                  Ver Meus Alertas
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 4 }}>
                  {(data?.alertasNaoLidos ?? 0) > 0
                    ? `🔥 ${data?.alertasNaoLidos} nova${data?.alertasNaoLidos !== 1 ? 's' : ''} oportunidade${data?.alertasNaoLidos !== 1 ? 's' : ''}!`
                    : 'Acompanhe as licitações do seu nicho'}
                </Text>
              </View>
              <Text style={{ fontSize: 36 }}>📋</Text>
            </TouchableOpacity>

            {/* Banner aguardando ativação */}
            {data?.status === 'AGUARDANDO ATIVACAO' && (
              <View style={{
                backgroundColor: colors.warningBg,
                borderRadius: radius.xl, padding: 20,
                borderWidth: 1, borderColor: `${colors.warning}30`,
              }}>
                <Text style={{ color: colors.warning, fontWeight: '800', fontSize: 15, marginBottom: 8 }}>
                  ⏳ Conta em análise
                </Text>
                <Text style={{ color: '#C9A03A', fontSize: 13, lineHeight: 22 }}>
                  Nossa equipe está revisando seu cadastro. Em breve você receberá um contato pelo WhatsApp informado para ativação do plano.
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
