# Sprint 3

**Datas:** 28 a 31 de Dezembro de 2026 (semanas simuladas 5 e 6)

---

## 1. Planeamento

**Objectivo da Sprint:**

Até 31/12/2026, desenvolver e disponibilizar uma API funcional, preparada para a integração com o frontend e para suportar as funcionalidades essenciais do produto mínimo viável (MVP). A API deverá permitir a gestão de turmas e alunos, bem como o registo de ocorrências associadas a múltiplos alunos, entre outras funcionalidades previstas.

**Issues escolhidas:**

| Issue | Título | Responsável |
|---|---|---|
| #24 | [US-03] Gerir turnos, cursos, classes e turmas | ERIVALDO |
| #25 | [US-04] Registar e consultar alunos | DIANGIENDA |
| #26 | [US-05] Registar ocorrência | DIANGIENDA |
| #27 | [US-06] Associar vários alunos a uma ocorrência | DIANGIENDA |
| #30 | [A12-S3] Registo da Sprint 3 | IVANILDO |
| #31 | [A13-S3] Medidas de fluxo: Sprint 3 | IVANILDO |
| #33 | [US-07] Registar testemunhas e intervenientes | ERIVALDO |
| #34 | [US-08] Registar medidas e decisões | ERIVALDO |
| #35 | [US-09] Acompanhar o cumprimento das medidas | ERIVALDO |
| #37 | [T-07] Primeira passagem de acessibilidade e responsividade | IVANILDO |
| #48 | [US-11] Registar e associar encarregados de educação | ERIVALDO |
| #49 | [US-12] Resumo de ocorrências por turma | DIANGIENDA |

---

## 2. Reuniões diárias

### 28/12/2026

| Membro | O que fiz | O que vou fazer | Impedimentos |
|---|---|---|---|
| Ivanildo | Fechei a Sprint 2 e participei no planeamento da Sprint 3. | Analisar a acessibilidade e responsividade (#37). | Nenhum. |
| Diangienda | Concluí as acções da Sprint 2 relativas ao esqueleto da aplicação e ao modelo de dados; participei no planeamento da Sprint 3. | Iniciar o registo e a consulta de alunos (#25). | Nenhum. |
| Erivaldo | Finalizei a autenticação por palavra-passe e o acesso por perfil na Sprint 2; participei no planeamento da Sprint 3. | Iniciar a gestão de turnos, cursos, classes e turmas (#24). | Nenhum. |

### 29/12/2026

| Membro | O que fiz | O que vou fazer | Impedimentos |
|---|---|---|---|
| Ivanildo | Analisei a acessibilidade e responsividade (#37). | Continuar o trabalho no frontend. | Nenhum. |
| Diangienda | Iniciei o registo e a consulta de alunos (#25). | Continuar o desenvolvimento do backend. | Nenhum. |
| Erivaldo | Iniciei a gestão de turnos, cursos, classes e turmas (#24). | Continuar o desenvolvimento do backend. | Nenhum. |

### 30/12/2026

| Membro | O que fiz | O que vou fazer | Impedimentos |
|---|---|---|---|
| Ivanildo | Realizei actividades relacionadas com o frontend e acompanhei a evolução das funcionalidades do backend. | Concluir a análise de acessibilidade (#37) e actualizar os registos da sprint  | Nenhum. |
| Diangienda | Desenvolvi funcionalidades relacionadas com o registo de alunos e ocorrências (#25, #26 e #27). | Continuar a implementação e os testes das funcionalidades. | Nenhum. |
| Erivaldo | Desenvolvi funcionalidades relacionadas com testemunhas, intervenientes e medidas (#33 e #34). | Avançar com o acompanhamento das medidas (#35). | Nenhum. |

### 31/12/2026

| Membro | O que fiz | O que vou fazer | Impedimentos |
|---|---|---|---|
| Ivanildo | Acompanhei a integração das funcionalidades e a revisão dos pedidos de integração. | Finalizar a documentação da sprint e as medidas de fluxo . | Nenhum. |
| Diangienda | Contribuí para a implementação e integração dos módulos de alunos e ocorrências. | Rever as funcionalidades implementadas e preparar a próxima sprint. | Nenhum. |
| Erivaldo | Concluí a implementação do acompanhamento das medidas (#35) e do módulo de encarregados de educação (#48). | Preparar a continuação do desenvolvimento na Sprint 4. | Nenhum. |

---

## 3. Revisão da sprint

**O que foi demonstrado:**

Foram implementadas e integradas as seguintes funcionalidades:

- Gestão de turnos, cursos, classes e turmas.
- Registo, edição, consulta e pesquisa de alunos, incluindo filtragem por turma.
- Registo e consulta de ocorrências.
- Associação de vários alunos a uma mesma ocorrência, incluindo alunos de turmas diferentes.
- Registo e consulta de testemunhas e intervenientes.
- Registo de medidas e decisões associadas aos alunos envolvidos nas ocorrências.
- Acompanhamento do estado das medidas e consulta de medidas pendentes ou atrasadas.
- Registo e associação de encarregados de educação aos alunos.

**Demonstração enviada ao coordenador de turno:** 

Estado actual do backend e da interface da aplicação

**Retorno recebido:**
O Product Owner (Diangienda), em representação do coordenador, analisou o estado actual da aplicação e considerou que a sprint cumpriu o seu objectivo. 


---

## 4. Retrospectiva

| O que correu bem | O que correu mal | O que vamos mudar na Sprint 4 |
|---|---|---|
| As responsabilidades foram distribuídas por issues e houve integração progressiva das funcionalidades através de pedidos de integração. | Foram seleccionadas demasiadas issues para uma sprint de apenas 4 dias. Algumas actividades foram adiadas para a sprint posterior | Reduzir o número de issues planeadas, priorizar as funcionalidades essenciais |

**«Desafio a vigiar» (`processo.md`):**

Garantir que a quantidade de trabalho planeada para cada sprint seja compatível com a capacidade da equipa, acompanhando o progresso das issues e dando prioridade à conclusão das tarefas em curso antes de iniciar novas actividades.

---

## 5. Contribuição e revisão de cada membro

| Membro | Contribuição (código, testes ou documentação) | Revisão de código feita a um colega |
|---|---|---|
| Ivanildo | Análise de acessibilidade e responsividade; actividades de frontend; acompanhamento da integração e revisão de pedidos de integração; documentação da sprint. | Revisão e aprovação de alterações submetidas por colegas através de pedidos de integração. |
| Diangienda | Implementação dos módulos de alunos e ocorrências, incluindo registo, consulta, pesquisa e associação de vários alunos a uma ocorrência. | Revisão e aprovação de alterações submetidas por colegas através de pedidos de integração. |
| Erivaldo | Implementação dos módulos de gestão institucional, participantes, medidas, acompanhamento das medidas e encarregados de educação. | Revisão e aprovação de alterações submetidas por colegas através de pedidos de integração. |

---

## 6. Medidas de fluxo

| Medida | Valor |
|---|---|
| Trabalho em curso (máximo atingido) | 6 issues em simultâneo (2 issues para cada) |
| Débito (issues concluídas na sprint) | 12 issues principais concluídas  |
| Idade do item mais antigo ainda em curso | 0 (nenhuma issue ficou em curso no fim da sprint) |

