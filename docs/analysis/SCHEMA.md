# Schema Reference — Confraria Pedra Branca

**Versão:** 1.0  
**Data:** 2026-06-29  
**Autora:** Dara (@data-engineer)  
**Fonte:** Supabase migrations (49 migrations, out/2025–jun/2026)  

---

## Diagrama de Entidades

```
auth.users (Supabase Auth)
    │
    ▼ ON DELETE CASCADE
profiles (id, full_name, phone UNIQUE, role, pre_registered, deleted_at)
    │
    ├──► quotas.profile_id (FK SET NULL)      -- cotas do consórcio
    ├──► member_companies.member_id (FK)       -- empresas do membro
    ├──► groups.admin_id (FK SET NULL)         -- admin do grupo
    ├──► draws.drawn_by (FK)                   -- quem executou o sorteio
    ├──► pre_registration_attempts.member_id   -- credenciais pré-cadastro
    └──── pre_registration_attempts.created_by_admin_id

companies (id, name, cnpj UNIQUE, phone, instagram, address_*)
    │
    ├──► member_companies.company_id (FK)
    └──► groups.company_id (FK SET NULL)

groups (id, name UNIQUE, admin_id, company_id, is_active, asset_value, total_quotas, monthly_value)
    │
    ├──► quotas.group_id (FK CASCADE)
    └──► draws.group_id (FK)

events (id, name, date, time, deadline, confirmation_limit, status, deleted_at)
    └──► event_confirmations.event_id (FK CASCADE)

-- Tabela herdada (status a confirmar):
members (id, profile_id?, group_id CASCADE, full_name, phone NOT NULL, status, pre_registered)
```

---

## Tabelas — Detalhamento Completo

### `auth.users` (Supabase managed)
Não modificar diretamente. Trigger `on_auth_user_created` cria `profiles` automaticamente.

---

### `profiles`
Usuário autenticado do sistema.

```sql
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT UNIQUE NOT NULL,
  role TEXT CHECK (role IN ('admin', 'group_admin', 'member')) DEFAULT 'member',
  instagram TEXT,
  address_street TEXT,
  address_number TEXT,
  address_complement TEXT,
  address_neighborhood TEXT,
  address_city TEXT,
  address_state TEXT,
  address_cep TEXT,
  pre_registered BOOLEAN,
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**Fluxo de criação:**  
Trigger → `handle_new_user()` cria profile quando `auth.users` recebe INSERT.  
Email no formato `{phone}@confraria.local` → `phone = split_part(email, '@', 1)`.

**Admin hardcoded:** `phone = '48991836483'` → sempre recebe `role = 'admin'`.

---

### `companies`
Empresa associada a membros.

```sql
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  cnpj TEXT UNIQUE,
  description TEXT,
  phone TEXT,
  instagram TEXT,
  address_street TEXT,
  address_number TEXT,
  address_complement TEXT,
  address_neighborhood TEXT,
  address_city TEXT,
  address_state TEXT,
  address_cep TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

### `groups`
Grupo de consórcio.

```sql
CREATE TABLE public.groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  admin_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  company_id UUID REFERENCES public.companies(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  asset_value NUMERIC,
  total_quotas INTEGER,
  monthly_value NUMERIC,
  adjustment_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

### `quotas`
Cotas de um grupo de consórcio.

```sql
CREATE TABLE public.quotas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
  number INTEGER NOT NULL,
  owner_name TEXT,
  profile_id UUID REFERENCES public.profiles(id),
  status TEXT CHECK (status IN ('active', 'contemplated', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

### `member_companies`
Vinculação N:N entre perfil e empresa.

```sql
CREATE TABLE public.member_companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.profiles(id),
  company_id UUID NOT NULL REFERENCES public.companies(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

### `pre_registration_attempts`
Rastreamento de credenciais de pré-cadastro.

```sql
CREATE TABLE public.pre_registration_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_by_admin_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  temporary_password_hash TEXT NOT NULL,
  password_generated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  send_method VARCHAR(20) CHECK (send_method IN ('whatsapp', 'sms')),
  send_count INTEGER NOT NULL DEFAULT 0,
  last_sent_at TIMESTAMPTZ,
  first_accessed_at TIMESTAMPTZ,
  first_access_from_ip INET,
  access_attempts INTEGER DEFAULT 0,
  max_access_attempts INTEGER DEFAULT 5,
  locked_until TIMESTAMPTZ,
  expiration_date TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '30 days'),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

### `draws`
Histórico de sorteios.

```sql
CREATE TABLE public.draws (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.groups(id),
  winner_number INTEGER NOT NULL,
  winner_position INTEGER,
  drawn_numbers INTEGER[],
  drawn_by UUID REFERENCES public.profiles(id),
  drawn_at TIMESTAMPTZ DEFAULT now()
);
```

---

### `events`
Eventos do clube.

```sql
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  time TIME NOT NULL,
  deadline TIMESTAMPTZ NOT NULL,
  confirmation_limit INTEGER NOT NULL DEFAULT 100,
  status TEXT DEFAULT 'active',
  created_by UUID REFERENCES public.profiles(id),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

### `event_confirmations`
Confirmações de presença em eventos.

```sql
CREATE TABLE public.event_confirmations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_phone TEXT NOT NULL,
  confirmed_count INTEGER CHECK (confirmed_count BETWEEN 1 AND 4),
  confirmed_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (event_id, user_phone)
);
```

---

### `prospects`
Leads/interessados ainda não convertidos.

```sql
CREATE TABLE public.prospects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  phone TEXT,
  email TEXT,
  source TEXT,
  status TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

### `business_transactions`
Transações comerciais entre membros.

```sql
CREATE TABLE public.business_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID,
  type TEXT,
  description TEXT,
  amount NUMERIC,
  transaction_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

### `activity_logs`
Auditoria de ações.

```sql
CREATE TABLE public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  action TEXT,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

---

### `members` (STATUS: HERANÇA — verificar se ainda em uso)
Tabela de membros de grupo criada nas migrations iniciais. Pode estar sendo sobreposta por `profiles`.

```sql
CREATE TABLE public.members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT NOT NULL,
  company_id UUID,
  registration_number TEXT UNIQUE,
  status TEXT CHECK (status IN ('active', 'inactive', 'pending')),
  pre_registered BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**Atenção:** Esta tabela pode ser legada. Verificar se tem dados em produção antes de qualquer remoção.

---

## Funções de Segurança

```sql
-- Verificação de admin com soft-delete
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql SECURITY DEFINER SET search_path = public STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND deleted_at IS NULL
  );
$$;

-- Criação automática de profile no signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    split_part(NEW.email, '@', 1),
    CASE WHEN split_part(NEW.email, '@', 1) = '48991836483' THEN 'admin' ELSE 'member' END
  );
  RETURN NEW;
END;
$$;
```

---

## Histórico de Migrations

| Data | Migration | Impacto |
|------|-----------|---------|
| Out/2025 | Schema inicial, RLS, segurança | Fundação |
| Nov/2025 | draws, prospects, stats functions | Core features |
| Jan/2026 | business_transactions, fix policies, infinite recursion | Bug fixes |
| Fev/2026 | pre_registration_attempts, activity_logs, soft delete | Features novas |
| Jun/2026 | cleanup_legacy_schema, cleanup_stale_data | Limpeza (pendente) |
