# Valores do Grupo

| Valor                                                             | Decisão concreta do grupo                                                                                                                                                                                                                             | O que continua a ter valor no lado direito                                                                                         |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Indivíduos e interaccções** mais do que processos e ferramentas | Fazemos uma reunião diária curta na qual os membros da equipa partilham os impedimentos encontrados durante o desenvolvimento das actividades. Sempre que um membro enfrenta alguma dificuldade ou bloqueio, deve comunicá-lo imediatamente no grupo. | O quadro Kanban e o Github Projects continuam a ser usados, porque dão visibilidade e prova do trabalho                            |
| **Software funcional** mais do que documentação abrangente        | No fim de cada sprint, mostramos uma versão a funcionar e testamo-la antes de a juntar à branch principal (main). Escrevemos somente a documentação necessária.                                                                                       | Mantemos os documentos exigidos (requisitos, diagramas, README), porque são entregáveis e ajudam quem quiser utilizar a aplicação. |
| **Colaboração com o cliente** mais do que negociação de contratos | Mostramos ao coordenador de turno um protótipo da interface antes de programar cada módulo, e enviamos a demonstração no fim de cada sprint. As dúvidas são perguntadas no grupo do WhatsApp.                                                         | Os pedidos do coordenador continuam a ser a base dos requisitos, e o PDF define o produto mínimo que é obrigatório.                |
| **Responder à mudança** mais do que seguir um plano               | Caso o coordenador alterar um pedido, a história de utilizador deverá ser reescrita e reordenada na lista do produto, mesmo a meio do projecto.                                                                                                       | Mantemos um plano (as 5 sprints e o Objectivo de cada uma), mas não o tratamos como imutável.                                      |

Quando o Manifesto Ágil diz "software funcional mais do que documentação abrangente", não está a dizer que a documentação é inútil, mas sim que, quando o tempo é curto, vem primeiro o software que funciona. No nosso projecto, por exemplo, o grupo não vai escrever um documento de cem páginas antes de programar, mas continua a produzir o documento de requisitos, os diagramas e o README, porque são entregáveis e ajudam a perceber o sistema. A documentação mantém o seu valor, só deixa de ser o objectivo principal. O mesmo acontece com os outros valores: o lado direito não é eliminado, apenas passa a ter menos prioridade do que o lado esquerdo.

# Equipa

| Membro           | Responsabilidade          | Tarefas no projecto                                                                                                                                                                                                                                                                                                                                                  |
| ---------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Diangienda Nkana | Product Owner e Developer | Falar com o coordenador de turno e recolher retorno. Escrever as histórias de utilizador e critérios de aceitação. Ordenar a Lista do Produto e decidir o que entra em cada sprint. Escrever o Objectivo do Produto. Se não houver retorno do coordenador, representá-lo na revisão e registá-lo. Como Developer: protótipo da interface e diagrama de casos de uso. |
| Ivanildo Almeida | Scrum Master e Developer  | Organizar a reunião diária, o planeamento, a revisão e a retrospectiva. Garantir que cada evento fica registado no próprio dia em sprints/sprint-N.md. Manter o quadro Kanban e calcular as medidas de fluxo. Criar a etiqueta sprint-N. Remover impedimentos. Como Developer: testes, README e módulos de backend/frontend atribuídos.                              |
| Erivaldo Caginga | Developer                 | Estrutura do projecto, base de dados, autenticação e acesso por perfil, API e hospedagem. Partilha com os outros a construção dos módulos e a Definição de Pronto.                                                                                                                                                                                                   |

O Scrum Guide de 2020 usa "responsabilidades" (accountabilities) em vez de "papéis" (roles). Um papel descreve um cargo ou uma função fixa e uma responsabilidade descreve aquilo por que alguém responde perante a equipa. Com esta palavra, o Guia deixa claro que o Product Owner, o Scrum Master e os Developers não são níveis de uma hierarquia, mas compromissos assumidos para que a equipa tenha sucesso. No nosso grupo, isto significa que o Diangienda responde pela ordem e pelo valor da Lista do Produto, o Ivanildo responde pela eficácia do processo Scrum, e o Erivaldo responde, juntamente com os outros dois, pela qualidade do Incremento. Ninguém é "chefe" dos outros: as decisões sobre como trabalhar são tomadas em conjunto.

# Eventos

O Scrum tem cinco eventos. As nossas sprints duram 4 dias reais (2 semanas simuladas), por isso reduzimos os tempos máximos que o Guia indica para uma sprint de um mês e adaptámos alguns eventos, como se justifica a seguir. Todos os eventos são registados no próprio dia, através de um pedido de integração que actualiza o ficheiro `sprints/sprint-N.md`.

| Evento | Propósito | Quem participa | Duração máxima (sprint de um mês) | Duração escolhida pelo grupo | O que sai do evento |
| --- | --- | --- | --- | --- | --- |
| **Sprint** | Ser o contentor de todos os outros eventos: um período fixo em que o grupo transforma os pedidos do coordenador num Incremento utilizável e inspecciona e adapta o trabalho. | Toda a equipa Scrum (Product Owner, Scrum Master e Developer ). | 1 mês ou menos. | 4 dias reais (2 semanas simuladas), 5 sprints seguidas. | O Incremento: uma versão a funcionar, que cumpre a Definição de Pronto e fica marcada com a etiqueta Git `sprint-N`. |
| **Planeamento da Sprint** (*Sprint Planning*) | Decidir porque a sprint tem valor (Objectivo da Sprint), o que vai ser feito (issues escolhidas da Lista do Produto) e como será feito. | Toda a equipa Scrum. O Product Owner traz os itens ordenados e os Developers decidem quanto cabe na sprint. | 8 horas. | 1 hora, no 1.º dia da sprint. | O Objectivo da Sprint e a Lista da Sprint (issues com o campo Sprint preenchido e com responsável), escritos em `sprints/sprint-N.md`. |
| **Reunião Diária** (*Daily Scrum*) | Ver o progresso em direcção ao Objectivo da Sprint e adaptar a Lista da Sprint, planeando o trabalho das 24 horas seguintes. | Os Developers. Como os três membros do grupo são Developers, todos participam; o Scrum Master garante que acontece. | 15 minutos. | No máximo 15 minutos, em formato escrito: três linhas por membro (o que fiz, o que vou fazer, que impedimentos tenho). | Um plano para as 24 horas seguintes, os impedimentos identificados, o quadro actualizado e uma entrada diária em `sprints/sprint-N.md`. |
| **Revisão da Sprint** (*Sprint Review*) | Inspeccionar o resultado da sprint com o coordenador de turno e decidir o que adaptar na Lista do Produto. | A equipa Scrum e o coordenador de turno, que recebe a demonstração. Se não houver retorno, o Product Owner representa-o e isso fica escrito. | 4 horas. | 30 minutos, no último dia da sprint. A demonstração (imagens ou vídeo de 1 a 2 minutos) é enviada ao coordenador no grupo de WhatsApp. | O que foi demonstrado, o retorno recebido e, se for preciso, a Lista do Produto ajustada. |
| **Retrospectiva da Sprint** (*Sprint Retrospective*) | Planear maneiras de aumentar a qualidade e a eficácia do grupo (pessoas, relações, processo, ferramentas e Definição de Pronto). | Toda a equipa Scrum. | 3 horas. | 30 minutos, na mesma sessão da revisão, logo a seguir a ela. | Pelo menos uma melhoria concreta para a sprint seguinte |

**Justificação das durações.** O Guia indica que, em sprints mais curtas, os eventos costumam ser mais curtos. A nossa sprint corresponde a cerca de metade de um mês simulado (2 semanas em 4), e os tempos máximos proporcionais seriam de cerca de 4 horas para o planeamento, 2 horas para a revisão e 1 hora e meia para a retrospectiva. Escolhemos tempos bem menores porque o grupo tem só três membros, a sprint tem apenas 4 dias reais e há muito pouco para discutir de cada vez. Uma hora de planeamento chega para o Product Owner apresentar os itens, para o grupo escolher o Objectivo da Sprint e para cada membro ficar com as suas issues.

**Justificação das adaptações.**
- *Reunião diária escrita.* Cada membro tem horários diferentes, e o registo escrito em `sprints/sprint-N.md`, feito por pedido de integração, fica datado nos servidores do GitHub e prova que a reunião aconteceu no dia. Cumpre o propósito do evento, porque cada um diz o que fez, o que vai fazer e o que o bloqueia. Quando alguém tem um impedimento, avisa logo no grupo, sem esperar pela entrada diária (valor «indivíduos e interacções»).
- *Revisão e retrospectiva na mesma sessão.* Como a sprint é curta, fazemos as duas no último dia, uma a seguir à outra, e cada uma tem a sua secção no ficheiro da sprint. A revisão olha para o produto e ouve o coordenador; a retrospectiva olha para a forma como trabalhámos. Fazer a revisão primeiro permite levar o retorno do coordenador para a retrospectiva.
- *Demonstração por WhatsApp.* O coordenador de turno não está sempre disponível, por isso o retorno é pedido por mensagem, com imagens ou vídeo curto. Se não responder, o Product Owner representa-o, como o enunciado permite.
- *Planeamento no 1.º dia.* O Objectivo da Sprint e as issues escolhidas ficam escritos no primeiro dia, porque a sprint só pode começar com um objectivo conhecido por todos.

Fonte: The Scrum Guide 2020, secção «Scrum Events» (Schwaber e Sutherland, 2020).

# Objectivo do Produto e Definição de Pronto

## Objectivo do Produto

Disponibilizar aos coordenadores de turno de uma instituição de ensino médio industrial uma aplicação web responsiva, a Caderneta Digital do Coordenador, que reúne num só lugar os alunos, as turmas, as ocorrências escolares, as medidas aplicadas e o histórico individual de cada aluno, em vez de cadernos, folhas de cálculo e conversas dispersas. Assim, o coordenador consegue registar o que aconteceu, acompanhar o cumprimento das medidas e consultar o historial de cada aluno com segurança e rapidez, no computador e no telemóvel.

## Objectivo da Sprint 1

Até 23/12/2026, o grupo tem o repositório e o quadro Kanban configurados, a `main` protegida por pedidos de integração revistos, o acordo de trabalho (`processo.md`) com as secções das Actividades 1 a 5, e os requisitos, as histórias de utilizador e a lista do produto definidos.

## Definição de Pronto

Uma issue só passa para «Done» quando cumpre **todos** estes pontos:

1. O trabalho foi feito num ramo próprio da issue e foi juntado à `main` por um pedido de integração que fecha a issue com «Closes #n».
2. O pedido de integração foi revisto e aprovado por **outro** membro do grupo (nunca pelo autor).
3. Todos os critérios de aceitação da issue estão cumpridos.
4. A funcionalidade foi testada (casos de teste registados) e funciona localmente, a partir do repositório, seguindo as instruções do README, sem erros.
5. A interface cumpre o mínimo de usabilidade e acessibilidade (contraste suficiente, texto alternativo nas imagens, uso só com teclado, etiquetas claras nos campos e mensagens de erro que explicam como corrigir) e adapta-se ao computador e ao telemóvel.
6. Os dados usados nos testes e na demonstração são fictícios.
7. A documentação afectada foi actualizada (README, `processo.md` ou ficheiro da sprint) e as fontes foram indicadas.
8. A issue está no quadro, com a sprint e o responsável atribuídos, e a coluna «Done» reflecte o que foi feito.


## Porque cada artefacto tem um compromisso

O Scrum Guide 2020 associa um compromisso a cada um dos três artefactos. O compromisso dá ao artefacto um objectivo claro e permite ao grupo medir o progresso, o que aumenta a transparência.

| Artefacto | Compromisso | Na Caderneta Digital |
| --- | --- | --- |
| Lista do Produto (*Product Backlog*) | Objectivo do Produto | Vista «Lista do Produto» do quadro, com as issues ordenadas pelo Product Owner. Todas as issues servem o Objectivo do Produto. |
| Lista da Sprint (*Sprint Backlog*) | Objectivo da Sprint | Vista «Sprint actual» do quadro, com as issues da sprint. O Objectivo da Sprint fica em `sprints/sprint-N.md`. |
| Incremento | Definição de Pronto | Versão a funcionar no fim da sprint, com a etiqueta `sprint-N`. Só entra o que cumpre a Definição de Pronto acima. |

Cada compromisso existe por uma razão. O Objectivo do Produto é o destino de longo prazo e serve de critério para decidir o que entra na Lista do Produto e o que fica de fora. O Objectivo da Sprint dá um propósito único à sprint e deixa margem para o grupo ajustar o trabalho sem perder o rumo. A Definição de Pronto é o entendimento partilhado do que quer dizer «concluído», de modo que ninguém dê como pronto algo que os colegas consideram incompleto.

**O que acontece a um item que, no fim da sprint, não cumpre a Definição de Pronto.** Segundo o Guia, esse item não faz parte do Incremento, não pode ser apresentado na revisão como concluído e volta à Lista do Produto, para ser reconsiderado. No nosso quadro, a issue deixa de contar para o débito da sprint, volta a «Todo» (ou fica em «In Progress», se faltar pouco) e o Product Owner decide a ordem e a sprint em que será retomada. Na retrospectiva, o grupo analisa porque não ficou pronta.

Fonte: The Scrum Guide 2020, secção «Scrum Artifacts» (Schwaber e Sutherland, 2020).

# Regras do quadro

O nosso quadro Kanban está no GitHub Projects: https://github.com/users/IVANILDOALMEIDA/projects/1

![Quadro Kanban da Caderneta Digital durante a Sprint 1, na vista «Sprint Actual»](docs/quadro-kanban.png)

*Quadro durante a Sprint 1, na vista «Sprint Actual» (filtro `sprint:@current`).*

## As três práticas do Kanban

O Kanban Guide indica três práticas. A tabela mostra como cada uma aparece no nosso quadro.

| Prática do Kanban | O que significa | Como aparece no nosso quadro |
| --- | --- | --- |
| **1. Definir e visualizar o fluxo de trabalho** | Tornar visível o caminho que cada item percorre, desde que é pedido até estar concluído, com regras claras para cada etapa. | O quadro tem quatro colunas (Todo, In Progress, Review e Done). Cada issue é um cartão e cada coluna diz em que ponto do fluxo está o trabalho. A descrição de cada coluna explica o que significa estar nela. |
| **2. Gerir activamente os itens em curso** | Controlar o trabalho em curso, acompanhar a idade dos itens, tratar os bloqueios e puxar trabalho novo só quando há capacidade. | Na reunião diária vemos o item mais antigo em curso e os impedimentos. Cada issue em curso deve ter responsável (Assignee) e sprint. |
| **3. Melhorar o fluxo de trabalho** | Usar o que se aprende com o fluxo para o ajustar de forma contínua. | No fim de cada sprint calculamos as medidas de fluxo (trabalho em curso, débito, idade do item mais antigo e tempo de ciclo) e, na retrospectiva, decidimos o que mudar: colunas, limite ou regras. |

## O fluxo do grupo: as colunas

| Coluna | O que significa um item estar aqui | Regra de entrada |
| --- | --- | --- |
| **Todo** (A fazer) | A issue existe, tem critérios de aceitação e ainda ninguém começou a trabalhar nela. | Criada pelo Product Owner (ou por qualquer membro) e atribuída a uma sprint. |
| **In Progress** (Em curso) | Alguém está a trabalhar activamente na issue, que já tem responsável e um ramo próprio. | Um membro puxa a issue de «Todo» quando tem capacidade, atribui-a a si e cria o ramo. |
| **Review** (Em revisão) | O trabalho está terminado pelo autor, o pedido de integração está aberto com «Closes #n» e aguarda a revisão de outro membro (Comment, Approve ou Request changes). | O autor abre o pedido de integração e escolhe um revisor. Se o revisor pedir alterações, a issue volta a «In Progress». |
| **Done** (Concluído) | O pedido de integração foi juntado à `main`, a issue fechou e cumpre a Definição de Pronto. | O pedido é aprovado e juntado. A issue passa sozinha para «Done» quando fecha. |

## Regras do fluxo

- Preferimos rever um pedido em «Review» a abrir trabalho novo.
- Um pedido de integração em «Review» deve ser revisto até ao fim do dia seguinte.
- Uma issue bloqueada recebe um comentário a explicar o bloqueio e o impedimento é dito na reunião diária.
- O item mais antigo em curso é verificado todos os dias. Se estiver em curso há mais de metade da sprint (2 dias), o grupo discute e desbloqueia.
- Cada issue tem sempre responsável, sprint e etiquetas.


## Limite de trabalho em curso

**Decisão do grupo:** nesta fase, o grupo não fixa um número máximo de itens para a coluna «In Progress» («Em curso»). Em vez disso, controla o trabalho em curso com as regras acima e com a medida de fluxo «trabalho em curso (máximo atingido)», e decide sobre um limite na retrospectiva da Sprint 1, com dados.

**Justificação.** O grupo optou por não fixar, nesta fase, um limite numérico para a coluna «In Progress», por três razões. Em primeiro lugar, não existem ainda dados que sustentem um valor: com sprints de 4 dias e três membros, um número definido antes de qualquer medição seria arbitrário. A Sprint 1 funciona como linha de base e, no seu final, serão calculados o trabalho em curso (máximo atingido), a idade do item mais antigo em curso e o tempo de ciclo, de modo a avaliar se há acumulação de trabalho. Em segundo lugar, a equipa é composta por três Developers que se coordenam diariamente, pelo que o estado de cada issue e os impedimentos são do conhecimento de todos na reunião diária. Em terceiro lugar, o grupo adoptou regras que já condicionam o trabalho iniciado: a revisão de um pedido em «Review» tem prioridade sobre o início de uma nova issue, os pedidos são revistos até ao fim do dia seguinte e o item mais antigo em curso é verificado todos os dias.

Fontes: The Kanban Guide (Vacanti e Coleman, 2020); GitHub Docs, «Customizing the board layout».

# Ferramentas

Esta secção regista e fundamenta as opções tecnológicas adoptadas pelo grupo
para o desenvolvimento da Caderneta Digital do Coordenador. O enunciado deixa
ao grupo a escolha da linguagem, do framework e da forma de guardar os dados,
pelo que essas decisões foram tomadas com base em quatro critérios: a
adequação ao produto mínimo, a curva de aprendizagem de uma equipa de três
estudantes, o prazo de execução de 20 dias e a conformidade com os requisitos
de acessibilidade, segurança e execução local.

## Tecnologias adoptadas

| Componente | Tecnologia | Justificação |
|---|---|---|
| Linguagem | TypeScript | O TypeScript é um superconjunto tipado do JavaScript. A tipagem estática permite detectar erros em tempo de compilação, e não em execução, e os tipos funcionam como documentação e contrato entre as camadas (por exemplo, a estrutura de uma ocorrência é definida uma só vez e reutilizada no frontend e no backend). |
| Frontend | React.js | O React.js é uma biblioteca para a construção de interfaces baseada em componentes reutilizáveis, abordagem adequada a uma aplicação com formulários, listas e filtros recorrentes. O seu modelo declarativo simplifica a gestão do estado da interface, e permite aplicar HTML semântico e atributos de acessibilidade, bem como layouts adaptáveis ao ecrã do computador e do telemóvel. |
| Backend | Node.js | O Node.js é um ambiente de execução de JavaScript e TypeScript no servidor, com um modelo assíncrono orientado a eventos, apropriado para uma API que realiza sobretudo operações de entrada e saída, como consultas à base de dados. . |
| Base de dados | PostgreSQL | O PostgreSQL é um sistema de gestão de bases de dados relacional, de código aberto, recomendado pelo enunciado. O modelo relacional é adequado ao domínio do problema: a associação de vários alunos a uma mesma ocorrência é uma relação muitos-para-muitos, e as chaves estrangeiras e as restrições de unicidade asseguram a integridade dos dados. As transacções permitem registar uma ocorrência e as suas associações de forma atómica, e as consultas agregadas suportam os relatórios e os indicadores previstos. |

## Armazenamento dos dados e configuração

Os dados são guardados numa base de dados relacional, sendo o acesso feito
exclusivamente através do backend. As palavras-passe são armazenadas apenas
sob a forma de *hash*. Os parâmetros de configuração e as credenciais (por
exemplo, a ligação à base de dados) são definidos em variáveis de ambiente,
num ficheiro `.env` excluído do repositório através do `.gitignore`; o
repositório inclui um ficheiro `.env.example` sem valores reais. Todos os
dados de teste, de demonstração e da versão publicada são fictícios.

## Publicação online

A publicação da aplicação, opcional mas valorizada pelo enunciado, assenta em
dois serviços de computação em nuvem com planos gratuitos.

O frontend e o backend são alojados na Vercel, plataforma integrada com o
GitHub. Cada integração na ramo `main` desencadeia uma nova publicação
automática, e cada pull request pode originar uma versão de pré-visualização,
o que permite validar as alterações antes de as integrar. O frontend é servido
como um conjunto de ficheiros estáticos resultante da compilação do React.js,
enquanto o backend é executado como funções sem servidor (*serverless*),
accionadas por cada pedido.

A base de dados PostgreSQL é alojada no Supabase, serviço que disponibiliza
instâncias PostgreSQL geridas e acessíveis através de uma cadeia de ligação.
Esta separação responde a uma limitação documentada da Vercel: o sistema de
ficheiros das funções é apenas de leitura e a pasta `/tmp` é temporária, pelo
que a persistência dos dados tem de ser garantida por um serviço externo. 

Independentemente da publicação, a aplicação mantém-se executável localmente a
partir do repositório, seguindo as instruções do README, com uma instância
local de PostgreSQL.

# Como combinamos o Scrum e o Kanban

O grupo utiliza o Scrum como framework de trabalho e complementa-o com práticas do Kanban para melhorar a visibilidade e o fluxo das actividades. Esta combinação permite manter a organização das Sprints, os eventos e as responsabilidades do Scrum, aproveitando simultaneamente a visualização do trabalho e a gestão activa dos itens proporcionadas pelo Kanban.

O Kanban não substitui o Scrum. Segundo o *Kanban Guide for Scrum Teams*, as suas práticas complementam o framework, ajudando a equipa a optimizar o fluxo sem alterar os elementos fundamentais do Scrum.

## Comparação entre Scrum e Kanban

| Aspecto | Scrum | Kanban |
|---|---|---|
| Ritmo das entregas | O trabalho é organizado em Sprints de duração fixa, nas quais a equipa procura produzir um Incremento utilizável. | O trabalho segue um fluxo contínuo, permitindo concluir e entregar itens à medida que ficam prontos. |
| Responsabilidades | Define três responsabilidades: Product Owner, Scrum Master e Developers. | Não prescreve responsabilidades equivalentes nem uma estrutura hierárquica específica. |
| Alterações | Durante a Sprint, não devem ser introduzidas alterações que coloquem em risco o Objectivo da Sprint. O âmbito pode ser renegociado entre os Developers e o Product Owner. | O fluxo e as prioridades podem ser adaptados continuamente, respeitando as políticas de trabalho e a capacidade da equipa. |
| Medidas | A equipa acompanha o progresso relativamente ao Objectivo da Sprint e inspecciona os resultados nos eventos. | Utiliza medidas de fluxo como WIP (Trabalho em curso), Throughput (issues concluídas na sprint), Work Item Age (Idade do item mais antigo ainda em curso)|
| Organização | Baseia-se em eventos, artefactos e compromissos definidos pelo Scrum Guide. | Baseia-se na definição e visualização do fluxo, na gestão activa dos itens e na melhoria contínua do processo. |

## Aplicação conjunta no nosso projecto

Na Caderneta Digital do Coordenador, o Scrum define o ritmo de trabalho: cinco Sprints de quatro dias, cada uma com um Objectivo da Sprint, planeamento, reuniões diárias, revisão e retrospectiva.

O Kanban complementa essa organização através do quadro no GitHub Projects. Cada issue representa um item de trabalho e percorre as quatro colunas definidas pelo grupo:

- **Todo:** actividades ainda não iniciadas;
- **In Progress:** actividades em execução, com responsável e ramo próprio;
- **Review:** actividades concluídas pelo autor, à espera da revisão de outro membro;
- **Done:** actividades integradas na `main` e que cumprem a Definição de Pronto.

A combinação também se reflecte nos eventos. Na reunião diária, a equipa utiliza o quadro para verificar o progresso, identificar impedimentos e observar os itens que permanecem há mais tempo em curso. Na retrospectiva, as medidas de fluxo ajudam a identificar problemas e decidir melhorias para a Sprint seguinte.

O grupo acompanha quatro medidas:

1. **Trabalho em curso (WIP):** quantidade de issues iniciadas e ainda não concluídas.
2. **Débito (Throughput):** quantidade de issues concluídas num determinado período.
3. **Idade do item (Work Item Age):** tempo decorrido desde que uma issue foi iniciada até ao momento da observação, enquanto permanece em curso.

Nesta fase, o grupo não estabeleceu um limite numérico para o trabalho em curso. A decisão foi manter o controlo através da atribuição de responsáveis, da prioridade dada às revisões e da verificação diária dos itens mais antigos. Os dados recolhidos nas Sprints permitem avaliar se será necessário estabelecer um limite posteriormente.

## Ferramentas adicionais

Além das tecnologias utilizadas na construção da aplicação, o grupo recorre às seguintes ferramentas para organizar e acompanhar o desenvolvimento:

| Ferramenta | Utilização | Justificação |
|---|---|---|
| GitHub Projects | Gestão do quadro Kanban, das issues e das Sprints. | Permite visualizar o fluxo de trabalho e acompanhar a evolução das actividades. |
| Git e GitHub | Controlo de versões, criação de ramos e pedidos de integração. | Permitem trabalhar em paralelo, rever alterações e manter a integridade da branch `main`. |
| WhatsApp | Comunicação entre os membros e contacto com o coordenador de turno. | Facilita a comunicação rápida e a partilha de impedimentos, dúvidas e demonstrações. |
| Vercel | Publicação do frontend e backend. | Permite automatizar as publicações a partir do GitHub e disponibilizar versões de pré-visualização. |
| Supabase | Alojamento da base de dados PostgreSQL. | Disponibiliza uma instância gerida de PostgreSQL, separada da execução da aplicação. |

Desta forma, o Scrum fornece a estrutura de organização e inspecção do trabalho, enquanto o Kanban permite acompanhar e melhorar o fluxo das actividades. A combinação procura aumentar a transparência, reduzir bloqueios e melhorar a capacidade da equipa de atingir os Objectivos das Sprints.

Fontes:
- Schwaber, K. e Sutherland, J. (2020). *The Scrum Guide*.
- Scrum.org. *Kanban Guide for Scrum Teams*.
- Vacanti, D. e Coleman, E. (2020). *The Kanban Guide*.

---

# Regras de uso da IA

Durante o desenvolvimento do projecto, o grupo pode recorrer a ferramentas de inteligência artificial como apoio à investigação, esclarecimento de conceitos, revisão de documentação e resolução de dificuldades técnicas. Contudo, as respostas produzidas devem ser verificadas antes de serem utilizadas como fundamento para decisões ou entregáveis.

A utilização da IA não substitui a consulta das fontes originais nem a responsabilidade dos membros pelo trabalho apresentado.

## Experiência de verificação

**Ferramenta utilizada:** Claude.ai e ChatGPT (GPT-6).

**Data:** 26/12/2026.

**Pergunta colocada:**

> Quais são os papéis do Scrum e os seus eventos?

**Resposta obtida:**

O Scrum Guide 2020 define três responsabilidades (*accountabilities*) na equipa Scrum:

- **Product Owner:** responsável por maximizar o valor do produto e pela gestão eficaz da Lista do Produto.
- **Scrum Master:** responsável por estabelecer o Scrum conforme definido no Guia e pela eficácia da equipa.
- **Developers:** responsáveis por criar um Incremento utilizável em cada Sprint, planear o trabalho, garantir a qualidade e adaptar diariamente o plano.

O Scrum estabelece cinco eventos:

1. **Sprint:** período fixo que contém todos os restantes eventos.
2. **Sprint Planning (Planeamento da Sprint):** define o valor, o trabalho seleccionado e a forma de o realizar.
3. **Daily Scrum (Reunião Diária):** inspecciona o progresso em direcção ao Objectivo da Sprint e adapta o plano de trabalho.
4. **Sprint Review (Revisão da Sprint):** inspecciona o resultado e determina adaptações futuras.
5. **Sprint Retrospective (Retrospectiva da Sprint):** identifica melhorias para aumentar a qualidade e a eficácia da equipa.

**Análise e comparação com o Scrum Guide 2020:**

A resposta apresenta correctamente as três responsabilidades e os cinco eventos. Contudo, existe uma diferença terminológica importante: a pergunta utiliza a expressão «papéis», enquanto o Scrum Guide 2020 utiliza *accountabilities*, traduzido como responsabilidades. Esta alteração reforça que Product Owner, Scrum Master e Developers representam compromissos assumidos perante a equipa, e não cargos hierárquicos.

Outra observação importante é que o Daily Scrum não exige obrigatoriamente três perguntas específicas. O Guia permite que os Developers escolham a estrutura e as técnicas utilizadas, desde que o evento se concentre no progresso relativamente ao Objectivo da Sprint e produza um plano accionável para as 24 horas seguintes.

**Conclusão:** a IA revelou-se útil para obter uma explicação inicial, mas a consulta directa do Scrum Guide 2020 foi necessária para identificar a diferença terminológica e confirmar os detalhes dos eventos. Por isso, o grupo deve utilizar a IA como ferramenta de apoio, verificando sempre as informações nas fontes originais.

**Fonte de verificação:** Schwaber, K. e Sutherland, J. (2020). *The Scrum Guide*, secções «The Scrum Team», «Scrum Events» e «Daily Scrum».

https://scrumguides.org/scrum-guide.html