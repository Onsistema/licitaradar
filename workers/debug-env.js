require('dotenv').config();

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

console.log('URL lida do .env:');
console.log(url);
console.log('\nPrimeiros 30 chars da KEY:');
console.log(key ? key.substring(0, 30) + '...' : 'VAZIA!');

// Testa se a URL é válida
try {
  const parsed = new URL(url);
  console.log('\n✅ URL válida:', parsed.origin);
  console.log('⚠️  Pathname (deve ser vazio ou /):',  parsed.pathname);
  if (parsed.pathname !== '/' && parsed.pathname !== '') {
    console.log('❌ A URL tem um caminho indevido! Remova tudo após .supabase.co');
  }
} catch(e) {
  console.log('❌ URL INVÁLIDA:', e.message);
}
