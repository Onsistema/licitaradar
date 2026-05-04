const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// ─── Configuração do Supabase (SERVICE ROLE — bypassa RLS) ──────────
// ⚠️  NUNCA use esta chave no frontend / app mobile.
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// ─── Configuração da API PNCP (Validada e funcionando) ──────────────
const pncpApi = axios.create({
  baseURL: 'https://pncp.gov.br/api/consulta/v1',
  timeout: 30000,
});

/**
 * Modalidades monitoradas pelo LicitaRadar.
 * Código | Modalidade
 *   4    | Concorrência Eletrônica
 *   5    | Concorrência Presencial
 *   6    | Pregão Eletrônico (mais comum - ~80% das licitações)
 *   7    | Pregão Presencial
 *   8    | Dispensa de Licitação
 *   9    | Inexigibilidade
 */
const MODALIDADES_MONITORADAS = [6, 4, 5, 7, 8, 9];

// ─── Agente: Busca de Licitações ─────────────────────────────────────
async function buscarLicitacoesDoDia() {
  const hoje = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  console.log(`\n📡 Buscando licitações do dia ${hoje} no PNCP...`);

  const todasLicitacoes = [];

  for (const codigoModalidade of MODALIDADES_MONITORADAS) {
    try {
      let pagina = 1;
      let totalPaginas = 1;

      while (pagina <= totalPaginas) {
        const res = await pncpApi.get('/contratacoes/publicacao', {
          params: {
            dataInicial: hoje,
            dataFinal: hoje,
            codigoModalidadeContratacao: codigoModalidade,
            pagina,
            tamanhoPagina: 50,
          },
        });

        const { data, totalPaginas: tp, totalRegistros } = res.data;
        totalPaginas = tp || 1;

        if (data && data.length > 0) {
          todasLicitacoes.push(...data);
        }

        if (pagina === 1 && totalRegistros > 0) {
          console.log(`   ✅ Modalidade ${codigoModalidade}: ${totalRegistros} licitações encontradas.`);
        }

        pagina++;
      }
    } catch (err) {
      if (err.response?.status !== 404) {
        console.log(`   ⚠️  Modalidade ${codigoModalidade}: ${err.message}`);
      }
    }
  }

  console.log(`\n📊 Total coletado no PNCP hoje: ${todasLicitacoes.length} licitações.\n`);
  return todasLicitacoes;
}

// ─── Agente: Filtro por Nicho de Cada Cliente ────────────────────────
function licitacaoRelevante(licitacao, cliente) {
  const objeto = (licitacao.objetoCompra || '').toLowerCase();
  const nicho = (cliente.nicho || '').toLowerCase();

  if (!nicho) return false;

  // Filtra por valor mínimo se configurado
  if (cliente.valor_minimo && licitacao.valorTotalEstimado) {
    if (Number(licitacao.valorTotalEstimado) < Number(cliente.valor_minimo)) return false;
  }

  // Filtra por estado se configurado
  if (cliente.estado) {
    const ufLicitacao = (licitacao.unidadeOrgao?.ufSigla || '').toLowerCase();
    const ufCliente = cliente.estado.toLowerCase();
    if (ufLicitacao && ufLicitacao !== ufCliente) return false;
  }

  // Palavras-chave do nicho (separadas por vírgula)
  const palavrasChave = nicho.split(',').map(p => p.trim()).filter(Boolean);
  return palavrasChave.some(palavra => objeto.includes(palavra));
}

// ─── Agente: Gerador de Alertas ──────────────────────────────────────
function criarAlerta(licitacao, cliente) {
  const valor = licitacao.valorTotalEstimado
    ? `R$ ${Number(licitacao.valorTotalEstimado).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
    : 'Valor não informado';

  return {
    cliente_id: cliente.id,
    titulo: `Nova licitação: ${(licitacao.objetoCompra || '').substring(0, 100)}`,
    orgao: licitacao.orgaoEntidade?.razaoSocial || 'Órgão não informado',
    valor_estimado: licitacao.valorTotalEstimado || 0,
    estado: licitacao.unidadeOrgao?.ufNome || null,
    municipio: licitacao.unidadeOrgao?.municipioNome || null,
    prazo_proposta: licitacao.dataEncerramentoProposta || null,
    resumo: `Oportunidade no seu nicho (${cliente.nicho})! O órgão ${licitacao.orgaoEntidade?.razaoSocial || 'público'} abriu licitação para "${licitacao.objetoCompra}". Valor estimado: ${valor}.`,
    relevancia: 'ALTA',
    link_edital: licitacao.linkSistemaOrigem || `https://pncp.gov.br`,
    canal_envio: 'WHATSAPP',
    lido: false,
  };
}

// ─── Rotina Principal ────────────────────────────────────────────────
async function run() {
  console.log('🤖 LicitaRadar — Agente Coletor PNCP iniciado');
  console.log('='.repeat(50));

  // Validação de variáveis de ambiente
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('❌ SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórias no .env');
    process.exit(1);
  }

  try {
    // 1. Buscar clientes ativos
    const { data: clientes, error } = await supabase
      .from('clientes')
      .select('*')
      .eq('status', 'ATIVO');

    if (error) throw error;

    if (!clientes || clientes.length === 0) {
      console.log('⚠️  Nenhum cliente ATIVO encontrado. Encerrando.');
      return;
    }
    console.log(`✅ ${clientes.length} cliente(s) ATIVO(s) encontrado(s).`);

    // 2. Buscar licitações do dia
    const licitacoes = await buscarLicitacoesDoDia();

    if (licitacoes.length === 0) {
      console.log('⚠️  Nenhuma licitação encontrada hoje. Encerrando.');
      return;
    }

    // 3. Para cada cliente, filtrar e salvar alertas
    let totalAlertas = 0;
    for (const cliente of clientes) {
      const relevantes = licitacoes.filter(l => licitacaoRelevante(l, cliente));

      if (relevantes.length === 0) {
        console.log(`⏳ ${cliente.nome}: nenhuma licitação casou com o nicho "${cliente.nicho}" hoje.`);
        continue;
      }

      const alertas = relevantes.map(l => criarAlerta(l, cliente));

      const { error: errInsert } = await supabase.from('alertas').insert(alertas);
      if (errInsert) {
        console.error(`❌ Erro ao salvar alertas para ${cliente.nome}:`, errInsert.message);
      } else {
        console.log(`✅ ${cliente.nome}: ${alertas.length} alertas salvos!`);
        totalAlertas += alertas.length;
      }
    }

    console.log(`\n🏁 Rotina concluída! ${totalAlertas} alertas gerados no total.`);

  } catch (err) {
    console.error('❌ Erro fatal no Agente:', err.message);
    process.exit(1);
  }
}

run();
