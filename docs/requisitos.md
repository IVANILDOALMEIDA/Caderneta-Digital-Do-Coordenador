# Requisitos - Caderneta Digital do Coordenador

Documento elaborado no âmbito da Sprint 1 (Issue #8 - A10a).  
**Fonte:** Ian Sommerville, *Software Engineering*, capítulos 3, 4 e 5.

---

## 1. Actores e perfis de utilizador

| Actor / Perfil | Descrição e objectivo | Permissões principais |
|---|---|---|
| **Administrador** | Gere a estrutura técnica e organizacional do sistema. | Gerir contas de utilizadores e perfis; gerir anos lectivos, turnos, cursos, turmas e alunos; manter catálogos de tipos de ocorrência e medidas; consultar registos de auditoria. |
| **Coordenador de turno** | Acompanha os alunos e as turmas do seu turno no dia-a-dia. | Registar e editar ocorrências do seu turno; associar e acompanhar medidas aplicadas; consultar o histórico individual dos alunos; filtrar e pesquisar registos do turno. |
| **Direcção** | Acompanha o estado global da instituição e toma decisões de gestão. | Consultar indicadores e resumos gerais (por turno, turma, tipo de ocorrência e estado das medidas); visualizar histórico consolidado dos alunos em modo de leitura. |

---

## 2. Requisitos funcionais (RF)

| ID | Título | Descrição | Actor principal | Prioridade |
|---|---|---|---|---|
| **RF01** | Autenticação e controlo de acesso | O sistema deve permitir iniciar e terminar sessão e restringir o acesso às funcionalidades consoante o perfil (Administrador, Coordenador de turno ou Direcção). | Todos | Alta |
| **RF02** | Gestão de utilizadores e perfis | O sistema deve permitir criar, editar, activar/desactivar contas e atribuir o respectivo perfil de acesso. | Administrador | Alta |
| **RF03** | Gestão de turmas e alunos | O sistema deve permitir registar, editar e consultar cursos, turnos, turmas e alunos, garantindo identificação única para cada aluno. | Administrador / Coordenador de turno | Alta |
| **RF04** | Registo de ocorrências escolares | O sistema deve permitir registar ocorrências com data, hora, turma, aluno(s), categoria, gravidade e descrição detalhada. | Coordenador de turno | Alta |
| **RF05** | Gestão de medidas aplicadas | O sistema deve permitir associar medidas a uma ocorrência (ex.: advertência, convocação, suspensão), definindo prazo e estado (pendente, em curso, cumprida, cancelada). | Coordenador de turno | Alta |
| **RF06** | Histórico individual do aluno | O sistema deve apresentar o historial cronológico completo de ocorrências e medidas de cada aluno. | Coordenador de turno / Direcção | Alta |
| **RF07** | Pesquisa e filtros | O sistema deve permitir pesquisar e filtrar alunos e ocorrências por turno, turma, categoria, gravidade, estado da medida e intervalo de datas. | Coordenador de turno / Direcção | Média |
| **RF08** | Painel de indicadores | O sistema deve apresentar resumos com o total de ocorrências, medidas por cumprir e alunos reincidentes. | Coordenador de turno / Direcção | Média |
| **RF09** | Registo de auditoria | O sistema deve registar quem criou, alterou ou removeu ocorrências e medidas, bem como a data e hora da acção. | Administrador | Baixa |

---

## 3. Requisitos não funcionais (RNF)

| ID | Categoria | Descrição | Critério de verificação |
|---|---|---|---|
| **RNF01** | **Usabilidade** | A interface deve ser responsiva (computador e telemóvel), clara e intuitiva, permitindo registar uma ocorrência em poucos passos. | Funcionar sem quebras de layout em ecrãs de computador e telemóvel; formulários com etiquetas claras e mensagens de erro que explicam como corrigir. |
| **RNF02** | **Acessibilidade** | A aplicação deve cumprir critérios básicos de acessibilidade para facilitar o uso por todos os utilizadores. | Contraste suficiente entre texto e fundo, texto alternativo nas imagens, navegação funcional apenas com teclado e etiquetas associadas aos campos. |
| **RNF03** | **Segurança** | O sistema deve proteger os dados dos alunos e garantir que cada perfil acede apenas ao que lhe é permitido. | Palavras-passe guardadas com hash seguro; rotas privadas protegidas por autenticação e autorização no servidor; validação dos dados de entrada; uso exclusivo de dados fictícios em testes e demonstrações. |
| **RNF04** | Desempenho | As operações de consulta, pesquisa e gravação de ocorrências devem responder sem atrasos perceptíveis. | Paginação/filtros nas listagens e resposta fluida em utilização normal. |
| **RNF05** | Manutenibilidade | O projecto deve estar organizado e documentado para permitir execução local reproduzível por qualquer membro da equipa. | Executar localmente seguindo apenas as instruções do `README.md`, sem erros. |