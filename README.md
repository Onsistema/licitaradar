# LicitaRadar

SaaS de monitoramento de licitações públicas brasileiras.
O sistema monitora portais oficiais diariamente, filtra as oportunidades pelo nicho e região de cada cliente, e envia alertas em linguagem simples via WhatsApp e email.

## Tecnologias

- React Native + Expo (com suporte a Web)
- Expo Router v3 (Navegação)
- Supabase (Auth, Database, Realtime)
- NativeWind v4 (Estilização com TailwindCSS)
- TanStack Query v5 (Gerenciamento de dados assíncronos)
- Zustand (Gerenciamento de estado global)
- Axios (Requisições HTTP)

## Requisitos

- Node.js (v18+)
- npm ou yarn
- Conta no Supabase

## Instalação e Configuração

1. Clone ou baixe este repositório.
2. Instale as dependências:
   ```bash
   npm install
   ```

3. Configure as variáveis de ambiente:
   Copie o arquivo `.env.example` para `.env` e preencha com as suas chaves (você precisará criar um projeto no Supabase).
   ```bash
   cp .env.example .env
   ```

4. Configure o Banco de Dados (Supabase):
   - Acesse o painel do seu projeto no Supabase.
   - Vá até a seção "SQL Editor" e execute o conteúdo do arquivo `supabase/schema.sql`. Isso criará as tabelas necessárias e as políticas de segurança (RLS).

5. Inicie o projeto:
   ```bash
   npx expo start
   ```
   Pressione `w` para rodar na web, `a` para Android ou `i` para iOS.

## Estrutura do Projeto

- `app/`: Telas e navegação (Expo Router)
- `src/`: Código fonte principal
  - `components/`: Componentes reutilizáveis de UI
  - `lib/`: Configurações de bibliotecas de terceiros (Supabase, etc)
  - `store/`: Estado global com Zustand
  - `api/`: Funções de requisição para o backend/Supabase
  - `types/`: Tipagens do TypeScript
- `supabase/`: Scripts relacionados ao Supabase
