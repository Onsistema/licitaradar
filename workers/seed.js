const axios = require('axios');
require('dotenv').config();

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

const supabaseRest = axios.create({
  baseURL: `${SUPABASE_URL}/rest/v1`,
  headers: {
    'apikey': SUPABASE_KEY,
    'Authorization': `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
    'Prefer': 'return=representation'
  }
});

async function seed() {
  console.log('🌱 Inserindo cliente de teste no Supabase via REST...');
  console.log(`   Endpoint: ${SUPABASE_URL}/rest/v1/clientes`);

  try {
    const { data } = await supabaseRest.post('/clientes', {
      nome: 'Cliente Teste',
      empresa: 'Empresa Teste Ltda',
      email: 'teste@licitaradar.com.br',
      nicho: 'topografia, engenharia, construção',
      estado: 'SC',
      status: 'ATIVO'
    });

    console.log('✅ Cliente inserido com sucesso!');
    console.log(JSON.stringify(data, null, 2));
    console.log('\nAgora rode: npm run worker:pncp');

  } catch (error) {
    const msg = error.response?.data || error.message;
    console.error('❌ Erro:', JSON.stringify(msg, null, 2));
  }
}

seed();
