-- Criar Enums
CREATE TYPE cliente_status AS ENUM ('ATIVO', 'AGUARDANDO ATIVACAO', 'INADIMPLENTE', 'CANCELADO');
CREATE TYPE cliente_plano AS ENUM ('ESSENCIAL', 'PROFISSIONAL');

-- Tabela de Clientes
CREATE TABLE public.clientes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    nome TEXT NOT NULL,
    empresa TEXT NOT NULL,
    cnpj TEXT UNIQUE,
    whatsapp TEXT,
    email TEXT NOT NULL UNIQUE,
    estado TEXT,
    nicho TEXT,
    valor_minimo NUMERIC,
    plano cliente_plano DEFAULT 'ESSENCIAL',
    status cliente_status DEFAULT 'AGUARDANDO ATIVACAO',
    data_cadastro TIMESTAMPTZ DEFAULT NOW(),
    data_vencimento TIMESTAMPTZ,
    nota_interna TEXT
);

-- Tabela de Alertas
CREATE TABLE public.alertas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id UUID REFERENCES public.clientes(id) ON DELETE CASCADE NOT NULL,
    titulo TEXT NOT NULL,
    orgao TEXT NOT NULL,
    valor_estimado NUMERIC,
    estado TEXT,
    municipio TEXT,
    prazo_proposta TIMESTAMPTZ,
    resumo TEXT,
    relevancia TEXT,
    link_edital TEXT,
    data_envio TIMESTAMPTZ DEFAULT NOW(),
    canal_envio TEXT,
    lido BOOLEAN DEFAULT FALSE
);

-- Tabela de Pagamentos
CREATE TABLE public.pagamentos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id UUID REFERENCES public.clientes(id) ON DELETE CASCADE NOT NULL,
    valor NUMERIC NOT NULL,
    data_pagamento TIMESTAMPTZ DEFAULT NOW(),
    metodo TEXT,
    status TEXT DEFAULT 'PENDENTE',
    referencia_mes TEXT
);

-- Row Level Security (RLS)
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alertas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagamentos ENABLE ROW LEVEL SECURITY;

-- Políticas para Clientes
-- Admin: Acesso total (assumindo que verificamos claims JWT ou por email, aqui usamos uma flag is_admin em metadata ou apenas policy simplificada)
-- Para simplificar, clientes podem ler/atualizar apenas seus próprios registros.
CREATE POLICY "Clientes podem ver próprio perfil"
    ON public.clientes FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Clientes podem editar próprio perfil"
    ON public.clientes FOR UPDATE
    USING (auth.uid() = user_id);

-- (Os Admins poderiam usar Service Role Key no backend ou uma policy com auth.jwt()->>'email' = 'admin@licitaradar.com.br')

-- Políticas para Alertas
CREATE POLICY "Clientes podem ver próprios alertas"
    ON public.alertas FOR SELECT
    USING (cliente_id IN (SELECT id FROM public.clientes WHERE user_id = auth.uid()));

CREATE POLICY "Clientes podem marcar alertas como lidos"
    ON public.alertas FOR UPDATE
    USING (cliente_id IN (SELECT id FROM public.clientes WHERE user_id = auth.uid()));

-- Políticas para Pagamentos
CREATE POLICY "Clientes podem ver próprios pagamentos"
    ON public.pagamentos FOR SELECT
    USING (cliente_id IN (SELECT id FROM public.clientes WHERE user_id = auth.uid()));

-- Função para criar cliente quando o usuário do Auth é cadastrado (Opcional, se usar trigger)
-- Faremos via código da aplicação na "Etapa 1" de cadastro.

-- Triggers para atualização da coluna updated_at (opcional mas recomendado)
