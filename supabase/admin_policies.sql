# ─── Supabase RLS — Políticas de Admin ─────────────────────────────────────────
#
# Execute este SQL no Supabase SQL Editor (Dashboard → SQL Editor → New query)
# APÓS ter rodado o schema.sql principal.
#
# Estas policies permitem que o admin@licitaradar.com.br (e qualquer usuário com
# o claim "is_admin = true" no JWT) acesse e modifique todos os registros.
# ────────────────────────────────────────────────────────────────────────────────

-- Função auxiliar: verifica se o usuário autenticado é o admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE
AS $$
  SELECT auth.jwt() ->> 'email' = current_setting('app.admin_email', true)
     OR (auth.jwt() -> 'user_metadata' ->> 'is_admin')::boolean = true;
$$;

-- Configura o e-mail do admin como variável de sessão
-- (no Supabase: Database → Extensions → habilite "pg_settings" se necessário)
ALTER DATABASE postgres SET "app.admin_email" TO 'admin@licitaradar.com.br';

-- ─── Policies: Clientes ────────────────────────────────────────────────────────

-- Admin pode ver todos os clientes
CREATE POLICY "Admin pode ver todos os clientes"
    ON public.clientes FOR SELECT
    USING (public.is_admin());

-- Admin pode atualizar qualquer cliente
CREATE POLICY "Admin pode atualizar qualquer cliente"
    ON public.clientes FOR UPDATE
    USING (public.is_admin());

-- Admin pode inserir clientes manualmente
CREATE POLICY "Admin pode inserir clientes"
    ON public.clientes FOR INSERT
    WITH CHECK (public.is_admin());

-- Admin pode deletar clientes
CREATE POLICY "Admin pode deletar clientes"
    ON public.clientes FOR DELETE
    USING (public.is_admin());

-- ─── Policies: Alertas ────────────────────────────────────────────────────────

-- Admin pode ver todos os alertas
CREATE POLICY "Admin pode ver todos os alertas"
    ON public.alertas FOR SELECT
    USING (public.is_admin());

-- Admin pode inserir alertas (necessário para o worker via anon key)
CREATE POLICY "Admin pode inserir alertas"
    ON public.alertas FOR INSERT
    WITH CHECK (public.is_admin());

-- Admin pode atualizar qualquer alerta
CREATE POLICY "Admin pode atualizar qualquer alerta"
    ON public.alertas FOR UPDATE
    USING (public.is_admin());

-- ─── Policies: Pagamentos ─────────────────────────────────────────────────────

-- Admin pode ver todos os pagamentos
CREATE POLICY "Admin pode ver todos os pagamentos"
    ON public.pagamentos FOR SELECT
    USING (public.is_admin());

-- Admin pode inserir pagamentos
CREATE POLICY "Admin pode inserir pagamentos"
    ON public.pagamentos FOR INSERT
    WITH CHECK (public.is_admin());

-- Admin pode atualizar pagamentos
CREATE POLICY "Admin pode atualizar pagamentos"
    ON public.pagamentos FOR UPDATE
    USING (public.is_admin());

-- ─── Nota sobre o Worker ──────────────────────────────────────────────────────
-- O worker (pncp-collector) usa SUPABASE_SERVICE_ROLE_KEY que bypassa o RLS
-- completamente. As policies acima são para o painel Admin no app mobile/web,
-- que usa o ANON_KEY com JWT do usuário admin autenticado.
