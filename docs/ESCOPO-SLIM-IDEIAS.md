# Confraria Pedra Branca — Escopo Slim (Documento de Ideias Consolidado)

> **Status:** IDEAÇÃO CONSOLIDADA — norte de produto. Ainda **não é** plano de execução nem story.
> **Versão:** 1.0 (consolidada)
> **Criado em:** 2026-07-08
> **Facilitado por:** Atlas (@analyst) · **Decisões:** Fabio Brunning
> **Origem:** Enxugar o sistema (cadastro de membros pesado demais + evoluir grupos/cotas/sorteio).

---

## 1. O Norte

O sistema está funcional, porém **pesado e fragmentado**. A decisão é de **produto/escopo**: **cortar o supérfluo** e concentrar o sistema em duas coisas — **cadastro de membros (slim)** e **grupos/cotas/sorteio (dinâmico e auditável)**.

Princípios:
- **Menos superfície, mais eficiência.**
- Trabalho **100% local** — **sem deploy** por enquanto.
- Reaproveitar o que já foi implementado no sorteio (EPIC-4).

---

## 2. Escopo — o que fica e o que sai

### ✅ Fica
| Área | Observação |
|------|-----------|
| 🏠 Página inicial (o site) | Ajustes pontuais (ver §3) |
| 🔐 Login → menu → área de membros | Login por **celular + senha** (já existe) |
| 👤 Cadastro / perfil do membro | Versão **slim** (ver §5) |
| 🎯 Grupos, Cotas e Sorteio | **Mantém e evolui** — foco de melhoria |

### 🗑️ Sai (remover código + tabelas)
Empresas · Transações de Negócios · Eventos + RSVP · Interessados/Prospects (+ "quero-conhecer") · Membros Pendentes · Pré-Cadastro (engine completa) · Dashboard órfão / Relatórios.

### 🧭 Menu lateral final (área de membro)
**Meu Perfil · Membros · Grupos e Cotas.**
As ações de admin (criar/editar grupo, cadastrar/editar cotas, rodar sorteio) vivem **dentro** dessas seções, visíveis só para admin.

---

## 3. Home pública

- **Mantém** o site atual.
- **Remove** a seção "Empresas" da home + o endpoint `/api/public/companies`.
- **Remove** links para `quero-conhecer`.
- **Adiciona** um botão/link **"Tenho interesse"** que abre o **WhatsApp da Confraria**:
  **(48) 99667-9017** → `https://wa.me/5548996679017`.

---

## 4. Acesso & Autenticação

- **Login:** **celular + senha** (o sistema mapeia `celular → {telefone}@confraria.local` internamente — já funciona assim hoje).
- **Criação (admin):** admin cadastra a pessoa (nome, e-mail, celular) → sistema gera uma **senha temporária** → admin **copia login + senha temporária** e envia por fora (WhatsApp manual etc.). **Sem envio automático / sem Twilio.**
- **1º acesso:** a pessoa entra com a senha temporária e o sistema **pede para trocar a senha**.
- **Esqueci a senha:** **sem self-service** — o membro **solicita nova senha ao admin** (mensagem na tela: *"Solicite uma nova senha ao admin."*). O admin usa a ação **"Regenerar senha"** (gera nova temporária + copia).

---

## 5. Membros (cadastro slim)

### Campos
- **Celular** → é o **login**
- **Senha** → definida pela própria pessoa (após a temporária)
- **Nome**
- **E-mail**
- **Celular** (contato)

### Permissões
- **Membro:** edita **todo o próprio cadastro**, inclusive a **própria senha**.
- **Admin:** edita / cria / **exclui** tudo (membros, cotas, grupos).
  - **Toda exclusão pede confirmação.**
- **Cadastro e edição de cotas:** **só admin.**

### Regras
- **Telefone único** (impedir duplicado).
- **1º admin (semente):** Fabio Brunning · brunning.fabio@gmail.com · (48) 99183-6483. Novos admins são promovidos por um admin.
- A lista de **Membros** é visível na área de membro (networking).

### Modelo de dados
- **`profiles` é a base** (cadastro que é o login; as cotas referenciam `profiles.id`).
- **Pré-cadastro mínimo:** uma tabela enxuta com **só celular + senha temporária**, transitória até a pessoa definir a senha real.
- A tabela **`members`** (legada) só será consolidada/removida **após audit + snapshot**.

---

## 6. Grupos & Cotas

### Vínculo
- No **grupo**, o admin **linka** o membro às cotas que ele participa.
- No **perfil** do membro, ele vê **as cotas em que participa**.
- Um membro **pode ter várias cotas** (mesmo grupo ou grupos diferentes).
- Uma cota pode ficar **vazia** (não aderida).

### Status da cota
- `ativa` ↔ `contemplada` — o admin pode **alterar a qualquer momento** (hoje isso trava depois de salvar o grupo; **corrigir**).

### Editar grupo após criado (ajuste por adesão parcial)
Cenário real: o grupo é planejado com X cotas, mas nem todas são aderidas. Depois do **1º sorteio** percebe-se que entraram menos pessoas (ex.: planejei 25, aderiram 18). O admin precisa **reequilibrar**:
- **Reduzir a quantidade de cotas** — remove as de **número mais alto** (ex.: 20→18 exclui as cotas 19 e 20), que devem estar **vazias/não aderidas**.
- **Ajustar a quantidade de parcelas.**
- **Ajustar o valor do prêmio** (menos gente = prêmio recalculado).

**Regras:**
- Funciona **mesmo após o grupo já ter rodado sorteio** (hoje trava — **bug a corrigir**).
- Só remove cota **vazia**. **Cota ativa com membro ou já contemplada NUNCA é excluída.**
- Editar um grupo que ainda tem **cotas ativas** faz o grupo **reabrir**.
- Só o **admin** faz o ajuste.

### Finalizar grupo
- Admin tem a ação **"Finalizar grupo"** (encerrar).
- Grupo finalizado **sai da área de visualização** (some da lista de grupos ativos).
- Pode existir uma visão de **"arquivados/encerrados"** para consulta (a confirmar na execução).

---

## 7. Sorteio

### Base já implementada (EPIC-4 — aguardando deploy, ver §9)
- Execução em **RPC Postgres atômica** (sem inconsistência de banco).
- Sorteio **decidido no servidor**, com **seed auditável** (fim do `Math.random()` no navegador).
- **Modo apresentação slim** (tela cheia, número gigante, troféu, "Copiar WhatsApp").

### Mecânica
- **Só cotas `active` entram no sorteio.** Cada grupo sorteia entre as suas cotas ativas.
- **Gatilho manual** — o admin inicia o sorteio quando quiser.
- **Sem notificação automática** — o admin comunica o resultado por fora.

### Editar um sorteio já realizado (venda/transferência de cota)
Uso: o ganhador **vende a cota para outro membro do grupo**. O admin:
1. Faz **manualmente, dois cliques**, a troca de status entre as cotas envolvidas (a que sai de `contemplada` → `ativa`; a que entra `ativa` → `contemplada`).
2. Entra no sorteio e adiciona uma **observação** (ex.: *"cota vendida para Fulano; contemplação passou para a cota #X"*).

**Regras de auditoria:**
- Editar o sorteio = **só adicionar observação**. **Nunca** corrige/anula o vencedor.
- O **ganhador original permanece** no histórico. A observação **acrescenta**, não reescreve.
- A observação fica vinculada ao **sorteio** **e** à **cota**.

### Histórico de sorteios
Cada sorteio realizado vira um registro com:
- **Número da cota ganhadora**
- **Nome do ganhador** (membro linkado à cota no momento do sorteio)
- **Data** do sorteio
- **Observação** (opcional — venda/transferência)

**Visibilidade:** o **membro** vê o histórico de ganhadores **do grupo dele**; o histórico **cross-grupo** é **só admin**.

> O campo legado `winner_position` **é descartado** — não faz sentido para o negócio.

---

## 8. Perfil / visão do membro

- Vê **apenas os grupos em que participa**.
- Ao abrir um grupo dele: vê **todas as cotas** daquele grupo + o **histórico de ganhadores** do grupo.
- **Não** acessa a **área de rodar sorteio** (execução é só admin).
- Edita o **próprio cadastro** e a **própria senha**.

---

## 9. Faxina técnica & dados

- **Remover** código + tabelas dos módulos cortados: `companies`, `member_companies`, `events*`, `prospects`, `leads`, `closed_deals`, `business_transactions`, `pre_registration_attempts` + rotas + libs (`pre-registration`, `twilio`, `rate-limit`).
- **`members` (legada):** só após **audit + snapshot** — não remover antes.
- Respeitar **ordem de FK**; **snapshot do banco antes** de qualquer operação destrutiva.
- Migrations destrutivas já existentes seguem **bloqueadas** (exigem audit + snapshot).
- **Deploy:** nada agora — trabalho local.

### Deployment gap do sorteio (importante)
O **banco de produção** já tem a lógica nova (atômica + server-side). Mas o **código do app** está **local, não deployado** — o site no ar ainda roda o sorteio antigo (client-side). Ativar de verdade = commit + push + deploy (decisão futura, fora deste ciclo).

---

## 10. Pendências de execução (não são ideias — detalhes a resolver ao construir)

- **UI da lista de membros:** colunas e status (ex.: "acesso enviado" / "já acessou").
- **Excluir membro com cota ativa/contemplada:** definir guarda (bloquear ou desvincular).
- **Audit da tabela `members`** antes de consolidar/dropar.
- **Aba de grupos arquivados/encerrados:** manter para consulta?
- **`winner_position`:** dropar do schema (com snapshot).

---

## 11. Próximo passo

Quando Fabio quiser sair da ideação: handoff para **@pm/@sm** transformarem este escopo em **Epic + stories**, reaproveitando o **EPIC-4** (sorteio) já implementado e criando as stories novas de **cadastro slim**, **edição de grupo/cota**, **transferência + observação**, **histórico** e **faxina técnica**.

---

## 12. Referências

| Documento | Papel |
|-----------|-------|
| `docs/brownfield-architecture.md` | Estado real geral do sistema |
| `docs/brownfield-architecture-consorcio-sorteio.md` | Impact analysis do sorteio (mecânica, animação/reveal, bugs) |
| `docs/08-STORIES/EPIC-4-CONSORCIO-SORTEIO-HARDENING.md` | Épico do sorteio (4.1–4.4, já implementado) |
| `docs/08-STORIES/EPIC-3-BROWNFIELD-IMPROVEMENTS.md` | Épico de modernização (parte substituída por este escopo slim) |
| `docs/analysis/TECHNICAL-DEBT-REPORT.md` | Relatório executivo de dívida técnica |

---

## Change Log

| Data | Autor | Mudança |
|------|-------|---------|
| 2026-07-08 | Atlas (@analyst) + Fabio | Documento de ideias consolidado (v1.0) — escopo slim completo |
