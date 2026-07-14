# DB Audit — Confraria Pedra Branca

**Versão:** 1.0  
**Data:** 2026-06-29  
**Autora:** Dara (@data-engineer) — Brownfield Discovery Fase 2  

---

## 1. Schema Completo

### Tabela: `profiles`
| Coluna | Tipo | Constraints | Observação |
|--------|------|-------------|------------|
| id | uuid | PK, FK → auth.users ON DELETE CASCADE | |
| full_name | text | NOT NULL DEFAULT '' | Default vazio é problema — perfis sem nome |
| phone | text | UNIQUE, NOT NULL | Login via telefone |
| role | text | CHECK IN ('admin','group_admin','member') | group_admin pouco usado |
| instagram | text | nullable | Campo extra |
| address_street/number/complement/neighborhood/city/state/cep | text | nullable | 7 colunas de endereço no profiles — desnormalizado |
| pre_registered | boolean | nullable | Flag de pré-cadastro |
| deleted_at | timestamptz | nullable | Soft delete |
| created_at / updated_at | timestamptz | NOT NULL DEFAULT now() | |

**Índices:** phone, role

### Tabela: `companies`
| Coluna | Tipo | Constraints |
|--------|------|-------------|
| id | uuid | PK |
| name | text | NOT NULL |
| cnpj | text | UNIQUE, nullable |
| description | text | nullable |
| phone | text | nullable |
| instagram | text | nullable |
| address_street/number/complement/neighborhood/city/state/cep | text | nullable |
| created_at / updated_at | timestamptz | NOT NULL |

**Índices:** cnpj, name

### Tabela: `groups`
| Coluna | Tipo | Constraints |
|--------|------|-------------|
| id | uuid | PK |
| name | text | UNIQUE, NOT NULL |
| description | text | nullable |
| admin_id | uuid | FK → profiles ON DELETE SET NULL |
| company_id | uuid | FK → companies ON DELETE SET NULL |
| is_active | boolean | NOT NULL DEFAULT true |
| asset_value | numeric | campo de consórcio |
| total_quotas | integer | |
| monthly_value | numeric | |
| adjustment_type | text | adicionado em migration posterior |
| created_at / updated_at | timestamptz | NOT NULL |

**Índices:** admin_id, company_id, is_active, name

### Tabela: `quotas`
| Coluna | Tipo | Constraints |
|--------|------|-------------|
| id | uuid | PK |
| group_id | uuid | FK → groups ON DELETE CASCADE |
| number | integer | NOT NULL |
| owner_name | text | nullable |
| profile_id | uuid | FK → profiles nullable |
| status | text | CHECK IN ('active','contemplated','cancelled') |
| created_at / updated_at | timestamptz | |

### Tabela: `member_companies`
| Coluna | Tipo | Constraints |
|--------|------|-------------|
| id | uuid | PK |
| member_id | uuid | FK → profiles |
| company_id | uuid | FK → companies |
| created_at | timestamptz | |

### Tabela: `pre_registration_attempts`
| Coluna | Tipo | Constraints |
|--------|------|-------------|
| id | uuid | PK |
| member_id | uuid | FK → profiles ON DELETE CASCADE |
| created_by_admin_id | uuid | FK → profiles ON DELETE CASCADE |
| temporary_password_hash | text | NOT NULL (bcrypt) |
| password_generated_at | timestamptz | NOT NULL |
| send_method | varchar(20) | CHECK IN ('whatsapp','sms') |
| send_count | integer | NOT NULL DEFAULT 0 |
| last_sent_at | timestamptz | nullable |
| first_accessed_at | timestamptz | nullable |
| first_access_from_ip | inet | nullable |
| access_attempts | integer | DEFAULT 0 |
| max_access_attempts | integer | DEFAULT 5 |
| locked_until | timestamptz | nullable |
| expiration_date | timestamptz | NOT NULL DEFAULT (NOW() + 30 days) |
| notes | text | nullable |
| created_at / updated_at | timestamptz | NOT NULL |

**Índices:** member_id, created_by_admin_id, created_at DESC, expiration_date, first_accessed_at

### Tabela: `draws`
| Coluna | Tipo | Constraints |
|--------|------|-------------|
| id | uuid | PK |
| group_id | uuid | FK → groups |
| winner_number | integer | NOT NULL |
| winner_position | integer | |
| drawn_numbers | integer[] | array de números sorteados |
| drawn_by | uuid | FK → profiles |
| drawn_at | timestamptz | |

### Tabela: `events`
| Coluna | Tipo | Constraints |
|--------|------|-------------|
| id | uuid | PK |
| name | text | NOT NULL |
| description | text | nullable |
| date | date | NOT NULL |
| time | time | NOT NULL |
| deadline | timestamptz | NOT NULL |
| confirmation_limit | integer | NOT NULL DEFAULT 100 |
| status | text | DEFAULT 'active' |
| created_by | uuid | FK → profiles |
| deleted_at | timestamptz | soft delete |

### Tabela: `event_confirmations`
| Coluna | Tipo | Constraints |
|--------|------|-------------|
| id | uuid | PK |
| event_id | uuid | FK → events ON DELETE CASCADE |
| user_phone | text | NOT NULL |
| confirmed_count | integer | CHECK (1-4) |
| confirmed_at | timestamptz | |
| UNIQUE | — | (event_id, user_phone) |

### Tabela: `business_transactions`
| Coluna | Tipo |
|--------|------|
| id, member_id, type, description, amount, transaction_date, etc. | vários |

### Tabela: `prospects`
| Coluna | Tipo |
|--------|------|
| id, name, phone, email, source, status, notes, etc. | vários |

### Tabela: `activity_logs`
| Coluna | Tipo |
|--------|------|
| id, user_id, action, entity_type, entity_id, metadata, created_at | vários |

---

## 2. Funções e Triggers

| Função | Tipo | Propósito |
|--------|------|-----------|
| `is_admin()` | SECURITY DEFINER, STABLE | Check de admin com soft delete (`deleted_at IS NULL`) |
| `handle_new_user()` | SECURITY DEFINER, trigger | Cria profile após auth.users INSERT |
| `update_updated_at_column()` | trigger | Atualiza updated_at em todas as tabelas |
| `handle_updated_at()` | trigger | Versão alternativa do mesmo (duplicata) |

**Trigger `on_auth_user_created`:** cria profile com `phone = split_part(email, '@', 1)` — padrão do sistema de pré-cadastro onde email é `{phone}@confraria.local`.

---

## 3. Padrão RLS

O sistema usa **duas abordagens** (inconsistência):

### Abordagem antiga (migrations iniciais)
```sql
-- Subquery inline — causa recursão em algumas versões do Postgres
EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
```

### Abordagem nova (post-hardening)
```sql
-- Função SECURITY DEFINER — correto, evita recursão
is_admin()
```

Tabelas antigas (`profiles`, `companies`, `groups`, `members`) ainda usam subquery inline em algumas policies. Tabelas novas (`pre_registration_attempts`, `events`) usam `is_admin()`.

---

## 4. Problemas Identificados

### 4.1 Tabela `members` vs `profiles` — DUPLICAÇÃO CRÍTICA
O sistema possui **duas entidades de membro**:
- `profiles` — usuário autenticado (auth.users), com dados de contato
- `members` — tabela de membro de grupo (com `profile_id` opcional)

Na prática, o código usa `profiles` para tudo. A tabela `members` existe mas parece estar pouco utilizada nas queries principais. Isso cria confusão e pode levar a inconsistências de dados.

**Verificação necessária:** quantas rows há em `members` vs `profiles`? Os dados são espelhados ou divergem?

### 4.2 `full_name DEFAULT ''` em profiles
Perfis criados via pré-cadastro são inseridos com `full_name = ''`. O admin precisa preencher o nome depois. Não há constraint que obrigue o nome após o primeiro login.

### 4.3 N+1 na página de grupos
`groups/page.tsx` faz um `Promise.all` com uma query separada por grupo para buscar quotas:
```typescript
const groupsWithQuotas = await Promise.all(
  groups.map(async (group) => {
    const { data } = await supabase.from('quotas').select('status').eq('group_id', group.id)
  })
)
```
Com N grupos, isso gera N+1 queries. Deveria ser uma única query com `JOIN` ou `GROUP BY`.

### 4.4 `handle_updated_at()` duplicada
Existe `update_updated_at_column()` e `handle_updated_at()` — dois triggers com a mesma função. Apenas uma deveria existir.

### 4.5 RLS inconsistente entre tabelas antigas e novas
Metade das tabelas usa subquery inline, metade usa `is_admin()`. Em cenários de alta concorrência, a subquery inline pode ter performance inferior.

### 4.6 Migrações de backup não aplicadas
Pasta `_backup_duplicates` dentro de `migrations/` contém SQL que não foi processado pelo Supabase. Risco de confusão sobre o que está aplicado.

### 4.7 Migration 20260624 — schema legado não removido
As migrations de junho 2026 existem (`cleanup_legacy_schema`, `cleanup_stale_data`) mas **dependem de Fabio rodar o audit SQL primeiro** (Story 2.2 bloqueada). O schema legado ainda está presente.

---

## 5. Recomendações

| Ação | Prioridade | Esforço |
|------|-----------|---------|
| Decidir: manter ou remover tabela `members`; migrar dados se necessário | Alta | G |
| Padronizar todas as RLS policies para `is_admin()` | Média | M |
| Resolver N+1 na query de grupos (JOIN direto) | Alta | P |
| Remover função `handle_updated_at()` duplicada | Baixa | P |
| Aplicar migrations 20260624 (depende de audit de Fabio) | Alta | P |
| Adicionar constraint NOT NULL em `full_name` após migração | Média | P |
