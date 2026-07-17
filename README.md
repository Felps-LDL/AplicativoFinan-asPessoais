# Finanças Pessoais

Aplicação para controle de finanças pessoais: gastos, receitas (salários) e
compras parceladas, organizados por categoria (saúde, lazer, iFood, saídas,
etc).

## Stack

- **Backend**: Express + TypeScript, Prisma ORM, PostgreSQL
- **Frontend**: Next.js (App Router) + TypeScript, Tailwind CSS, shadcn/ui
- **Infraestrutura local**: PostgreSQL via Docker Compose

## Estrutura

Monorepo com dois projetos independentes, orquestrados por npm workspaces:

```
seila_po/
  backend/     API REST (Express + Prisma) — http://localhost:3001
  frontend/    Interface web (Next.js)      — http://localhost:3000
  docker-compose.yml   Postgres para desenvolvimento local
```

## Funcionalidades

- **Dashboard** — receitas, gastos e saldo do mês, com lançamentos recentes
- **Gastos** — cadastro com descrição, valor, data, categoria e forma de pagamento
- **Receitas** — salários e outras entradas
- **Compras parceladas** — informe o valor total e o número de parcelas; as
  parcelas mensais são geradas automaticamente e podem ser marcadas como pagas
- **Categorias** — categorias padrão já cadastradas (Saúde, Lazer, iFood,
  Saídas, Mercado, Transporte, Moradia, Outros), com opção de criar novas

## Como rodar

Pré-requisitos: Node.js 20+, Docker.

```bash
# 1. Suba o Postgres
docker compose up -d

# 2. Instale as dependências (backend + frontend, via workspaces)
npm install

# 3. Configure as variáveis de ambiente
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local

# 4. Rode as migrations e o seed de categorias padrão
npm run prisma:migrate -w backend
npm run prisma:seed -w backend

# 5. Suba backend e frontend juntos
npm run dev
```

A aplicação fica disponível em `http://localhost:3000` (frontend), consumindo
a API em `http://localhost:3001` (backend).

## Variáveis de ambiente

**`backend/.env`**

| Variável | Descrição | Padrão |
|---|---|---|
| `DATABASE_URL` | Connection string do Postgres | `postgresql://seila_po:seila_po@localhost:5432/seila_po?schema=public` |
| `PORT` | Porta da API | `3001` |
| `FRONTEND_URL` | Origem liberada no CORS | `http://localhost:3000` |

**`frontend/.env.local`**

| Variável | Descrição | Padrão |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL base da API consumida pelo frontend | `http://localhost:3001` |

## Scripts úteis

Rodados a partir da raiz (via workspaces):

```bash
npm run dev -w backend        # só a API, com reload automático
npm run dev -w frontend       # só o frontend
npm run typecheck -w backend  # checagem de tipos do backend
npm run lint -w frontend      # lint do frontend
npm run prisma:migrate -w backend   # nova migration
npm run prisma:seed -w backend      # popular categorias padrão
```
