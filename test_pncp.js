const axios = require('axios');

async function inspectPNCP() {
  const hoje = new Date().toISOString().slice(0, 10).replace(/-/g, '');

  // ─── REQUISIÇÃO ──────────────────────────────────────────────────
  const REQUEST = {
    method: 'GET',
    baseURL: 'https://pncp.gov.br/api/consulta/v1',
    endpoint: '/contratacoes/publicacao',
    params: {
      dataInicial: hoje,
      dataFinal: hoje,
      codigoModalidadeContratacao: 6,  // 6 = Pregão Eletrônico
      pagina: 1,
      tamanhoPagina: 10
    },
    headers: {
      'Accept': 'application/json'
      // Nenhuma autenticação necessária! API é pública.
    }
  };

  const urlCompleta = `${REQUEST.baseURL}${REQUEST.endpoint}?${new URLSearchParams(REQUEST.params).toString()}`;

  console.log('\n' + '='.repeat(60));
  console.log('📤 DETALHES DA REQUISIÇÃO (para replicar no n8n)');
  console.log('='.repeat(60));
  console.log(`Método  : ${REQUEST.method}`);
  console.log(`URL     : ${urlCompleta}`);
  console.log(`Headers : ${JSON.stringify(REQUEST.headers, null, 2)}`);
  console.log(`\nParâmetros (Query Params):`);
  Object.entries(REQUEST.params).forEach(([k, v]) => {
    console.log(`  ${k}: ${v}`);
  });

  try {
    const res = await axios.get(`${REQUEST.baseURL}${REQUEST.endpoint}`, {
      params: REQUEST.params,
      headers: REQUEST.headers,
      timeout: 30000
    });

    console.log('\n' + '='.repeat(60));
    console.log('📥 RESPOSTA DA API');
    console.log('='.repeat(60));
    console.log(`Status HTTP : ${res.status} ${res.statusText}`);
    console.log(`Content-Type: ${res.headers['content-type']}`);

    console.log('\n── Estrutura do JSON retornado (campos raiz): ──');
    const raiz = res.data;
    Object.keys(raiz).forEach(k => {
      const val = Array.isArray(raiz[k]) ? `Array[${raiz[k].length}]` : raiz[k];
      console.log(`  ${k}: ${val}`);
    });

    console.log('\n── Exemplo completo do PRIMEIRO item retornado: ──');
    const primeiroItem = raiz.data?.[0];
    if (primeiroItem) {
      console.log(JSON.stringify(primeiroItem, null, 2));
    } else {
      console.log('  (nenhum item retornado hoje para esta modalidade)');
    }

    console.log('\n' + '='.repeat(60));
    console.log('🔧 COMO MONTAR NO N8N (HTTP Request Node)');
    console.log('='.repeat(60));
    console.log('1. Adicione o node "HTTP Request"');
    console.log(`2. Method     : GET`);
    console.log(`3. URL        : https://pncp.gov.br/api/consulta/v1/contratacoes/publicacao`);
    console.log('4. Auth       : None (API pública, sem token)');
    console.log('5. Query Params (Add Parameter para cada um):');
    console.log(`     dataInicial                  = {{ $now.format('yyyyMMdd') }}`);
    console.log(`     dataFinal                    = {{ $now.format('yyyyMMdd') }}`);
    console.log(`     codigoModalidadeContratacao  = 6`);
    console.log(`     pagina                       = 1`);
    console.log(`     tamanhoPagina                = 50`);
    console.log('6. Os dados das licitações estarão em: {{ $json.data }}');
    console.log('7. Total de registros             : {{ $json.totalRegistros }}');
    console.log('8. Total de páginas               : {{ $json.totalPaginas }}');

  } catch (error) {
    console.error('\n❌ ERRO:', error.response?.status, error.response?.data || error.message);
  }
}

inspectPNCP();
