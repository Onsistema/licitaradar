# Passo a Passo Final - Deploy (Colocar no ar)

O seu código já está no GitHub! Agora é só conectar as plataformas. Como já deixei as configurações prontas no código, é super rápido.

---

## 1. O Robô Coletor (Railway)

1. Acesse o site: **railway.app**
2. Clique em **New Project** > **Deploy from GitHub repo**.
3. Selecione o seu projeto `licitaradar`.
4. Assim que o projeto aparecer na tela, clique nele e vá na aba **Settings** (Configurações).
5. ⚠️ **MUITO IMPORTANTE:** Procure a opção **Root Directory** e altere o valor para: `/workers/pncp-collector`. (Isso faz o Railway focar só no robô).
6. Vá na aba **Variables** e adicione as suas chaves do Supabase:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   
*(Pronto! O robô já vai ligar e o cron job está agendado para rodar toda manhã).*

---

## 2. O Painel Frontend (Vercel)

1. Acesse o site: **vercel.com**
2. Clique no botão **Add New...** > **Project**.
3. Encontre o seu repositório `licitaradar` na lista e clique em **Import**.
4. Vai abrir uma tela com as configurações finais. Abra a aba **Environment Variables**.
5. Adicione as 3 variáveis do seu painel:
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
   - `EXPO_PUBLIC_ADMIN_EMAIL`
6. Clique no botão **Deploy**.

O Vercel vai compilar tudo sozinho e te entregar um link pronto para usar o painel do LicitaRadar! Se travar em alguma etapa, me avise lá no chat.
