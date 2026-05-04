import {
  View, Text, ScrollView, TouchableOpacity,
  RefreshControl, TextInput, Modal, Alert,
} from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '../../src/lib/supabase';
import { useAuthStore } from '../../src/store/authStore';
import { colors, radius, shadows, cardDark, spacing, typography } from '../../src/lib/tokens';

// ─── Types ───────────────────────────────────────────────────────────
interface Cliente {
  id: string;
  nome: string;
  empresa: string;
  email: string;
  whatsapp: string | null;
  nicho: string | null;
  estado: string | null;
  valor_minimo: number | null;
  plano: 'ESSENCIAL' | 'PROFISSIONAL';
  status: 'ATIVO' | 'AGUARDANDO ATIVACAO' | 'INADIMPLENTE' | 'CANCELADO';
  data_cadastro: string;
  data_vencimento: string | null;
  nota_interna: string | null;
  alertas_count?: number;
}

interface Stats {
  total: number;
  ativos: number;
  aguardando: number;
  inadimplentes: number;
}

// ─── Constantes visuais ──────────────────────────────────────────────
const STATUS_CONFIG = {
  'ATIVO':               { color: colors.green,   bg: colors.greenBg,   label: 'Ativo',      icon: '●' },
  'AGUARDANDO ATIVACAO': { color: colors.warning,  bg: colors.warningBg, label: 'Aguardando', icon: '◌' },
  'INADIMPLENTE':        { color: colors.error,    bg: colors.errorBg,   label: 'Inadimpl.',  icon: '!' },
  'CANCELADO':           { color: colors.darkTextMuted, bg: colors.darkCard, label: 'Cancelado', icon: '✕' },
} as const;

const PLANO_CONFIG = {
  'ESSENCIAL':     { color: colors.darkTextMuted, icon: '🏷️' },
  'PROFISSIONAL':  { color: colors.green,         icon: '⭐' },
} as const;

const STATUS_LIST: Array<Cliente['status']> = ['ATIVO', 'AGUARDANDO ATIVACAO', 'INADIMPLENTE', 'CANCELADO'];
const PLANO_LIST:  Array<Cliente['plano']>  = ['ESSENCIAL', 'PROFISSIONAL'];

// ─── Componente: Chip de Status ──────────────────────────────────────
function StatusChip({ status }: { status: Cliente['status'] }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <View style={{
      backgroundColor: cfg.bg,
      borderRadius: radius.full,
      paddingHorizontal: 10, paddingVertical: 4,
      borderWidth: 1, borderColor: `${cfg.color}40`,
    }}>
      <Text style={{ color: cfg.color, fontSize: 11, fontWeight: '700' }}>
        {cfg.icon} {cfg.label}
      </Text>
    </View>
  );
}

// ─── Componente: Card de Cliente ─────────────────────────────────────
function ClienteCard({
  cliente, onEdit,
}: {
  cliente: Cliente;
  onEdit: (c: Cliente) => void;
}) {
  const statusCfg = STATUS_CONFIG[cliente.status];
  const planoCfg  = PLANO_CONFIG[cliente.plano];

  return (
    <View style={{
      ...cardDark,
      marginBottom: 12,
      borderColor: `${statusCfg.color}30`,
    }}>
      {/* Linha 1: Nome + Status */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text style={{ color: colors.white, fontWeight: '800', fontSize: 15 }} numberOfLines={1}>
            {cliente.nome}
          </Text>
          <Text style={{ color: colors.darkTextMuted, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
            {cliente.empresa}
          </Text>
        </View>
        <StatusChip status={cliente.status} />
      </View>

      {/* Linha 2: Email + Plano */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <Text style={{ color: colors.darkText, fontSize: 12, flex: 1 }} numberOfLines={1}>
          ✉️  {cliente.email}
        </Text>
        <Text style={{ color: planoCfg.color, fontSize: 12, fontWeight: '700', marginLeft: 8 }}>
          {planoCfg.icon} {cliente.plano}
        </Text>
      </View>

      {/* Linha 3: Nicho + Alertas */}
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        {cliente.nicho ? (
          <View style={{
            backgroundColor: colors.primaryDeep, borderRadius: radius.md,
            paddingHorizontal: 10, paddingVertical: 4,
            borderWidth: 1, borderColor: colors.darkBorder,
          }}>
            <Text style={{ color: colors.darkText, fontSize: 11 }}>🎯 {cliente.nicho}</Text>
          </View>
        ) : null}
        {cliente.alertas_count !== undefined ? (
          <View style={{
            backgroundColor: colors.primaryDeep, borderRadius: radius.md,
            paddingHorizontal: 10, paddingVertical: 4,
            borderWidth: 1, borderColor: colors.darkBorder,
          }}>
            <Text style={{ color: colors.darkText, fontSize: 11 }}>📬 {cliente.alertas_count} alertas</Text>
          </View>
        ) : null}
        {cliente.data_cadastro ? (
          <View style={{
            backgroundColor: colors.primaryDeep, borderRadius: radius.md,
            paddingHorizontal: 10, paddingVertical: 4,
            borderWidth: 1, borderColor: colors.darkBorder,
          }}>
            <Text style={{ color: colors.darkTextMuted, fontSize: 11 }}>
              📅 {new Date(cliente.data_cadastro).toLocaleDateString('pt-BR')}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Ação Rápida */}
      <TouchableOpacity
        style={{
          backgroundColor: colors.primaryLight,
          borderRadius: radius.md,
          paddingVertical: 12,
          alignItems: 'center',
          borderWidth: 1, borderColor: colors.darkBorder,
        }}
        onPress={() => onEdit(cliente)}
      >
        <Text style={{ color: colors.white, fontWeight: '700', fontSize: 13 }}>
          ✏️  Editar Cliente
        </Text>
      </TouchableOpacity>
    </View>
  );
}

// ─── Modal de Edição ─────────────────────────────────────────────────
function EditModal({
  cliente, visible, onClose, onSave,
}: {
  cliente: Cliente | null;
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
}) {
  const [status, setStatus]       = useState<Cliente['status']>('AGUARDANDO ATIVACAO');
  const [plano, setPlano]         = useState<Cliente['plano']>('ESSENCIAL');
  const [nota, setNota]           = useState('');
  const [vencimento, setVencimento] = useState('');
  const [saving, setSaving]       = useState(false);

  useEffect(() => {
    if (cliente) {
      setStatus(cliente.status);
      setPlano(cliente.plano);
      setNota(cliente.nota_interna || '');
      setVencimento(
        cliente.data_vencimento
          ? new Date(cliente.data_vencimento).toISOString().slice(0, 10)
          : '',
      );
    }
  }, [cliente]);

  const salvar = async () => {
    if (!cliente) return;
    setSaving(true);
    try {
      const payload: Record<string, unknown> = { status, plano, nota_interna: nota };
      if (vencimento) payload.data_vencimento = new Date(vencimento).toISOString();

      const { error } = await supabase
        .from('clientes')
        .update(payload)
        .eq('id', cliente.id);

      if (error) throw error;
      onSave();
      onClose();
    } catch (e: any) {
      Alert.alert('Erro', e.message);
    } finally {
      setSaving(false);
    }
  };

  if (!cliente) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' }}>
        <View style={{
          backgroundColor: colors.darkCard,
          borderTopLeftRadius: 28, borderTopRightRadius: 28,
          padding: 24, paddingBottom: 40,
          borderTopWidth: 1, borderColor: colors.darkBorder,
        }}>
          {/* Handle */}
          <View style={{
            width: 40, height: 4, borderRadius: 2,
            backgroundColor: colors.darkBorder,
            alignSelf: 'center', marginBottom: 20,
          }} />

          <Text style={{ color: colors.white, fontSize: 18, fontWeight: '800', marginBottom: 4 }}>
            {cliente.nome}
          </Text>
          <Text style={{ color: colors.darkTextMuted, fontSize: 13, marginBottom: 24 }}>
            {cliente.empresa} · {cliente.email}
          </Text>

          {/* Status */}
          <Text style={{ color: colors.darkTextMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10 }}>
            STATUS
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
            {STATUS_LIST.map(s => {
              const cfg = STATUS_CONFIG[s];
              const active = status === s;
              return (
                <TouchableOpacity
                  key={s}
                  style={{
                    paddingHorizontal: 14, paddingVertical: 9,
                    borderRadius: radius.full,
                    backgroundColor: active ? cfg.bg : colors.primaryDeep,
                    borderWidth: 1.5,
                    borderColor: active ? cfg.color : colors.darkBorder,
                  }}
                  onPress={() => setStatus(s)}
                >
                  <Text style={{ color: active ? cfg.color : colors.darkTextMuted, fontWeight: '700', fontSize: 13 }}>
                    {cfg.icon} {cfg.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Plano */}
          <Text style={{ color: colors.darkTextMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10 }}>
            PLANO
          </Text>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
            {PLANO_LIST.map(p => {
              const cfg = PLANO_CONFIG[p];
              const active = plano === p;
              return (
                <TouchableOpacity
                  key={p}
                  style={{
                    flex: 1, paddingVertical: 12,
                    borderRadius: radius.md,
                    backgroundColor: active ? colors.greenBg : colors.primaryDeep,
                    borderWidth: 1.5,
                    borderColor: active ? colors.green : colors.darkBorder,
                    alignItems: 'center',
                  }}
                  onPress={() => setPlano(p)}
                >
                  <Text style={{ color: active ? colors.green : colors.darkTextMuted, fontWeight: '700', fontSize: 13 }}>
                    {cfg.icon} {p}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Vencimento */}
          <Text style={{ color: colors.darkTextMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10 }}>
            VENCIMENTO (AAAA-MM-DD)
          </Text>
          <TextInput
            value={vencimento}
            onChangeText={setVencimento}
            placeholder="2026-12-31"
            placeholderTextColor={colors.darkTextMuted}
            style={{
              backgroundColor: colors.primaryDeep,
              borderWidth: 1.5,
              borderColor: vencimento ? colors.green : colors.darkBorder,
              borderRadius: radius.md,
              padding: spacing.md,
              color: colors.white,
              fontSize: 14,
              marginBottom: 16,
            }}
          />

          {/* Nota interna */}
          <Text style={{ color: colors.darkTextMuted, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 10 }}>
            NOTA INTERNA
          </Text>
          <TextInput
            value={nota}
            onChangeText={setNota}
            multiline
            numberOfLines={3}
            placeholder="Observações, contato, histórico..."
            placeholderTextColor={colors.darkTextMuted}
            style={{
              backgroundColor: colors.primaryDeep,
              borderWidth: 1.5,
              borderColor: nota ? colors.green : colors.darkBorder,
              borderRadius: radius.md,
              padding: spacing.md,
              color: colors.white,
              fontSize: 14,
              marginBottom: 24,
              minHeight: 80,
              textAlignVertical: 'top',
            }}
          />

          {/* Botões */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity
              style={{
                flex: 1, paddingVertical: 16, borderRadius: radius.md,
                borderWidth: 1.5, borderColor: colors.darkBorder,
                alignItems: 'center',
              }}
              onPress={onClose}
            >
              <Text style={{ color: colors.darkTextMuted, fontWeight: '700' }}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flex: 2, paddingVertical: 16, borderRadius: radius.md,
                backgroundColor: saving ? colors.greenDark : colors.green,
                alignItems: 'center',
                ...shadows.greenGlow,
              }}
              onPress={salvar}
              disabled={saving}
            >
              <Text style={{ color: colors.white, fontWeight: '800', fontSize: 15 }}>
                {saving ? 'Salvando...' : '✓ Salvar Alterações'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── Tela Principal ──────────────────────────────────────────────────
export default function Admin() {
  const router = useRouter();
  const { isAdmin } = useAuthStore();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, ativos: 0, aguardando: 0, inadimplentes: 0 });
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filtro, setFiltro]     = useState<'TODOS' | Cliente['status']>('TODOS');
  const [busca, setBusca]       = useState('');
  const [editando, setEditando] = useState<Cliente | null>(null);

  // Redireciona se não for admin
  useEffect(() => {
    if (!isAdmin) router.replace('/(app)/dashboard');
  }, [isAdmin]);

  const carregar = useCallback(async () => {
    try {
      // Buscar clientes com contagem de alertas
      const { data, error } = await supabase
        .from('clientes')
        .select('*, alertas(count)')
        .order('data_cadastro', { ascending: false });

      if (error) throw error;

      const lista: Cliente[] = (data || []).map((c: any) => ({
        ...c,
        alertas_count: c.alertas?.[0]?.count ?? 0,
      }));

      setClientes(lista);
      setStats({
        total:        lista.length,
        ativos:       lista.filter(c => c.status === 'ATIVO').length,
        aguardando:   lista.filter(c => c.status === 'AGUARDANDO ATIVACAO').length,
        inadimplentes: lista.filter(c => c.status === 'INADIMPLENTE').length,
      });
    } catch (e) {
      console.error('Erro ao carregar clientes:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const clientesFiltrados = clientes.filter(c => {
    const passaFiltro = filtro === 'TODOS' || c.status === filtro;
    const passaBusca  = !busca ||
      c.nome.toLowerCase().includes(busca.toLowerCase()) ||
      c.empresa.toLowerCase().includes(busca.toLowerCase()) ||
      c.email.toLowerCase().includes(busca.toLowerCase());
    return passaFiltro && passaBusca;
  });

  const FILTROS: Array<{ key: 'TODOS' | Cliente['status']; label: string; count: number; color: string }> = [
    { key: 'TODOS',               label: 'Todos',      count: stats.total,         color: colors.darkText },
    { key: 'ATIVO',               label: 'Ativos',     count: stats.ativos,        color: colors.green },
    { key: 'AGUARDANDO ATIVACAO', label: 'Aguardando', count: stats.aguardando,    color: colors.warning },
    { key: 'INADIMPLENTE',        label: 'Inadiml.',   count: stats.inadimplentes, color: colors.error },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.darkBg }}>
      {/* ── Header ──────────────────────────────────────────────────── */}
      <View style={{
        backgroundColor: colors.darkCard,
        paddingTop: 56, paddingHorizontal: 24, paddingBottom: 20,
        borderBottomWidth: 1, borderBottomColor: colors.darkBorder,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 16 }}>
            <Text style={{ color: colors.darkTextMuted, fontSize: 22 }}>←</Text>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.white, fontSize: 22, fontWeight: '800' }}>
              🛡️ Painel Admin
            </Text>
            <Text style={{ color: colors.darkTextMuted, fontSize: 13 }}>
              {stats.total} clientes cadastrados
            </Text>
          </View>
          <View style={{
            backgroundColor: colors.warningBg,
            paddingHorizontal: 10, paddingVertical: 5,
            borderRadius: radius.full,
            borderWidth: 1, borderColor: `${colors.warning}40`,
          }}>
            <Text style={{ color: colors.warning, fontSize: 11, fontWeight: '800' }}>ADMIN</Text>
          </View>
        </View>

        {/* Stats rápidos */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
          {[
            { label: 'Ativos',     value: stats.ativos,        color: colors.green },
            { label: 'Aguardando', value: stats.aguardando,    color: colors.warning },
            { label: 'Inadiml.',   value: stats.inadimplentes, color: colors.error },
          ].map(s => (
            <View key={s.label} style={{
              flex: 1,
              backgroundColor: colors.primaryDeep,
              borderRadius: radius.md,
              padding: 12,
              borderWidth: 1, borderColor: `${s.color}30`,
              alignItems: 'center',
            }}>
              <Text style={{ color: s.color, fontSize: 22, fontWeight: '800' }}>{s.value}</Text>
              <Text style={{ color: colors.darkTextMuted, fontSize: 10, marginTop: 2 }}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Busca */}
        <TextInput
          value={busca}
          onChangeText={setBusca}
          placeholder="Buscar por nome, empresa ou e-mail..."
          placeholderTextColor={colors.darkTextMuted}
          style={{
            backgroundColor: colors.primaryDeep,
            borderWidth: 1.5,
            borderColor: busca ? colors.green : colors.darkBorder,
            borderRadius: radius.md,
            paddingHorizontal: 16, paddingVertical: 12,
            color: colors.white,
            fontSize: 14,
            marginBottom: 14,
          }}
        />

        {/* Filtros por status */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {FILTROS.map(f => (
              <TouchableOpacity
                key={f.key}
                style={{
                  paddingHorizontal: 16, paddingVertical: 8,
                  borderRadius: radius.full,
                  backgroundColor: filtro === f.key ? colors.primaryLight : colors.primaryDeep,
                  borderWidth: 1.5,
                  borderColor: filtro === f.key ? f.color : colors.darkBorder,
                }}
                onPress={() => setFiltro(f.key)}
              >
                <Text style={{
                  color: filtro === f.key ? f.color : colors.darkTextMuted,
                  fontWeight: '700', fontSize: 12,
                }}>
                  {f.label} ({f.count})
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* ── Lista ─────────────────────────────────────────────────── */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); carregar(); }}
            tintColor={colors.green}
          />
        }
      >
        {loading ? (
          <View style={{ alignItems: 'center', marginTop: 80 }}>
            <Text style={{ fontSize: 40, marginBottom: 16 }}>⏳</Text>
            <Text style={{ color: colors.darkTextMuted, fontSize: 16 }}>Carregando clientes...</Text>
          </View>
        ) : clientesFiltrados.length === 0 ? (
          <View style={{ alignItems: 'center', marginTop: 80 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🔍</Text>
            <Text style={{ color: colors.white, fontSize: 18, fontWeight: '700', marginBottom: 8 }}>
              Nenhum cliente encontrado
            </Text>
            <Text style={{ color: colors.darkTextMuted, fontSize: 14 }}>
              Tente outro filtro ou termo de busca.
            </Text>
          </View>
        ) : (
          clientesFiltrados.map(c => (
            <ClienteCard key={c.id} cliente={c} onEdit={setEditando} />
          ))
        )}
        <View style={{ height: 32 }} />
      </ScrollView>

      {/* ── Modal de Edição ──────────────────────────────────────── */}
      <EditModal
        cliente={editando}
        visible={!!editando}
        onClose={() => setEditando(null)}
        onSave={carregar}
      />
    </View>
  );
}
