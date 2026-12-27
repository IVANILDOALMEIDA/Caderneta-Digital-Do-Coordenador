# Caderneta Digital: interface (apps/frontend)

Aplicação web responsiva em **React + TypeScript** (Vite). Funciona no computador e no telemóvel e cumpre os pontos mínimos de acessibilidade do enunciado (contraste, texto alternativo, uso só com teclado, etiquetas nos campos, mensagens de erro que explicam como corrigir).

## Executar

Na raiz do repositório:

```bash
pnpm install
pnpm dev           # http://localhost:3000
```

Ou, dentro de `apps/frontend`: `pnpm dev`, `pnpm build`, `pnpm test`.

## Modo de demonstração e API real

A interface fala sempre com a API através de `src/lib/http.ts`. A variável `VITE_USE_MOCK` (ficheiro `.env`, ver `.env.example`) escolhe a origem dos dados:

| `VITE_USE_MOCK` | O que acontece |
|---|---|
| `true` (por omissão) | Usa uma API simulada no navegador (`src/lib/mock`), com dados fictícios guardados em `localStorage`. Não precisa de servidor nem de base de dados. |
| `false` | Faz pedidos HTTP a `VITE_API_URL` (por omissão `http://localhost:3333`), seguindo o contrato em `docs/contrato-api.md`. |

Contas de demonstração (modo `true`): `mateus.silva` / `coord123` (coordenador, turno Manhã), `ana.costa` / `coord123` (coordenadora, turno Tarde), `direccao` / `dir123` (só leitura), `admin` / `admin123`. Todos os dados são fictícios (Lei n.º 22/11).

## Estrutura

```
src/
├── App.tsx            rotas e protecção por perfil
├── types.ts           tipos alinhados com apps/api/prisma/schema.prisma
├── auth/              sessão (login, logout, perfil)
├── lib/               http, formatação, hooks e API simulada (mock/)
├── ui/                Layout, componentes (campos, diálogo, paginação, ...)
└── pages/             uma página por ecrã
tests/smoke.test.tsx   abre todas as rotas de cada perfil e testa os fluxos principais
```

## Ecrãs por perfil

| Ecrã | Coordenador | Direcção | Administrador |
|---|---|---|---|
| Entrar, A minha conta (alterar palavra-passe) | sim | sim | sim |
| Painel (indicadores) | sim | sim | resumo de gestão |
| Alunos e ficha com histórico | consulta e edição | consulta | consulta e edição |
| Ocorrências (lista, registo, edição, detalhe, anulação) | sim (do seu turno) | consulta | não |
| Medidas (registo e estado) | sim | consulta | não |
| Encarregados, contactos | sim | não | encarregados |
| Reuniões, lembretes | sim | não | não |
| Relatório por turma (imprimir ou PDF) | sim | sim | não |
| Estrutura escolar, catálogos, utilizadores, auditoria | não | não | sim |

## Notas

- O servidor deve recusar qualquer pedido que o perfil não possa fazer. A interface só esconde os botões; a protecção real está na API.
- O token de sessão fica em `sessionStorage`. Quando a API usar *cookies* `httpOnly` (o `@fastify/cookie` já está instalado), basta mudar `src/lib/http.ts` para `credentials: 'include'`.
- Nada é apagado: ocorrências são anuladas (com motivo), medidas canceladas e alunos e utilizadores desactivados, como no modelo de dados.
