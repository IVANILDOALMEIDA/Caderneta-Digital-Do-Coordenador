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

## Requisitos funcionais

| ID | Título | Descrição | Actor principal | Produto mínimo |
|---|---|---|---|---|
| **RF01** | Autenticação | O sistema deve permitir iniciar e terminar sessão com utilizador e palavra-passe, e alterar a própria palavra-passe. | Todos| Sim |
| **RF02** | Controlo de acesso por perfil | O sistema deve restringir as funcionalidades consoante o perfil (Administrador, Coordenador de turno e Direcção), recusando no servidor qualquer pedido não permitido. | Todos| Sim |
| **RF03** | Gestão de utilizadores | O sistema deve permitir criar, editar, activar/desactivar contas e atribuir o respectivo perfil de acesso. | Administrador | Sim |
| **RF04** | Gestão de turnos, cursos, classes e turmas | O sistema deve permitir registar, editar e consultar turnos, cursos, classes e turmas, associando cada turma a um turno, curso e classe, sem permitir turmas duplicadas. | Administrador (Coordenador de turno consulta) | Sim |
| **RF05** | Registo de alunos | O sistema deve permitir registar e editar alunos, garantindo identificação única para cada aluno. | Coordenador de turno | Sim |
| **RF06** | Consulta e pesquisa de alunos | O sistema deve permitir pesquisar alunos por nome e filtrá-los por turno, curso, classe e turma, e abrir a ficha de cada aluno. | Coordenador de turno / Direcção | Sim |
| **RF07** | Registo de ocorrências escolares | O sistema deve permitir registar ocorrências com data, hora, local, categoria, gravidade e descrição detalhada, guardando automaticamente o utilizador que as registou. | Coordenador de turno | Sim |
| **RF08** | Associação de alunos a uma ocorrência | O sistema deve permitir associar um ou vários alunos, incluindo de turmas diferentes, à mesma ocorrência, que deve aparecer na ficha de cada aluno associado. | Coordenador de turno | Sim |
| **RF09** | Registo de testemunhas e intervenientes | O sistema deve permitir registar testemunhas e intervenientes de uma ocorrência (nome, função e nota), mesmo que não sejam alunos, sendo o seu registo opcional. | Coordenador de turno | Sim |
| **RF10** | Consulta e filtros de ocorrências | O sistema deve permitir listar e filtrar ocorrências por intervalo de datas, turno, turma, aluno, categoria, gravidade e estado da medida, e abrir o detalhe de cada uma. | Coordenador de turno / Direcção | Sim |
| **RF11** | Registo de medidas e decisões | O sistema deve permitir associar medidas a uma ocorrência e a um aluno concreto , com descrição, data e prazo, podendo uma ocorrência ter várias medidas. | Coordenador de turno | Sim |
| **RF12** | Acompanhamento do cumprimento das medidas | O sistema deve permitir actualizar o estado de cada medida, guardar a data de cada mudança e listar as medidas por cumprir. | Coordenador de turno | Sim |
| **RF13** | Histórico individual do aluno | O sistema deve apresentar o histórico cronológico completo de ocorrências e medidas de cada aluno, com o estado actual de cada medida, acessível apenas aos perfis autorizados. | Coordenador de turno / Direcção | Sim |
| **RF14** | Gestão de encarregados de educação | O sistema deve permitir registar encarregados e associá-los a um ou mais alunos. | Coordenador de turno | Não |
| **RF15** | Registo de contactos com encarregados | O sistema deve permitir registar cada contacto com um encarregado, ligado ao aluno, e mostrá-lo no histórico para saber se o encarregado já foi contactado. | Coordenador de turno | Não |
| **RF16** | Agendamento de reuniões | O sistema deve permitir agendar reuniões de acompanhamento e listar as próximas reuniões. | Coordenador de turno | Não |
| **RF17** | Notificações e lembretes | O sistema deve apresentar, dentro da aplicação, lembretes de reuniões próximas e de medidas com prazo a terminar, que podem ser marcados como lidos.| Coordenador de turno | Não |
| **RF18** | Relatório de ocorrências por turma | O sistema deve gerar um resumo das ocorrências por turma e período, com totais por categoria, que possa ser impresso ou guardado. | Coordenador de turno / Direcção | Não |
| **RF19** | Painel de indicadores | O sistema deve apresentar resumos com o total de ocorrências (por mês e por categoria), medidas por cumprir e alunos reincidentes. | Coordenador de turno / Direcção | Não |
| **RF20** | Registo de auditoria | O sistema deve registar quem criou, alterou ou anulou ocorrências e medidas, bem como a data e hora da acção, e permitir a sua consulta. | Administrador | Não |

---

## 3. Requisitos não funcionais (RNF)

| ID | Categoria | Descrição | Critério de verificação |
|---|---|---|---|
| **RNF01** | **Usabilidade** | A interface deve ser responsiva (computador e telemóvel), clara e intuitiva, permitindo registar uma ocorrência em poucos passos. | Funcionar sem quebras de layout em ecrãs de computador e telemóvel; formulários com etiquetas claras e mensagens de erro que explicam como corrigir. |
| **RNF02** | **Acessibilidade** | A aplicação deve cumprir critérios básicos de acessibilidade para facilitar o uso por todos os utilizadores. | Contraste suficiente entre texto e fundo, texto alternativo nas imagens, navegação funcional apenas com teclado e etiquetas associadas aos campos. |
| **RNF03** | **Segurança** | O sistema deve proteger os dados dos alunos e garantir que cada perfil acede apenas ao que lhe é permitido. | Palavras-passe guardadas com hash seguro; rotas privadas protegidas por autenticação e autorização no servidor; validação dos dados de entrada; uso exclusivo de dados fictícios em testes e demonstrações. |
| **RNF04** | Desempenho | As operações de consulta, pesquisa e gravação de ocorrências devem responder sem atrasos perceptíveis. | Paginação/filtros nas listagens e resposta fluida em utilização normal. |
| **RNF05** | Manutenibilidade | O projecto deve estar organizado e documentado para permitir execução local reproduzível por qualquer membro da equipa. | Executar localmente seguindo apenas as instruções do `README.md`, sem erros. |

## 4. Etiqueta e ordenação da lista do produto

### 4.1. Identificação do produto mínimo

Recebem a etiqueta `produto-minimo` as seguintes histórias:

| História | Justificação da inclusão |
|---|---|
| US-01 | Garante o acesso seguro ao sistema. |
| US-02 | Protege os dados, limitando cada perfil às suas permissões. |
| US-03 | Cria a estrutura escolar onde os alunos são inseridos. |
| US-04 | Permite identificar os alunos envolvidos. |
| US-05 | Responde ao problema central: registar o que aconteceu. |
| US-06 | Representa ocorrências com vários alunos, sem duplicar registos. |
| US-07 | Completa o contexto da ocorrência. |
| US-08 | Documenta a decisão tomada para cada aluno. |
| US-09 | Permite saber que medidas estão por cumprir. |
| US-10 | Reúne o percurso individual do aluno. |

### 4.2. Ordenação das restantes histórias

| Ordem | História | Funcionalidade | Etiqueta | Justificação |
|---|---|---|---|---|
| 1 | US-16 | Gerir utilizadores | `produto` | Permite controlar os acessos sem intervenção técnica. |
| 2 | US-11 | Gerir encarregados | `produto` | É a base dos contactos com as famílias. |
| 3 | US-13 | Registar contactos | `produto` | Depende da US-11 e conserva o historial das comunicações. |
| 4 | US-12 | Resumo por turma | `produto` | Apoia a Direcção, usando as ocorrências já registadas. |
| 5 | US-15 | Lembretes internos | `produto` | Reforça o cumprimento das medidas (US-08 e US-09). |
| 6 | US-14 | Agendar reuniões | `produto` | Útil, mas a marcação pode continuar a ser feita fora do sistema. |

### 4.3. Justificação da ordenação

O produto mínimo cobre o ciclo essencial do trabalho do coordenador: aceder com segurança, organizar os alunos, registar a ocorrência, decidir a medida e acompanhar o seu cumprimento. Sem qualquer destes elos, o registo ficaria incompleto ou pouco fiável.

As restantes funcionalidades acrescentam valor, mas pressupõem que esse ciclo já funciona. A gestão de utilizadores surge primeiro por estar ligada à segurança; na primeira versão, podem ser usadas contas fictícias previamente criadas. Seguem-se os encarregados e os respectivos contactos, por existir uma dependência directa entre ambos. O resumo por turma só é útil quando houver dados registados. Os lembretes e as reuniões são apoios à organização, cuja ausência não impede o registo nem o acompanhamento das medidas.

Caso o tempo disponível seja insuficiente, as histórias da Sprint 5 são opcionais e devem ser retiradas a partir do fim da lista.

### 4.4. Pedidos acrescentados e rejeitados

#### Pedidos acrescentados

| Funcionalidade | Necessidade e relevância | Posição |
|---|---|---|
| Gestão de utilizadores (US-16) | Controlar quem tem acesso | 1.ª |
| Encarregados e contactos (US-11, US-13) | Acompanhar a comunicação com as famílias | 2.ª e 3.ª |
| Resumo por turma (US-12) | Apoiar o balanço trimestral | 4.ª |
| Lembretes internos (US-15) | Evitar o esquecimento de prazos | 5.ª |
| Reuniões (US-14) | Organizar o acompanhamento | 6.ª |

#### Pedido rejeitado

O envio de notificações reais por SMS ou e-mail foi rejeitado, por depender de serviços externos e de contactos reais, o que contraria a regra de utilização de dados fictícios. Como alternativa, adoptaram-se os lembretes internos na aplicação (US-15).