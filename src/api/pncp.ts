import axios from 'axios';

/**
 * Cliente configurado para a API de Consultas do PNCP (Portal Nacional de Contratações Públicas).
 * Esta API é pública (não exige autenticação) e fornece os dados das licitações do governo.
 */
export const pncpApi = axios.create({
  baseURL: 'https://pncp.gov.br/api/pncp/v1',
  timeout: 15000, // 15 segundos
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Tipagens básicas das licitações do PNCP (podem ser expandidas conforme a necessidade)
export interface PNCPContratacao {
  id: number;
  orgaoEntidade: {
    cnpj: string;
    razaoSocial: string;
  };
  objetoCompra: string;
  dataPublicacaoPncp: string;
  valorTotalEstimado: number;
  linkSistemaOrigem: string;
}

export const fetchLicitacoesRecentes = async (dataInicial: string): Promise<PNCPContratacao[]> => {
  try {
    // Endpoint exemplo de busca de contratações no PNCP
    const response = await pncpApi.get('/contratacoes', {
      params: {
        dataPublicacaoPncp: dataInicial,
        pagina: 1,
        tamanhoPagina: 50
      }
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao buscar dados do PNCP:', error);
    return [];
  }
};
