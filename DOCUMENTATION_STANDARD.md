**manual de metodologia e governança documental para desenvolvimento de software assistido por agentes de IA.**

O texto foi estruturado para servir como referência operacional para agentes de IA, desenvolvedores humanos e equipes que precisem compreender, implementar ou dar continuidade a um projeto.

# Metodologia de Documentação e Governança para Desenvolvimento Assistido por IA

**Versão:** 1.0\
**Status:** Aprovado\
**Finalidade:** Padronizar a documentação, execução, rastreabilidade e continuidade de projetos de software desenvolvidos com assistência de agentes de Inteligência Artificial.

---

# 1. Objetivo e princípios da metodologia

Esta metodologia estabelece um padrão documental para orientar integralmente o ciclo de desenvolvimento de aplicações de software, desde a concepção do produto até sua implementação, validação, manutenção e evolução.

A documentação deve funcionar como uma memória externa, persistente e compartilhada do projeto, permitindo que diferentes agentes de IA e desenvolvedores humanos compreendam o contexto, recuperem decisões anteriores e deem continuidade ao desenvolvimento sem depender do histórico de conversas de sessões anteriores.

O padrão foi concebido para resolver quatro problemas fundamentais:

### 1.1. Persistência de contexto

A documentação deve armazenar o conhecimento acumulado durante o desenvolvimento.

Uma nova sessão de trabalho deve conseguir recuperar as informações essenciais do projeto, incluindo sua finalidade, regras de negócio, arquitetura, requisitos, decisões técnicas e estado atual da implementação.

### 1.2. Rastreabilidade

Deve existir uma relação identificável entre:

- Regras de negócio.
- Requisitos funcionais e não funcionais.
- Decisões arquiteturais.
- Etapas e tarefas de implementação.
- Critérios de aceitação.
- Testes e resultados de validação.

Essa relação permite identificar quais partes do sistema atendem a determinado requisito e quais funcionalidades ainda precisam ser implementadas ou validadas.

### 1.3. Recuperabilidade

O desenvolvimento não deve depender da continuidade de uma sessão específica, da disponibilidade de créditos de determinado provedor ou da permanência de um agente de IA.

Em caso de interrupção, esgotamento de créditos, troca de modelo, encerramento de sessão ou substituição do agente, a documentação deve permitir a recuperação precisa do ponto de desenvolvimento.

### 1.4. Transferência de conhecimento

A documentação deve permitir que desenvolvedores humanos ou agentes de IA que nunca participaram do projeto compreendam sua estrutura, finalidade, funcionamento e decisões anteriores.

O conhecimento relevante deve permanecer no repositório, e não exclusivamente na memória de quem desenvolveu o software.

---

# 2. Estrutura documental do projeto

A estrutura padrão é composta por sete documentos principais:

| Documento                  | Responsabilidade                                                   |
| -------------------------- | ------------------------------------------------------------------ |
| `PRODUCT_SPEC.md`          | Especificação integral do produto, domínio e regras de negócio.    |
| `REQUIREMENTS.md`          | Requisitos funcionais, não funcionais e critérios de aceitação.    |
| `ARCHITECTURE.md`          | Arquitetura, tecnologias, estrutura de pastas e decisões técnicas. |
| `IMPLEMENTATION_PLAN.md`   | Planejamento, etapas, dependências e tarefas de implementação.     |
| `IMPLEMENTATION_STATUS.md` | Estado atual, pendências e ponto de retomada.                      |
| `DEVELOPMENT_LOG.md`       | Histórico cronológico de alterações e decisões relevantes.         |
| `AGENTS.md`                | Instruções operacionais e regras de atuação dos agentes de IA.     |

Cada documento possui responsabilidade própria. A separação evita redundância excessiva, conflitos de informação e concentração de todo o conhecimento em arquivos extensos e difíceis de manter.

## 2.1. PRODUCT_SPEC.md — Especificação do produto

**Pergunta central: O que estamos construindo, para quem, por quê e como o negócio funciona?**

Este documento representa a especificação conceitual e funcional do produto.

Deve fornecer uma compreensão integral do domínio do negócio, independentemente das tecnologias utilizadas para implementar o software.

Seu conteúdo deve contemplar:

- Visão geral e propósito do produto.
- Problema que o software pretende resolver.
- Objetivos e resultados esperados.
- Público-alvo e perfis de usuários.
- Atores envolvidos e suas responsabilidades.
- Descrição de todos os módulos e funcionalidades.
- Fluxos operacionais e jornadas dos usuários.
- Entidades do domínio e seus relacionamentos conceituais.
- Regras de negócio completas.
- Restrições e condições especiais.
- Exceções e comportamentos esperados.
- Vocabulário e terminologia do domínio.

### Exemplo de aplicação

Em uma plataforma educacional, o documento deve descrever os conceitos de curso, módulo, aula, matrícula, progresso e avaliação.

Também deve especificar:

- Como um aluno acessa os cursos.
- Quais condições permitem acessar uma aula.
- Como funciona a conclusão de módulos.
- Como o progresso é calculado.
- Quais condições permitem concluir um curso.
- Quais restrições se aplicam a cada perfil de usuário.

As regras de negócio devem ser descritas explicitamente, evitando que agentes de IA precisem deduzir comportamentos a partir de nomes de componentes, estruturas de banco de dados ou conversas anteriores.

O documento descreve o comportamento esperado do produto, e não sua implementação técnica.

## 2.2. REQUIREMENTS.md — Requisitos do sistema

**Pergunta central: O que o sistema precisa cumprir?**

Este documento transforma a especificação do produto em requisitos identificáveis, objetivos e verificáveis.

Deve contemplar:

- Requisitos funcionais (RF).
- Requisitos não funcionais (RNF).
- Requisitos de segurança.
- Requisitos de desempenho.
- Acessibilidade e responsividade.
- Compatibilidade com navegadores e dispositivos.
- Critérios de aceitação.
- Restrições técnicas e operacionais.
- Requisitos de qualidade e confiabilidade.

Cada requisito deve possuir um identificador único e uma descrição suficientemente precisa para orientar a implementação e sua validação.

### Exemplo

| ID      | Requisito           | Critério de aceitação                                             |
| ------- | ------------------- | ----------------------------------------------------------------- |
| RF-001  | Cadastro de usuário | Usuário consegue criar uma conta válida.                          |
| RF-002  | Autenticação        | Usuário consegue entrar e sair da plataforma.                     |
| RF-003  | Acesso às aulas     | Aluno matriculado consegue acessar as aulas disponíveis.          |
| RNF-001 | Segurança           | Usuários não conseguem acessar dados privados de outros usuários. |

Os requisitos devem estar relacionados às regras de negócio correspondentes e às tarefas responsáveis por sua implementação.

Um requisito somente deve ser considerado atendido quando seus critérios de aceitação tiverem sido verificados.

## 2.3. ARCHITECTURE.md — Arquitetura e decisões técnicas

**Pergunta central: Como o sistema será construído?**

Este documento registra a arquitetura técnica vigente e as decisões de engenharia que orientam a implementação.

Deve contemplar:

- Tecnologias e versões da stack.
- Justificativa das escolhas tecnológicas.
- Arquitetura geral da aplicação.
- Organização e estrutura das pastas.
- Responsabilidades de cada módulo.
- Camadas e limites de responsabilidade.
- Comunicação entre frontend, backend e serviços externos.
- Modelagem técnica de dados.
- Integrações e APIs.
- Estratégias de autenticação e autorização.
- Estratégias de segurança.
- Estratégias de testes.
- Deploy, infraestrutura e ambientes.
- Decisões arquiteturais relevantes.

### Exemplo de aplicação

Em um projeto que utiliza Supabase, o documento deve especificar:

- Utilização do PostgreSQL.
- Estratégia de autenticação com Supabase Auth.
- Utilização do Storage.
- Políticas de Row Level Security (RLS).
- Organização das tabelas e relacionamentos.
- Estratégia de comunicação entre frontend e Supabase.
- Responsabilidade de cada camada da aplicação.

As decisões técnicas relevantes devem apresentar sua justificativa, alternativas consideradas e consequências da escolha.

A estrutura de pastas documentada deve corresponder à estrutura real do repositório.

Sempre que houver alterações arquiteturais ou estruturais, este documento deve ser atualizado.

## 2.4. IMPLEMENTATION_PLAN.md — Plano de implementação

**Pergunta central: O que precisa ser construído, em qual ordem e por meio de quais tarefas?**

Este documento estabelece o planejamento executivo e técnico do desenvolvimento.

Não deve ser uma lista genérica de atividades. Deve decompor o projeto em unidades de trabalho coerentes, respeitando:

1. A lógica e as dependências do negócio.
2. A arquitetura definida.
3. A ordem necessária de implementação.
4. As dependências técnicas entre funcionalidades.
5. A capacidade de execução e contexto dos agentes de IA.
6. A possibilidade de validar e entregar cada unidade de trabalho independentemente.

A decomposição deve seguir uma hierarquia:

**Fase → Etapa → Tarefa**

### Fase

Representa uma divisão macro do projeto, com objetivo e resultado esperado.

Exemplo: Fundação do projeto.

### Etapa

Representa uma unidade lógica de desenvolvimento dentro de uma fase.

Exemplo: Configuração e estrutura inicial.

### Tarefa

Representa uma unidade executável de trabalho, com escopo delimitado e critérios objetivos de conclusão.

Exemplo: Configurar autenticação.

### Especificação obrigatória das tarefas

Cada tarefa deve possuir:

- Identificador único: `TASK-001`.
- Título.
- Objetivo.
- Descrição do escopo.
- Requisitos relacionados.
- Regras de negócio envolvidas.
- Dependências.
- Arquivos e módulos envolvidos, quando conhecidos.
- Orientações técnicas.
- Restrições de implementação.
- Critérios de aceitação.
- Testes necessários.
- Resultado esperado.

### Dimensionamento das tarefas

As tarefas devem ser dimensionadas para permitir que um agente de IA execute, compreenda, valide e documente o trabalho sem exigir a reconstrução integral do contexto do projeto.

A divisão deve considerar:

- Complexidade técnica.
- Quantidade de arquivos envolvidos.
- Dependências entre componentes.
- Complexidade das regras de negócio.
- Risco de inconsistência.
- Capacidade de validação independente.
- Limites de contexto e execução dos agentes disponíveis.

O objetivo não é fragmentar excessivamente o desenvolvimento, mas estabelecer unidades de trabalho suficientemente independentes e verificáveis.

O plano deve ser atualizado sempre que novas necessidades, dependências ou alterações de escopo forem identificadas.

## 2.5. IMPLEMENTATION_STATUS.md — Estado da implementação

**Pergunta central: Qual é o estado real do projeto e de onde devemos continuar?**

Este documento é o principal mecanismo de recuperação de contexto operacional.

Deve permitir que um agente que nunca participou do desenvolvimento identifique rapidamente o estado atual do projeto e a próxima ação necessária.

Deve contemplar:

- Estado geral do projeto.
- Fase e etapa atuais.
- Última tarefa concluída.
- Tarefa em andamento.
- Tarefas pendentes.
- Funcionalidades implementadas.
- Funcionalidades parcialmente implementadas.
- Arquivos criados ou modificados.
- Testes executados e respectivos resultados.
- Problemas conhecidos.
- Bloqueios e dependências.
- Próxima ação recomendada.
- Ponto exato de retomada.

### Estrutura de referência

```
# IMPLEMENTATION_STATUS.md

## Estado geral

Em desenvolvimento.

## Progresso

- Fase atual: 02 - Autenticação
- Etapa atual: 02.03 - Cadastro
- Última tarefa concluída: TASK-014
- Tarefa atual: TASK-015

## TASK-015 — Implementação do cadastro

Status: EM ANDAMENTO

### Implementado
- Formulário de cadastro criado.
- Validação dos campos implementada.
- Integração inicial com Supabase Auth.

### Pendente
- Tratamento de erros da API.
- Feedback visual de sucesso.
- Testes de integração.

### Arquivos envolvidos
- src/features/auth/RegisterForm.tsx
- src/services/auth.ts

### Validação
- Build: aprovado.
- Testes automatizados: pendentes.

## HANDOFF — Ponto de retomada

Próxima ação:
Implementar tratamento dos erros retornados
pelo Supabase Auth no fluxo de cadastro.

Antes de continuar:
1. Inspecionar os arquivos envolvidos.
2. Verificar o código já implementado.
3. Conferir os requisitos e critérios de aceitação.
4. Não recriar funcionalidades existentes.

## Bloqueios
Nenhum.
```

### Requisito de precisão

O documento não deve depender exclusivamente de percentuais de progresso.

Informações como "autenticação 60% concluída" não são suficientes para permitir a continuidade do trabalho.

O agente precisa conhecer:

- O que foi efetivamente implementado.
- O que ainda não foi implementado.
- Quais arquivos foram afetados.
- Quais validações foram realizadas.
- Quais problemas permanecem.
- Qual é a próxima ação concreta.

### Seção HANDOFF

A seção `HANDOFF` deve ser mantida como referência prioritária para a retomada de trabalho.

Ela deve descrever o ponto exato em que a execução foi interrompida, incluindo tarefas parcialmente concluídas e eventuais riscos de continuidade.

Esse mecanismo deve permitir a substituição de agentes, modelos e provedores sem perda do contexto operacional.

## 2.6. DEVELOPMENT_LOG.md — Histórico de desenvolvimento

**Pergunta central: O que aconteceu durante a evolução do projeto e por que determinadas mudanças foram realizadas?**

Este documento funciona como um diário técnico cronológico.

Sua função é registrar acontecimentos relevantes durante o desenvolvimento, preservando o histórico de alterações, problemas identificados, decisões e justificativas.

Não deve substituir os documentos que descrevem o estado atual.

A distinção entre os documentos é:

- `ARCHITECTURE.md`: registra a arquitetura vigente.
- `IMPLEMENTATION_STATUS.md`: registra o estado atual da implementação.
- `DEVELOPMENT_LOG.md`: registra os acontecimentos que levaram o projeto ao estado atual.

### Quando registrar uma entrada

Devem ser registrados acontecimentos relevantes, como:

- Implementação de funcionalidades importantes.
- Alterações arquiteturais.
- Mudanças de tecnologias ou dependências relevantes.
- Refatorações significativas.
- Correções de problemas importantes.
- Alterações nas regras de negócio.
- Decisões técnicas com impacto futuro.
- Problemas e limitações identificados.
- Mudanças de estratégia de implementação.

Não é necessário registrar cada linha de código modificada ou cada operação trivial.

### Estrutura de referência

```
# DEVELOPMENT_LOG.md

## 2026-12-24 — Implementação de autenticação

### Contexto
Início da implementação do fluxo de cadastro.

### Alterações
- Criado RegisterForm.tsx.
- Criado serviço de autenticação.
- Configurada integração com Supabase Auth.

### Decisões
A autenticação será centralizada no serviço auth.ts,
evitando chamadas diretas ao Supabase em múltiplos componentes.

### Problemas identificados
O tratamento de erros ainda não contempla
todos os retornos possíveis da API.

### Resultado
Implementação parcial.
Build executado com sucesso.

### Documentos afetados
- ARCHITECTURE.md
- IMPLEMENTATION_STATUS.md
```

O histórico deve permitir compreender não apenas o que foi alterado, mas também a motivação e as consequências das mudanças.

Decisões arquiteturais importantes devem ser refletidas no documento de arquitetura vigente. O histórico preserva sua evolução.

## 2.7. AGENTS.md — Diretrizes operacionais para agentes de IA

**Pergunta central: Como os agentes devem atuar dentro deste projeto?**

Este documento estabelece as regras de comportamento, execução e governança aplicáveis aos agentes de IA que trabalham no repositório.

Funciona como um contrato operacional persistente.

Deve contemplar:

- Documentos obrigatórios para leitura.
- Ordem de consulta ao contexto.
- Padrões de código.
- Convenções de nomenclatura.
- Restrições arquiteturais.
- Comandos de instalação, execução, testes e build.
- Política para alterações fora do escopo.
- Orientações para lidar com informações ausentes.
- Regras de atualização documental.
- Procedimentos de validação.
- Procedimentos de encerramento e handoff.

### Estrutura de referência

```
# AGENTS.md

## 1. Contexto obrigatório

Antes de iniciar qualquer atividade, consulte:

1. PRODUCT_SPEC.md
2. REQUIREMENTS.md
3. ARCHITECTURE.md
4. IMPLEMENTATION_PLAN.md
5. IMPLEMENTATION_STATUS.md
6. DEVELOPMENT_LOG.md, quando relevante.

Inspecione também o código existente antes de realizar alterações.

## 2. Regras de execução

- Não implemente funcionalidades fora do escopo acordado.
- Não invente regras de negócio.
- Respeite as decisões arquiteturais vigentes.
- Não recrie funcionalidades já implementadas.
- Não considere uma tarefa concluída sem validação.
- Identifique divergências entre documentação e código.

## 3. Atualização documental

Após cada implementação:

- Atualize os documentos afetados.
- Registre decisões relevantes no DEVELOPMENT_LOG.md.
- Atualize o IMPLEMENTATION_STATUS.md.
- Atualize o IMPLEMENTATION_PLAN.md quando necessário.
- Registre o ponto exato de retomada.

## 4. Encerramento

Antes de encerrar uma tarefa, informe:

- O que foi implementado.
- O que foi validado.
- O que ficou pendente.
- Quais documentos foram atualizados.
- Quais problemas permanecem.
- Qual é a próxima ação recomendada.
```

O `AGENTS.md` deve ser conciso o suficiente para funcionar como orientação operacional, sem duplicar a especificação integral do produto ou da arquitetura.

---

# 3. Relação e rastreabilidade entre documentos

Os documentos não devem funcionar como arquivos isolados.

Devem compor um sistema integrado de documentação, no qual cada artefato possui uma responsabilidade específica e mantém relações identificáveis com os demais.

## 3.1. Fluxo documental

O fluxo conceitual de informação é:

1. `PRODUCT_SPEC.md`: define o produto e suas regras de negócio.
2. `REQUIREMENTS.md`: transforma essas definições em requisitos verificáveis.
3. `ARCHITECTURE.md`: define como os requisitos serão atendidos tecnicamente.
4. `IMPLEMENTATION_PLAN.md`: decompõe o trabalho em fases, etapas e tarefas.
5. `IMPLEMENTATION_STATUS.md`: registra o estado real da execução.
6. `DEVELOPMENT_LOG.md`: preserva o histórico das mudanças.
7. `AGENTS.md`: orienta como os agentes devem operar sobre todos esses artefatos.

## 3.2. Rastreabilidade por identificadores

Deve ser adotado um sistema de identificadores únicos para conectar os elementos do projeto.

Exemplo:

`BR-012 → RF-018 → TASK-025 → TEST-031`

Onde:

- `BR-012`: regra de negócio.
- `RF-018`: requisito funcional relacionado.
- `TASK-025`: tarefa responsável pela implementação.
- `TEST-031`: teste responsável pela validação.

Essa relação permite rastrear uma regra de negócio desde sua definição até sua implementação e validação.

A rastreabilidade também permite identificar:

- Regras de negócio sem requisitos correspondentes.
- Requisitos sem tarefas planejadas.
- Tarefas sem critérios de aceitação.
- Implementações sem testes.
- Requisitos cuja implementação ainda não foi concluída.

---

# 4. Protocolo obrigatório de desenvolvimento

Todo agente que trabalhar no projeto deve seguir um ciclo de execução padronizado.

## 4.1. Antes de iniciar uma implementação

O agente deve:

1. Ler o `AGENTS.md`.
2. Consultar os documentos necessários para compreender o escopo.
3. Inspecionar o código existente.
4. Identificar a tarefa correspondente no plano.
5. Consultar os requisitos e regras de negócio relacionados.
6. Verificar as dependências da tarefa.
7. Conferir o estado atual da implementação.
8. Identificar divergências entre documentação e código.
9. Confirmar o escopo e os critérios de aceitação antes de executar.

Nenhuma funcionalidade deve ser implementada com base exclusivamente em suposições ou no histórico de conversas.

## 4.2. Durante a implementação

O agente deve:

- Seguir a arquitetura e os acordos técnicos vigentes.
- Respeitar o escopo definido.
- Não inventar regras de negócio.
- Preservar funcionalidades existentes.
- Evitar alterações não relacionadas à tarefa.
- Atualizar o plano quando novas dependências forem identificadas.
- Registrar decisões relevantes.
- Comunicar problemas e bloqueios.
- Manter a consistência entre código e documentação.

Quando uma necessidade não estiver suficientemente especificada, o agente deve identificar a lacuna e buscar esclarecimento ou registrar a proposta de decisão antes de assumir um comportamento.

## 4.3. Depois da implementação

O agente deve:

1. Executar os testes necessários.
2. Verificar os critérios de aceitação.
3. Validar build, lint e demais verificações aplicáveis.
4. Atualizar o estado da tarefa.
5. Atualizar o plano quando houver mudanças.
6. Atualizar a arquitetura quando decisões técnicas forem alteradas.
7. Atualizar os requisitos ou a especificação quando houver mudanças no produto.
8. Registrar acontecimentos relevantes no histórico.
9. Atualizar o ponto de retomada.

Uma tarefa somente poderá ser marcada como concluída quando seus critérios de aceitação tiverem sido verificados e os resultados estiverem registrados.

Caso alguma validação não possa ser executada, essa limitação deverá ser explicitamente documentada.

## 4.4. Antes de encerrar uma sessão

O agente deve garantir que outro agente consiga continuar o desenvolvimento sem depender da conversa atual.

Para isso, deve:

- Informar o que foi concluído.
- Informar o que permaneceu pendente.
- Identificar problemas e bloqueios.
- Registrar arquivos afetados.
- Registrar resultados de validação.
- Atualizar a seção `HANDOFF`.
- Indicar a próxima ação concreta.
- Confirmar que os documentos afetados foram atualizados.

O encerramento de uma sessão não deve resultar em perda do contexto operacional.

---

# 5. Matriz de atualização documental

Todos os documentos são registros vivos.

Qualquer alteração relevante no produto, nas regras de negócio, nos requisitos, na arquitetura ou na implementação deve provocar a revisão dos documentos impactados.

| Acontecimento                          | Documentos que devem ser avaliados                     |
| -------------------------------------- | ------------------------------------------------------ |
| Nova regra de negócio                  | PRODUCT_SPEC, REQUIREMENTS, PLAN e STATUS              |
| Alteração de regra de negócio          | PRODUCT_SPEC, REQUIREMENTS, PLAN e STATUS              |
| Novo requisito                         | REQUIREMENTS, PLAN e STATUS                            |
| Alteração de requisito                 | REQUIREMENTS, PLAN e STATUS                            |
| Mudança de tecnologia                  | ARCHITECTURE, PLAN e STATUS                            |
| Mudança estrutural de pastas           | ARCHITECTURE                                           |
| Nova funcionalidade                    | PLAN, STATUS, LOG e especificações pertinentes         |
| Conclusão de tarefa                    | PLAN, STATUS e LOG                                     |
| Mudança arquitetural                   | ARCHITECTURE, LOG e documentos afetados                |
| Correção de bug                        | STATUS e LOG, além dos requisitos e testes pertinentes |
| Interrupção inesperada                 | STATUS, especialmente HANDOFF                          |
| Alteração de escopo                    | PRODUCT_SPEC, REQUIREMENTS, PLAN e STATUS              |
| Alteração de procedimentos dos agentes | AGENTS.md                                              |

A avaliação dos documentos afetados é obrigatória, mas não significa que todos precisam ser modificados em toda execução.

O objetivo é evitar documentação redundante e garantir que cada arquivo reflita sua responsabilidade.

---

# 6. Hierarquia de autoridade e resolução de divergências

A consistência entre documentação e implementação é um requisito fundamental.

Podem ocorrer situações em que o código implementado não corresponda à documentação vigente, ou em que dois documentos apresentem informações conflitantes.

Para lidar com essas situações, deve ser adotada a seguinte hierarquia de autoridade:

| Fonte                                      | Autoridade                                 |
| ------------------------------------------ | ------------------------------------------ |
| Código executável e comportamento validado | Estado efetivamente implementado           |
| PRODUCT_SPEC.md                            | Produto e regras de negócio acordadas      |
| REQUIREMENTS.md                            | Condições que o sistema precisa satisfazer |
| ARCHITECTURE.md                            | Decisões técnicas vigentes                 |
| IMPLEMENTATION_PLAN.md                     | Trabalho planejado e suas dependências     |
| IMPLEMENTATION_STATUS.md                   | Estado operacional da implementação        |
| DEVELOPMENT_LOG.md                         | Histórico de acontecimentos e decisões     |

### Regras de resolução

1. O código é a referência para identificar o comportamento efetivamente implementado, mas não substitui a especificação do comportamento desejado.
2. O `PRODUCT_SPEC.md` define o comportamento de negócio acordado.
3. O `REQUIREMENTS.md` formaliza as condições verificáveis desse comportamento.
4. O `ARCHITECTURE.md` registra as decisões técnicas vigentes.
5. O `IMPLEMENTATION_PLAN.md` orienta o trabalho futuro.
6. O `IMPLEMENTATION_STATUS.md` informa o estado real da execução.
7. O `DEVELOPMENT_LOG.md` preserva o histórico, sem substituir as informações vigentes.

Quando uma divergência for identificada, o agente não deve escolher arbitrariamente uma das versões.

Deve:

- Identificar o conflito.
- Investigar sua origem.
- Verificar o comportamento atual do código.
- Consultar os requisitos e decisões vigentes.
- Determinar se houve uma mudança aprovada ou uma implementação divergente.
- Registrar a resolução.
- Atualizar os documentos afetados.

Caso não seja possível determinar a intenção correta, o agente deve interromper a alteração dependente e solicitar esclarecimento.

---

# 7. Requisitos de qualidade documental

A documentação deve atender aos seguintes princípios:

### 7.1. Clareza

As informações devem ser compreensíveis para desenvolvedores e agentes que não participaram da concepção do projeto.

### 7.2. Precisão

Descrições vagas devem ser evitadas. Regras, requisitos, tarefas e critérios devem ser objetivos e verificáveis.

### 7.3. Atualização

Os documentos devem refletir o estado vigente do projeto.

Informações obsoletas devem ser corrigidas ou identificadas explicitamente.

### 7.4. Rastreabilidade

Regras, requisitos, tarefas e testes devem possuir identificadores quando necessário para estabelecer relações entre os artefatos.

### 7.5. Não redundância

Cada informação deve possuir um documento de referência principal.

Outros documentos podem referenciá-la, mas devem evitar reproduzir integralmente seu conteúdo.

### 7.6. Independência de ferramenta

A metodologia deve ser utilizável por diferentes agentes, modelos, IDEs e provedores de IA.

Nenhuma informação essencial pode depender exclusivamente de uma plataforma específica.

### 7.7. Verificabilidade

Toda afirmação de conclusão deve estar respaldada por implementação e validação compatíveis.

Não devem ser registrados como concluídos testes, funcionalidades ou alterações que não tenham sido efetivamente executados ou verificados.

### 7.8. Segurança

Credenciais, tokens, senhas, chaves privadas e demais segredos não devem ser armazenados nos documentos.

Devem ser documentadas apenas suas formas de configuração, referências a variáveis de ambiente e procedimentos seguros de utilização.

---

# 8. Resultado esperado da metodologia

A adoção deste padrão estabelece um ambiente de desenvolvimento no qual o conhecimento do projeto permanece independente dos agentes responsáveis por sua execução.

A documentação passa a desempenhar quatro funções estratégicas:

| Dimensão                      | Resultado esperado                                          |
| ----------------------------- | ----------------------------------------------------------- |
| Persistência de contexto      | Recuperação integral do conhecimento acumulado.             |
| Rastreabilidade               | Relação entre regras, requisitos, tarefas e testes.         |
| Recuperabilidade              | Continuidade mesmo após interrupções ou troca de agentes.   |
| Transferência de conhecimento | Compreensão do projeto por novos desenvolvedores e agentes. |

## 8.1. Independência de agentes

A inteligência artificial deve ser considerada um executor substituível dentro do processo de desenvolvimento.

O conhecimento do produto, suas regras, arquitetura, decisões e estado de implementação deve permanecer no repositório.

Dessa forma, a continuidade do projeto não fica condicionada à memória de um modelo específico, ao histórico de uma conversa ou à disponibilidade de créditos de determinado provedor.

## 8.2. Aplicabilidade

O padrão é recomendado para projetos que demandem evolução contínua, múltiplas funcionalidades, manutenção, integração de serviços e participação recorrente de agentes de IA.

Sua aplicação pode ser simplificada em protótipos pequenos, desde que sejam preservadas as informações necessárias para compreender e recuperar o trabalho.

## 8.3. Princípio fundamental

**A documentação não é um complemento da implementação. Ela é parte integrante do processo de engenharia de software.**

O desenvolvimento somente estará documentalmente consistente quando o código, os requisitos, a arquitetura, o planejamento e o estado da implementação estiverem alinhados.

A conclusão de uma tarefa deve entregar não apenas código funcional, mas também conhecimento atualizado e suficiente para que qualquer agente ou desenvolvedor autorizado possa compreender, validar, manter e continuar o projeto.

**Recomendação de adoção:** mantenha esse manual como um padrão reutilizável, por exemplo, `DOCUMENTATION_STANDARD.md`, em um repositório próprio de templates. Nos projetos individuais, o `AGENTS.md` deve instruir os agentes a seguir esse padrão.

Assim, você separa a metodologia que governa seus projetos da documentação específica de cada produto. Isso permite evoluir seu método sem precisar reconstruí-lo em cada repositório.

---

## Nota de Autoria e Filosofia de Trabalho

Esta metodologia foi concebida a partir de necessidades práticas de engenharia para equilibrar o **ritmo acelerado de entrega proporcionado pelos agentes de IA** com o **controle humano rigoroso sobre cada decisão arquitetural e cada bloco de código**.

Embora sintetize preferências pessoais de fluxo de trabalho, sua estrutura é intencionalmente **simples, didática e acessível** a desenvolvedores de diferentes níveis de experiência. Conceitualmente, apoia-se nos ciclos curtos e na validação contínua do **Extreme Programming (XP)** combinados à rastreabilidade e clareza documental do **Rational Unified Process (RUP)**.

Mais do que automatizar tarefas, este padrão parte do princípio de que programar continua sendo um ofício ativo: ele foi pensado para **ambientes e IDEs agênticas** em que o desenvolvedor mantém à mão todas as ferramentas clássicas da engenharia de software e pode inspecionar, revisar e aprovar cada alteração **diff por diff**, preservando autoria, entendimento técnico e domínio completo sobre o sistema construído.
