# Modelo de dados


## 1. Princípios de modelação

- Chaves primárias inteiras e auto-incrementadas (`id`).
- Nada é apagado: ocorrências são **anuladas**, medidas **canceladas**, e
  alunos e utilizadores **desactivados**.
- Palavras-passe guardadas apenas como *hash*.
- Todos os dados de teste são fictícios (Lei n.º 22/11).

## 2. Diagrama entidade-relação

```mermaid
erDiagram
  TURNO ||--o{ TURMA : tem
  CURSO ||--o{ TURMA : tem
  CLASSE ||--o{ TURMA : tem
  TURNO |o--o{ UTILIZADOR : "coordena"
  TURMA ||--o{ ALUNO : "inscreve"
  ALUNO ||--o{ ALUNO_ENCARREGADO : tem
  ENCARREGADO ||--o{ ALUNO_ENCARREGADO : tem
  CATEGORIA_OCORRENCIA ||--o{ OCORRENCIA : classifica
  TURNO ||--o{ OCORRENCIA : "ocorre em"
  UTILIZADOR ||--o{ OCORRENCIA : regista
  OCORRENCIA ||--o{ OCORRENCIA_ALUNO : envolve
  ALUNO ||--o{ OCORRENCIA_ALUNO : "é envolvido"
  OCORRENCIA ||--o{ PARTICIPANTE : "tem"
  OCORRENCIA_ALUNO ||--o{ MEDIDA : "origina"
  TIPO_MEDIDA ||--o{ MEDIDA : classifica
  MEDIDA ||--o{ HISTORICO_ESTADO_MEDIDA : "regista mudanças"
  ALUNO_ENCARREGADO ||--o{ CONTACTO_ENCARREGADO : "é contactado"
  OCORRENCIA |o--o{ CONTACTO_ENCARREGADO : "motiva"
  ALUNO |o--o{ REUNIAO : "é tema de"
  ENCARREGADO |o--o{ REUNIAO : "participa"
  UTILIZADOR ||--o{ NOTIFICACAO : recebe
  UTILIZADOR ||--o{ REGISTO_AUDITORIA : "executa"
```

## 3. Entidades e atributos

Legenda: **PK** chave primária, **FK** chave estrangeira, **UQ** único,
**?** opcional.

### 3.1 Utilizador (`utilizador`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | Identificador |
| nome | Texto | | Nome completo |
| identificador | Texto | UQ | Nome de utilizador para o login |
| passwordHash | Texto | | *Hash* da palavra-passe |
| perfil | Enum Perfil | | Administrador, Coordenador ou Direcção |
| activo | Booleano | por omissão verdadeiro | Conta desactivada não entra |
| turnoId | Inteiro? | FK → Turno | Turno do coordenador |
| criadoEm, actualizadoEm | Data e hora | | Datas de controlo |

### 3.2 Turno (`turno`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| nome | Texto | UQ | Ex.: Manhã, Tarde, Noite |

### 3.3 Curso (`curso`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| nome | Texto | UQ | Ex.: Informática |

### 3.4 Classe (`classe`)
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| designacao | Texto | UQ | Ex.: 10.ª, 11.ª, 12.ª, 13.ª |

### 3.5 Turma (`turma`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| designacao | Texto | | Ex.: A, B |
| anoLectivo | Texto | | Ex.: 2026/2027 |
| turnoId | Inteiro | FK → Turno | |
| cursoId | Inteiro | FK → Curso | |
| classeId | Inteiro | FK → Classe | |
| | | UQ (designacao, anoLectivo, turnoId, cursoId, classeId) | Impede turmas duplicadas |

### 3.6 Aluno (`aluno`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| numeroProcesso | Texto | UQ | Identificação única do aluno |
| nomeCompleto | Texto | | |
| dataNascimento | Data | | |
| turmaId | Inteiro | FK → Turma | |
| activo | Booleano | por omissão verdadeiro | |
| criadoEm, actualizadoEm | Data e hora | | |

### 3.7 Encarregado (`encarregado`)
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| nomeCompleto | Texto | | |
| telefone | Texto | | |
| criadoEm, actualizadoEm | Data e hora | | |

### 3.8 AlunoEncarregado (`aluno_encarregado`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | Identificador |
| alunoId | Inteiro | FK → Aluno | |
| encarregadoId | Inteiro | FK → Encarregado | |
| parentesco | Texto | | Ex.: pai, mãe, tio |
| | | UQ (alunoId, encarregadoId) | Um encarregado só é associado uma vez ao mesmo aluno |

### 3.9 CategoriaOcorrencia (`categoria_ocorrencia`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| nome | Texto | UQ | Catálogo mantido pelo administrador |
| activa | Booleano | por omissão verdadeiro | |

### 3.10 Ocorrencia (`ocorrencia`)
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| dataHora | Data e hora | | Data e hora do acontecimento |
| local | Texto | | |
| descricao | Texto longo | | Descrição detalhada |
| gravidade | Enum Gravidade | | Leve, moderada ou grave |
| categoriaId | Inteiro | FK → CategoriaOcorrencia | |
| turnoId | Inteiro | FK → Turno | Turno em que ocorreu |
| registadaPorId | Inteiro | FK → Utilizador | Quem registou |
| anulada | Booleano | por omissão falso | Anulada, nunca apagada |
| anuladaEm | Data e hora? | | |
| motivoAnulacao | Texto? | | |
| criadoEm, actualizadoEm | Data e hora | | |

### 3.11 OcorrenciaAluno (`ocorrencia_aluno`)
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | Identificador |
| ocorrenciaId | Inteiro | FK → Ocorrencia | |
| alunoId | Inteiro | FK → Aluno | |
| observacao | Texto? | | Nota sobre o envolvimento do aluno |
| | | UQ (ocorrenciaId, alunoId) | Um aluno só é associado uma vez à mesma ocorrência |

### 3.12 Participante (`participante`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| ocorrenciaId | Inteiro | FK → Ocorrencia | |
| tipo | Enum TipoParticipante | | Testemunha ou interveniente |
| nome | Texto | | |
| funcao | Enum FuncaoParticipante | | Professor, funcionário, aluno ou outro |
| nota | Texto? | | |
| alunoId | Inteiro? | FK → Aluno | Preenchido se for um aluno registado |

### 3.13 TipoMedida (`tipo_medida`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| nome | Texto | UQ | Ex.: advertência, convocação, suspensão |
| activo | Booleano | por omissão verdadeiro | |

### 3.14 Medida (`medida`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| ocorrenciaAlunoId | Inteiro | FK → OcorrenciaAluno | Liga a medida a um aluno de uma ocorrência; garante que o aluno pertence à ocorrência |
| tipoMedidaId | Inteiro | FK → TipoMedida | |
| descricao | Texto longo | | |
| dataAplicacao | Data | | |
| prazo | Data? | | |
| estado | Enum EstadoMedida | por omissão Pendente | |
| registadaPorId | Inteiro | FK → Utilizador | |
| criadoEm, actualizadoEm | Data e hora | | |

### 3.15 HistoricoEstadoMedida (`historico_estado_medida`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| medidaId | Inteiro | FK → Medida | |
| estadoAnterior | Enum EstadoMedida? | | Vazio na criação |
| estadoNovo | Enum EstadoMedida | | |
| alteradoEm | Data e hora | por omissão agora | Data de cada mudança |
| alteradoPorId | Inteiro | FK → Utilizador | |
| nota | Texto? | | |

### 3.16 ContactoEncarregado (`contacto_encarregado`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| alunoEncarregadoId | Inteiro | FK → AlunoEncarregado | Liga o contacto a um aluno e ao seu encarregado; só se contacta um encarregado do aluno |
| ocorrenciaId | Inteiro? | FK → Ocorrencia | Ocorrência que motivou o contacto |
| dataHora | Data e hora | | |
| meio | Enum MeioContacto | | Telefone, presencial ou mensagem |
| resumo | Texto longo | | |
| registadoPorId | Inteiro | FK → Utilizador | |

### 3.17 Reuniao (`reuniao`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| dataHora | Data e hora | | |
| local | Texto? | | |
| assunto | Texto | | |
| participantes | Texto longo? | | Lista livre de participantes |
| alunoId | Inteiro? | FK → Aluno | Aluno a que a reunião diz respeito |
| encarregadoId | Inteiro? | FK → Encarregado | |
| agendadaPorId | Inteiro | FK → Utilizador | |
| criadoEm, actualizadoEm | Data e hora | | |

### 3.18 Notificacao (`notificacao`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| utilizadorId | Inteiro | FK → Utilizador | Destinatário |
| tipo | Enum TipoNotificacao | | Reunião ou medida |
| mensagem | Texto | | |
| lembrarEm | Data e hora | | Quando o lembrete deve aparecer |
| lida | Booleano | por omissão falso | |
| lidaEm | Data e hora? | | |
| reuniaoId | Inteiro? | FK → Reuniao | |
| medidaId | Inteiro? | FK → Medida | |
| criadoEm | Data e hora | | |

### 3.19 RegistoAuditoria (`registo_auditoria`) 
| Atributo | Tipo | Restrições | Descrição |
|---|---|---|---|
| id | Inteiro | PK | |
| utilizadorId | Inteiro | FK → Utilizador | Quem fez a acção |
| accao | Enum AccaoAuditoria | | Criar, alterar ou anular |
| entidade | Enum EntidadeAuditada | | Ocorrência ou medida |
| entidadeId | Inteiro | | Identificador do registo afectado |
| dataHora | Data e hora | por omissão agora | |
| detalhes | JSON? | | Valores antes e depois, se aplicável |

## 4. Relacionamentos

| Relação | Cardinalidade | Implementação |
|---|---|---|
| Turno, Curso, Classe → Turma | 1:N | FK em Turma |
| Turma → Aluno | 1:N | FK em Aluno |
| Turno → Utilizador (coordenador) | 1:N (opcional) | FK em Utilizador |
| Aluno ↔ Encarregado | N:N | Tabela AlunoEncarregado |
| Ocorrência ↔ Aluno | N:N | Tabela OcorrenciaAluno |
| Ocorrência → Participante | 1:N | FK em Participante |
| OcorrenciaAluno → Medida | 1:N | FK `ocorrenciaAlunoId` em Medida |
| Medida → HistoricoEstadoMedida | 1:N | FK em HistoricoEstadoMedida |
| AlunoEncarregado → Contacto | 1:N | FK `alunoEncarregadoId` em ContactoEncarregado |
| Utilizador → Ocorrência, Medida, Contacto, Reunião, Auditoria | 1:N | FK de «quem registou» |
| Utilizador → Notificação | 1:N | FK em Notificacao |

## 5. Enumerações

| Enum | Valores |
|---|---|
| Perfil | ADMINISTRADOR, COORDENADOR, DIRECCAO |
| Gravidade | LEVE, MODERADA, GRAVE |
| EstadoMedida | PENDENTE, EM_CURSO, CUMPRIDA, NAO_CUMPRIDA, CANCELADA |
| TipoParticipante | TESTEMUNHA, INTERVENIENTE |
| FuncaoParticipante | PROFESSOR, FUNCIONARIO, ALUNO, OUTRO |
| MeioContacto | TELEFONE, PRESENCIAL, MENSAGEM |
| TipoNotificacao | REUNIAO, MEDIDA |
| AccaoAuditoria | CRIAR, ALTERAR, ANULAR |
| EntidadeAuditada | OCORRENCIA, MEDIDA |

## 6. Regras de integridade

- O `numeroProcesso` do aluno e o `identificador` do utilizador são únicos.
- Não existem duas turmas iguais no mesmo ano lectivo.
- Uma medida só pode ser aplicada a um aluno que esteja associado à ocorrência.
- Um contacto só pode ser registado com um encarregado associado ao aluno.
- Registos com dependentes não podem ser apagados (restrição por omissão).