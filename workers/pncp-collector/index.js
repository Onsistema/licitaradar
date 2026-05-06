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
  timeout: 60000, // Aumentado para 60s devido à lentidão do PNCP
});

// ─── Configuração da API DeepSeek ────────────────────────────────────
const deepseekApi = axios.create({
  baseURL: 'https://api.deepseek.com/v1',
  headers: {
    'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    'Content-Type': 'application/json'
  },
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
async function buscarLicitacoesRecentes(diasParaTras = 14) {
  const todasLicitacoes = [];
  
  // Cria array de datas para iterar dia por dia
  const datas = [];
  for (let i = 0; i <= diasParaTras; i++) {
    const dataObj = new Date();
    dataObj.setDate(dataObj.getDate() - i);
    datas.push(dataObj.toISOString().slice(0, 10).replace(/-/g, ''));
  }

  console.log(`\n📡 Buscando licitações dos últimos ${diasParaTras} dias (pesquisa diária com auto-retry)...`);

  for (const dia of datas) {
    console.log(`\n📅 Analisando data: ${dia}`);
    
    for (const codigoModalidade of MODALIDADES_MONITORADAS) {
      let pagina = 1;
      let totalPaginas = 1;

      while (pagina <= totalPaginas) {
        let sucesso = false;
        let tentativas = 3;
        
        while (tentativas > 0 && !sucesso) {
          try {
            const res = await pncpApi.get('/contratacoes/publicacao', {
              params: {
                dataInicial: dia,
                dataFinal: dia,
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
              console.log(`   ✅ Mod ${codigoModalidade}: ${totalRegistros} licitações encontradas.`);
            }
            sucesso = true; // Deu certo, sai do loop de retry

          } catch (err) {
            tentativas--;
            
            // 404 significa que não existem licitações para este dia/modalidade (não é falha de servidor)
            if (err.response?.status === 404) {
              sucesso = true; 
              break;
            }
            
            if (tentativas === 0) {
              console.log(`   ❌ Mod ${codigoModalidade} (Pág ${pagina}): Falha persistente após 3 tentativas (${err.message})`);
            } else {
              console.log(`   ⚠️ Mod ${codigoModalidade} (Pág ${pagina}): ${err.message}. Retentando em 3s...`);
              await new Promise(r => setTimeout(r, 3000)); // Espera 3 segundos antes do retry
            }
          }
        }
        pagina++;
      }
    }
  }

  console.log(`\n📊 Total coletado no período: ${todasLicitacoes.length} licitações.\n`);
  return todasLicitacoes;
}

// ─── Agente: Filtro Inteligente via DeepSeek AI ──────────────────────
async function analisarLicitacaoComIA(licitacao, cliente) {
  const objeto = (licitacao.objetoCompra || '').trim();
  const nicho = (cliente.nicho || '').trim();

  if (!nicho) return false;

  // 1. Filtros estáticos mantidos para economizar chamadas à API
  if (cliente.valor_minimo && licitacao.valorTotalEstimado) {
    if (Number(licitacao.valorTotalEstimado) < Number(cliente.valor_minimo)) return false;
  }

  if (cliente.estado) {
    const ufLicitacao = (licitacao.unidadeOrgao?.ufSigla || '').toLowerCase();
    const ufCliente = cliente.estado.toLowerCase();
    if (ufLicitacao && ufLicitacao !== ufCliente) return false;
  }

  if (!objeto) return false;

  // 2. Análise Semântica com DeepSeek
  const prompt = `Você é um analista de licitações. Analise se o objeto da licitação abaixo é uma oportunidade RELEVANTE e DIRETA para uma empresa que atua no nicho de: "${nicho}".
  
Objeto da Licitação: "${objeto}"
  
Responda APENAS "SIM" se for uma boa oportunidade, ou "NAO" se não for.`;

  try {
    const response = await deepseekApi.post('/chat/completions', {
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
      max_tokens: 10
    });

    const respostaIA = response.data.choices[0].message.content.trim().toUpperCase();
    return respostaIA.includes('SIM');
  } catch (error) {
    // Se a API falhar (ex: rate limit), cai para o fallback básico para não perder a licitação
    const palavrasChave = nicho.split(',').map(p => p.trim().toLowerCase()).filter(Boolean);
    return palavrasChave.some(palavra => objeto.toLowerCase().includes(palavra));
  }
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

    // 2. Buscar licitações das últimas 2 semanas
    const licitacoes = await buscarLicitacoesRecentes(14);

    if (licitacoes.length === 0) {
      console.log('⚠️  Nenhuma licitação encontrada hoje. Encerrando.');
      return;
    }

    // 3. Para cada cliente, filtrar e salvar alertas
    let totalAlertas = 0;
    for (const cliente of clientes) {
      console.log(`⏳ Analisando ${licitacoes.length} licitações com IA para o cliente: ${cliente.nome}...`);
      
      const relevantes = [];
      for (const licitacao of licitacoes) {
        if (await analisarLicitacaoComIA(licitacao, cliente)) {
          relevantes.push(licitacao);
        }
      }

      if (relevantes.length === 0) {
        console.log(`   📉 ${cliente.nome}: nenhuma licitação relevante encontrada pela IA hoje.`);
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
