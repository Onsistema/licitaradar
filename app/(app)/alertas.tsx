import {
  View, Text, ScrollView, TouchableOpacity,
  RefreshControl, Linking,
} from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '../../src/lib/supabase';
import { useAuthStore } from '../../src/store/authStore';

interface Alerta {
  id: string;
  titulo: string;
  orgao: string;
  valor_estimado: number;
  estado: string;
  municipio: string;
  resumo: string;
  relevancia: string;
  link_edital: string;
  data_envio: string;
  lido: boolean;
}

function formatarValor(valor: number) {
  if (!valor) return 'Não informado';
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarData(data: string) {
  return new Date(data).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function CartaoAlerta({ alerta, onMarcarLido }: { alerta: Alerta; onMarcarLido: (id: string) => void }) {
  return (
    <View style={{
      backgroundColor: '#1a2645',
      borderRadius: 20, padding: 20, marginBottom: 16,
      borderWidth: 1.5,
      borderColor: alerta.lido ? '#243460' : '#00c853',
      shadowColor: alerta.lido ? 'transparent' : '#00c853',
      shadowOpacity: 0.15, shadowRadius: 8,
    }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <View style={{
          backgroundColor: '#003d1a',
          paddingHorizontal: 12, paddingVertical: 4,
          borderRadius: 20,
          borderWidth: 1, borderColor: '#00c85350',
        }}>
          <Text style={{ color: '#00c853', fontSize: 12, fontWeight: '700' }}>
            🔥 {alerta.relevancia}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <Text style={{ color: '#4a6fa5', fontSize: 12 }}>{formatarData(alerta.data_envio)}</Text>
          {!alerta.lido && (
            <View style={{
              width: 8, height: 8, borderRadius: 4,
              backgroundColor: '#00c853', marginTop: 4, alignSelf: 'flex-end',
            }} />
          )}
        </View>
      </View>

      {/* Título */}
      <Text style={{
        color: '#ffffff', fontWeight: '700', fontSize: 15,
        lineHeight: 22, marginBottom: 8,
      }} numberOfLines={2}>
        {alerta.titulo}
      </Text>

      {/* Órgão */}
      <Text style={{ color: '#7ba3d4', fontSize: 13, marginBottom: 12 }}>
        🏛️ {alerta.orgao}
      </Text>

      {/* Resumo */}
      <Text style={{ color: '#a8c4e0', fontSize: 13, lineHeight: 20, marginBottom: 16 }} numberOfLines={3}>
        {alerta.resumo}
      </Text>

      {/* Pills de info */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        <View style={{
          backgroundColor: '#0f1d3d', borderRadius: 10,
          paddingHorizontal: 12, paddingVertical: 6,
          borderWidth: 1, borderColor: '#243460',
        }}>
          <Text style={{ color: '#a8c4e0', fontSize: 12, fontWeight: '600' }}>
            💰 {formatarValor(alerta.valor_estimado)}
          </Text>
        </View>
        {alerta.estado && (
          <View style={{
            backgroundColor: '#0f1d3d', borderRadius: 10,
            paddingHorizontal: 12, paddingVertical: 6,
            borderWidth: 1, borderColor: '#243460',
          }}>
            <Text style={{ color: '#a8c4e0', fontSize: 12, fontWeight: '600' }}>
              📍 {alerta.municipio ? `${alerta.municipio} - ` : ''}{alerta.estado}
            </Text>
          </View>
        )}
      </View>

      {/* Ações */}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <TouchableOpacity
          style={{
            flex: 1, paddingVertical: 14, borderRadius: 12,
            alignItems: 'center',
            backgroundColor: '#00c853',
            shadowColor: '#00c853', shadowOpacity: 0.4, shadowRadius: 8,
          }}
          onPress={() => {
            if (alerta.link_edital) Linking.openURL(alerta.link_edital);
          }}
        >
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>
            📄 Ver Edital
          </Text>
        </TouchableOpacity>

        {!alerta.lido && (
          <TouchableOpacity
            style={{
              paddingHorizontal: 16, paddingVertical: 14, borderRadius: 12,
              borderWidth: 1.5, borderColor: '#243460',
              alignItems: 'center',
            }}
            onPress={() => onMarcarLido(alerta.id)}
          >
            <Text style={{ color: '#7ba3d4', fontSize: 13 }}>✓ Lido</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export default function Alertas() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [clienteId, setClienteId] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<'todos' | 'nao_lidos'>('todos');

  const buscarAlertas = useCallback(async () => {
    try {
      // Busca o cliente_id do usuário logado
      let cId = clienteId;
      if (!cId) {
        const { data: c } = await supabase
          .from('clientes')
          .select('id')
          .eq('user_id', user?.id)
          .single();
        cId = c?.id || null;
        if (cId) setClienteId(cId);
      }
      if (!cId) return;

      let query = supabase
        .from('alertas')
        .select('*')
        .eq('cliente_id', cId)
        .order('data_envio', { ascending: false })
        .limit(100);

      if (filtro === 'nao_lidos') query = query.eq('lido', false);

      const { data } = await query;
      setAlertas(data || []);
    } catch (err) {
      console.error('Erro ao buscar alertas:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.id, clienteId, filtro]);

  useEffect(() => { buscarAlertas(); }, [buscarAlertas]);

  const onRefresh = () => { setRefreshing(true); buscarAlertas(); };

  const marcarLido = async (id: string) => {
    await supabase.from('alertas').update({ lido: true }).eq('id', id);
    setAlertas(prev => prev.map(a => a.id === id ? { ...a, lido: true } : a));
  };

  const naoLidos = alertas.filter(a => !a.lido).length;

  return (
    <View style={{ flex: 1, backgroundColor: '#0f1d3d' }}>
      {/* Header */}
      <View style={{
        backgroundColor: '#1a2645',
        paddingTop: 56, paddingHorizontal: 24, paddingBottom: 20,
        borderBottomWidth: 1, borderBottomColor: '#243460',
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 16 }}>
            <Text style={{ color: '#7ba3d4', fontSize: 22 }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#ffffff', fontSize: 22, fontWeight: '800' }}>🎯 Meus Alertas</Text>
            <Text style={{ color: '#7ba3d4', fontSize: 13 }}>
              {naoLidos > 0 ? `${naoLidos} nova${naoLidos > 1 ? 's' : ''} oportunidade${naoLidos > 1 ? 's' : ''}!` : `${alertas.length} oportunidades encontradas`}
            </Text>
          </View>
        </View>

        {/* Filtros */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {(['todos', 'nao_lidos'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={{
                paddingHorizontal: 18, paddingVertical: 9,
                borderRadius: 20,
                backgroundColor: filtro === f ? '#00c853' : '#0f1d3d',
                borderWidth: 1.5,
                borderColor: filtro === f ? '#00c853' : '#243460',
              }}
              onPress={() => setFiltro(f)}
            >
              <Text style={{
                color: filtro === f ? '#fff' : '#7ba3d4',
                fontWeight: '700', fontSize: 13,
              }}>
                {f === 'todos' ? `Todos (${alertas.length})` : `Não lidos (${naoLidos})`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00c853" />}
      >
        {loading ? (
          <View style={{ alignItems: 'center', marginTop: 80 }}>
            <Text style={{ fontSize: 40, marginBottom: 16 }}>📡</Text>
            <Text style={{ color: '#7ba3d4', fontSize: 16 }}>Buscando alertas...</Text>
          </View>
        ) : alertas.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 80 }}>
            <Text style={{ fontSize: 52, marginBottom: 16 }}>📭</Text>
            <Text style={{ color: '#ffffff', fontSize: 18, fontWeight: '700', marginBottom: 8 }}>
              Nenhum alerta ainda
            </Text>
            <Text style={{ color: '#7ba3d4', fontSize: 14, textAlign: 'center', lineHeight: 22 }}>
              O agente coletará novas licitações{'\n'}no seu nicho em breve!
            </Text>
          </View>
        ) : (
          alertas.map(alerta => (
            <CartaoAlerta key={alerta.id} alerta={alerta} onMarcarLido={marcarLido} />
          ))
        )}
        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}
