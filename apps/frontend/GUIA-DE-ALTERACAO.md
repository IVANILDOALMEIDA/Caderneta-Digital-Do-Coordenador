# Guia para alterar a aplicação (React)

Este guia explica **onde está cada coisa** e **como mudá-la**, com receitas passo a passo. Todos os exemplos são tirados do próprio projecto. Leia primeiro as secções 1 a 3; as receitas (secção 4) consultam-se quando for preciso.

---

## 1. Ver as alterações a acontecer

```bash
pnpm install        # só na primeira vez (na raiz do repositório)
pnpm dev            # abre http://localhost:3000
```

- Ao guardar um ficheiro, o navegador actualiza **sozinho** (isto chama-se *hot reload*).
- Se escrever código com erro, aparece um ecrã vermelho no navegador com a mensagem e o ficheiro. Corrija e guarde.
- Antes de enviar alterações para o GitHub, corra os dois comandos abaixo, dentro de `apps/frontend`. Se os dois passarem, o essencial está bem:

```bash
pnpm typecheck      # verifica os tipos (apanha erros de escrita e campos em falta)
pnpm test           # abre todas as páginas de cada perfil e testa os fluxos principais
```

**Entrar na aplicação (modo local):** por omissão a interface usa uma API simulada no navegador (ver secção 5). Contas: `mateus.silva` / `coord123` (coordenador), `ana.costa` / `coord123`, `direccao` / `dir123` (só leitura), `admin` / `admin123`.

---

## 2. Mapa: «quero mudar X» → ficheiro

| Quero mudar… | Ficheiro |
|---|---|
| Nome da aplicação, nome da escola, ano lectivo, indicativo do WhatsApp | `src/config.ts` |
| Cores, tipo de letra, tamanhos, arredondamento dos cantos | `src/index.css` (variáveis no topo, em `:root`) |
| Texto do ecrã de entrada (frase grande, descrição) | `src/pages/Login.tsx` |
| Itens do menu lateral, ícones e quem os vê | `src/ui/Layout.tsx` (lista `MENU`) |
| Que perfil pode abrir cada página | `src/App.tsx` |
| Mensagem pré-escrita do WhatsApp | `src/lib/whatsapp.ts` (função `mensagemEncarregado`) |
| Nomes mostrados dos estados, gravidades, funções | `src/lib/format.ts` (`ESTADO_LABEL`, `GRAVIDADE_LABEL`, …) |
| Cores das etiquetas de estado | `src/lib/format.ts` (`ESTADO_TONE`) e `src/index.css` (`.chip-ok`, `.chip-warn`, …) |
| Campos de um formulário | A página respectiva em `src/pages/` (por exemplo `Alunos.tsx` para o formulário de aluno) |
| Colunas de uma tabela | A página respectiva em `src/pages/` |
| Indicadores do painel | `src/pages/Dashboard.tsx` |
| Botões, campos, diálogos, paginação (peças reutilizáveis) | `src/ui/components.tsx` |
| Ícones | `src/ui/Icon.tsx` |
| Tipos dos dados (forma de um aluno, ocorrência, …) | `src/types.ts` |
| Dados de demonstração | `src/lib/mock/db.ts` |
| «Servidor» simulado | `src/lib/mock/server.ts` |
| Como a interface fala com a API real | `src/lib/http.ts` |

---

## 3. React em 10 minutos, com exemplos deste projecto

### 3.1 Componente = função que devolve ecrã

Cada ficheiro em `src/pages/` exporta uma função que devolve **JSX** (HTML dentro de JavaScript). Exemplo mínimo:

```tsx
export default function Sobre() {
  return (
    <div className="page">
      <h1>Sobre</h1>
      <p>Texto da página.</p>
    </div>
  )
}
```

Regras do JSX: usa-se `className` (e não `class`); tudo tem de estar dentro de **um só** elemento (por isso o `<div>` à volta); JavaScript escreve-se entre chavetas: `{nome}`.

### 3.2 Props = argumentos do componente

Um componente recebe informação de quem o usa:

```tsx
<Button variant="secondary" small onClick={guardar}>Guardar</Button>
```

`variant`, `small` e `onClick` são *props*. Veja `src/ui/components.tsx` para ver como o `Button` as recebe.

### 3.3 Estado = memória do componente (`useState`)

```tsx
const [nome, setNome] = useState('')      // valor actual e função para o mudar
<input value={nome} onChange={(e) => setNome(e.target.value)} />
```

Quando se chama `setNome(...)`, o React **volta a desenhar** o componente com o valor novo. Nunca mude `nome` directamente. Os formulários do projecto (`TextField`, `SelectField`) funcionam assim: o valor vive no estado da página e o campo avisa a página quando muda (`onChange={(v) => set('local', v)}`).

### 3.4 Carregar dados: o hook `useApi`

```tsx
const { data, loading, error, reload } = useApi<Pagina<Aluno>>('/alunos', { q: 'ana', page: 1 })
```

- `loading` é `true` enquanto os dados chegam; `error` tem a mensagem se falhar; `data` tem o resultado; `reload()` volta a pedir.
- Quando os parâmetros mudam (por exemplo `q`), o pedido repete-se sozinho.
- Passar `null` no caminho (`useApi(null)`) significa «não carregar ainda».

O padrão repete-se em todas as páginas: mostrar `Loading`, ou `ErrorBox`, ou os dados.

### 3.5 Mostrar condições e listas

```tsx
{loading && <Loading />}                                   // só aparece se loading for true
{data.items.map((a) => <tr key={a.id}>…</tr>)}             // uma linha por aluno; key é obrigatório e único
{pode('COORDENADOR') && <Button>Anular</Button>}           // só para o coordenador
```

### 3.6 Rotas = endereços

Em `src/App.tsx`, cada `<Route path="alunos/:id" element={<AlunoFicha />} />` liga um endereço a uma página. Dentro da página, `useParams()` dá o `:id`. Para navegar usa-se `<Link to="/alunos">` ou `useNavigate()`.

### 3.7 Perfis

`const { pode, user } = useAuth()` dá o utilizador e a função `pode('COORDENADOR', 'ADMINISTRADOR')`, que diz se o perfil está na lista. **Importante:** esconder um botão não protege nada. A protecção real (recusar o pedido) tem de existir na API.

### 3.8 O caminho de um clique até aos dados

```
Página (src/pages/…)  →  useApi / post / patch (src/lib/http.ts)  →  API real  ou  mock (src/lib/mock/server.ts)
```

A página não sabe se os dados vêm da API real ou do mock. É isso que permite trabalhar sem a API pronta.

---

## 4. Receitas

### 4.1 Mudar as cores

Abra `src/index.css` e altere as variáveis no topo:

```css
:root {
  --marinho: #172a3b;   /* barra lateral e botões principais */
  --terracota: #e59d6a; /* marca e destaques em fundo escuro */
  --destaque: #a4562d;  /* texto de destaque em fundo claro */
  --fundo: #f5f2ec;     /* fundo das páginas */
}
```

Guarde e veja. Se escolher cores novas, confirme que o texto continua legível (contraste de pelo menos 4,5 para 1; ferramenta: «WebAIM Contrast Checker»). O enunciado exige contraste suficiente.

### 4.2 Mudar o tipo de letra

1. `pnpm add @fontsource-variable/inter` (ou outro tipo de letra do site fontsource.org), dentro de `apps/frontend`.
2. Em `src/main.tsx`, troque `import '@fontsource-variable/manrope'` por `import '@fontsource-variable/inter'`.
3. Em `src/index.css`, mude `--fonte: 'Inter Variable', …`.

O tipo de letra fica dentro da aplicação, por isso funciona sem internet.

### 4.3 Mudar nome da escola, ano lectivo e indicativo

Só em `src/config.ts`:

```ts
escolaNome: '***********',   // ← ponha o nome real
anoLectivo: '*****',
indicativoPais: '***',
```

### 4.4 Mudar a mensagem do WhatsApp

Em `src/lib/whatsapp.ts`:

```ts
return `${saudacao()}, ${nomeEncarregado}. Fala ${coordenador}, coordenador(a) de turno do ${CONFIG.escolaNome}${aluno}. Podemos conversar?`
```

Altere o texto entre os acentos graves. O texto é só uma sugestão: o coordenador pode editá-lo no WhatsApp antes de enviar. O número é convertido para o formato internacional (9 dígitos → `244` + número).

### 4.5 Mudar a frase do ecrã de entrada

Em `src/pages/Login.tsx`, procure `login-title` e `login-lead` e mude os textos. A palavra com cor de destaque está dentro de `<span className="accent">…</span>`.

### 4.6 Acrescentar uma página nova (exemplo: «Sobre»)

1. **Crie** `src/pages/Sobre.tsx`:

```tsx
import { usePageTitle } from '../lib/hooks'
import { Card, PageHeader } from '../ui/components'

export default function Sobre() {
  usePageTitle('Sobre')                       // título do separador do navegador
  return (
    <div className="page">
      <PageHeader title="Sobre" subtitle="Informação sobre a aplicação." />
      <Card title="Versão">
        <p>Caderneta Digital 1.0</p>
      </Card>
    </div>
  )
}
```

2. **Registe a rota** em `src/App.tsx`: junte `import Sobre from './pages/Sobre'` no topo e, junto das outras rotas:

```tsx
<Route path="sobre" element={<Sobre />} />
```

(Para limitar a um perfil: `<Perfis perfis={ADMIN}><Sobre /></Perfis>`.)

3. **Ponha no menu**, em `src/ui/Layout.tsx`, dentro de `MENU`:

```ts
{ to: '/sobre', label: 'Sobre', icon: 'book', perfis: TODOS },
```

4. Se quiser que o caminho de navegação (migalhas) mostre «Sobre», acrescente `sobre: 'Sobre'` em `NOMES`, no mesmo ficheiro.

### 4.7 Acrescentar um campo a um formulário (exemplo: «Morada» do aluno)

Um campo novo passa por **vários sítios**, porque os dados percorrem o caminho inteiro. Ordem sugerida:

1. **Base de dados (API):** em `apps/api/prisma/schema.prisma`, no modelo `Aluno`, acrescente `morada String?` e crie a migração (`pnpm prisma migrate dev`). *(Sem isto a API real não guarda o campo.)*
2. **Tipo:** em `src/types.ts`, na interface `Aluno`, acrescente `morada: string | null`.
3. **Formulário:** em `src/pages/Alunos.tsx`, no `AlunoFormModal`:
   - no estado inicial: `morada: aluno?.morada ?? ''`;
   - no ecrã, junto aos outros campos:
     ```tsx
     <TextField label="Morada" value={f.morada} onChange={(v) => set('morada', v)} error={erros.morada} />
     ```
   - na função `gravar`, o `body` já leva `...f`, por isso `morada` segue sozinha.
4. **Mostrar:** em `src/pages/AlunoFicha.tsx`, no `subtitle` do `PageHeader`, acrescente `{a.morada}`.
5. **Simulação:** em `src/lib/mock/db.ts`, acrescente `morada` ao tipo `RawAluno` e aos alunos criados; em `src/lib/mock/server.ts`, nas rotas `POST /alunos` e `PATCH /alunos/:id`, guarde `morada: c.body.morada ?? null`.
6. **Documentação:** actualize `docs/contrato-api.md`.
7. Corra `pnpm typecheck`: o compilador aponta tudo o que ficou por actualizar.

Se o campo for **obrigatório**, valide-o em `gravar` (veja como está feito para `nomeCompleto`) e na API.

### 4.8 Acrescentar uma coluna a uma tabela

Numa página, por exemplo `src/pages/Alunos.tsx`, são sempre dois sítios: o cabeçalho e a linha.

```tsx
<thead><tr> … <th scope="col">Morada</th> </tr></thead>
<tbody>{data.items.map((a) => (<tr key={a.id}> … <td>{a.morada}</td> </tr>))}</tbody>
```

### 4.9 Acrescentar um filtro a uma lista

Exemplo: filtrar alunos por «activo». Veja `src/pages/Alunos.tsx`; o padrão é:

1. Estado do filtro: `const [mostrar, setMostrar] = useState('true')`.
2. Campo no ecrã: `<SelectField label="Estado" value={mostrar} onChange={setMostrar} options={[…]} />`.
3. Enviar o valor no pedido: `useApi('/alunos', { …, activo: mostrar })`.
4. Se for a API real, o caminho tem de aceitar esse parâmetro (ver `docs/contrato-api.md`); no mock, acrescente a condição na rota `GET /alunos`, em `src/lib/mock/server.ts`.

### 4.10 Mostrar ou esconder algo por perfil

```tsx
const { pode } = useAuth()
{pode('COORDENADOR') && <Button onClick={…}>Anular</Button>}
```

Para esconder uma página inteira, use o componente `Perfis` em `src/App.tsx` (ver exemplos lá). Lembre-se: a API deve recusar também.

### 4.11 Mudar nomes de estados, gravidades e outros textos fixos

Em `src/lib/format.ts`:

```ts
export const ESTADO_LABEL = { PENDENTE: 'Pendente', EM_CURSO: 'Em curso', … }
```

Mude só o texto à direita. **Não mude** os nomes à esquerda (`PENDENTE`, …): são os valores da base de dados. Para acrescentar um estado novo, acrescente-o primeiro ao `enum` no `schema.prisma`, depois a `src/types.ts` (tipo `EstadoMedida`) e por fim a `ESTADO_LABEL` e `ESTADO_TONE`; o compilador diz o que falta.

### 4.12 Acrescentar um indicador ao painel

Em `src/pages/Dashboard.tsx`, dentro de `PainelGestao`:

```tsx
<Indicador icon="users" nome="Alunos activos" valor={data.alunosActivos} />
```

`data` vem de `GET /dashboard`; por isso o campo novo (`alunosActivos`) tem de ser devolvido pela API (e acrescentado ao tipo `DashboardDados`, em `src/types.ts`, e à rota `/dashboard` do mock). Os ícones disponíveis estão em `src/ui/Icon.tsx`.

### 4.13 Acrescentar um ícone

Em `src/ui/Icon.tsx`: junte o nome a `IconName` e o desenho a `CAMINHOS`. Procure ícones de traço de 24×24 (por exemplo em lucide.dev) e copie o valor do atributo `d` de cada `<path>`.

### 4.14 Ligar a interface à API real

1. Crie `apps/frontend/.env` (copie de `.env.example`) com:
   ```
   VITE_USE_MOCK=false
   VITE_API_URL=http://localhost:3333
   ```
2. Reinicie `pnpm dev` (as variáveis só são lidas no arranque).
3. A API tem de responder aos caminhos de `docs/contrato-api.md`. Se um pedido falhar, abra as «Ferramentas de programador» do navegador (F12), separador **Rede** (*Network*), e veja o pedido e a resposta.
4. A API só aceita pedidos de `http://localhost:3000` (CORS). Se mudar a porta da interface, mude também a configuração da API.

### 4.15 Repor os dados de demonstração

No navegador: F12 → separador **Aplicação** (*Application*) → **Armazenamento local** → apague a chave `cdc-mock-db-v2` e recarregue a página. Ou, na consola do navegador: `localStorage.removeItem('cdc-mock-db-v2'); location.reload()`.

### 4.16 Mudar os dados de demonstração

Em `src/lib/mock/db.ts`, função `seed()`: nomes dos alunos, utilizadores, ocorrências. Depois de mudar, **aumente a versão** da chave (`'cdc-mock-db-v2'` → `'cdc-mock-db-v3'`) para o navegador recarregar os dados novos.

---

## 5. Como está organizado

```
src/
├── config.ts          valores que se repetem (nome, escola, ano lectivo, indicativo)
├── index.css          todo o aspecto visual
├── main.tsx           arranque da aplicação
├── App.tsx            rotas e protecção por perfil
├── types.ts           forma dos dados (espelha o schema.prisma)
├── auth/              sessão: login, logout, perfil
├── lib/
│   ├── http.ts        pedidos à API (real ou simulada)
│   ├── hooks.ts       useApi (carregar dados), useDebounced, usePageTitle
│   ├── format.ts      datas, textos dos estados, ajudas
│   ├── whatsapp.ts    link e mensagem do WhatsApp
│   └── mock/          API simulada (db.ts = dados, server.ts = rotas)
├── ui/                Layout (menu e topo), componentes, ícones, avisos
└── pages/             uma página por ecrã
```

---

## 6. Erros comuns

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| Ecrã em branco | Erro de JavaScript | F12 → **Consola**: a mensagem diz o ficheiro e a linha |
| `Property 'x' does not exist on type …` | Usou um campo que o tipo não tem | Acrescente o campo a `src/types.ts` ou corrija o nome |
| `Caminho não encontrado` (404) | Chamou um endereço que o mock (ou a API) não tem | Crie a rota em `src/lib/mock/server.ts` ou na API |
| `Warning: Each child in a list should have a unique "key"` | Faltou `key` num `.map(...)` | Acrescente `key={x.id}` ao primeiro elemento |
| A alteração no mock não aparece | Os dados estão guardados no navegador | Veja 4.15 e 4.16 |
| `Cannot read properties of undefined` | Usou `data.x` antes de os dados chegarem | Confirme `data` primeiro: `{data && …}` |
| Erro de CORS com a API real | Porta da interface diferente de 3000 | Use a porta 3000 (`vite.config.ts` já a fixa) |
| `Não foi possível contactar o servidor` | A API não está a correr | `pnpm dev:api` e confirme `VITE_API_URL` |

---

## 7. Glossário

- **Componente**: função que devolve um bocado de ecrã.
- **JSX**: o «HTML» escrito dentro do JavaScript.
- **Props**: informação que um componente recebe de quem o usa.
- **Estado (`useState`)**: valor que o componente guarda e que, ao mudar, redesenha o ecrã.
- **Hook**: função que começa por `use` e dá poderes a um componente (`useState`, `useEffect`, `useApi`).
- **Rota**: ligação entre um endereço (`/alunos`) e uma página.
- **Mock**: versão de mentira de uma coisa, aqui a API.
- **TypeScript**: JavaScript com tipos; o compilador avisa quando os dados não batem certo.

---

