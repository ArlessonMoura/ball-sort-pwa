# AGENTS.md — Diretrizes Operacionais para Agentes de IA

## 1. Governança e Contexto Obrigatório

Este repositório segue rigorosamente o padrão definido em `DOCUMENTATION_STANDARD.md`.

Antes de iniciar qualquer atividade, consulte nesta ordem:

1. `AGENTS.md` (este arquivo)
2. `IMPLEMENTATION_STATUS.md` (identificar tarefa atual e seção `HANDOFF`)
3. `IMPLEMENTATION_PLAN.md` (verificar escopo, dependências e critérios de aceitação da tarefa)
4. `ARCHITECTURE.md` (conferir estrutura de pastas, ADRs e limites de camada)
5. `PRODUCT_SPEC.md` e `REQUIREMENTS.md` (confirmar regras `BR-*` e requisitos `RF-*`/`RNF-*`)

Inspecione também os arquivos de código existentes antes de criar ou alterar qualquer módulo.

## 2. Regras de Execução e Código

- **Linguagem:** Utilize exclusivamente **JavaScript ES2022+ com JSDoc** (`// @ts-check` no topo de todo arquivo `.js`). Não introduza arquivos `.ts`, React ou bibliotecas pesadas de animação/jogo.
- **Separação de Camadas:**
  - `src/game/` não pode importar ou acessar `document`, `window` ou elementos DOM.
  - `src/juice/` deve animar apenas propriedades compostas por GPU (`transform`, `opacity`).
- **Fidelidade ao Escopo:** Execute uma `TASK-*` por vez. Não invente regras de negócio nem implemente funcionalidades fora da tarefa atual.
- **Integridade:** Não recrie funcionalidades já existentes e preserve o comportamento validado.

## 3. Comandos de Validação

Toda tarefa que envolver código só pode ser considerada concluída após executar e validar:

- Checagem de tipos JSDoc: `npx tsc -p jsconfig.json --noEmit`
- Build de produção e geração PWA: `npm run build`

## 4. Atualização Documental Obrigatória

Ao concluir (ou interromper) uma tarefa, atualize imediatamente:

1. `IMPLEMENTATION_STATUS.md`: marque a tarefa concluída, atualize arquivos afetados, resultados da validação e reescreva a seção `HANDOFF` com a próxima ação exata.
2. `IMPLEMENTATION_PLAN.md`: atualize o status se houver ajustes de escopo/dependência.
3. `DEVELOPMENT_LOG.md`: registre entrada datada para entregas de tarefas, decisões técnicas ou correções relevantes.
4. `ARCHITECTURE.md`: atualize caso haja qualquer mudança na estrutura de pastas ou decisão técnica.

## 5. Protocolo de Encerramento de Sessão

Antes de finalizar sua resposta ao usuário, apresente sempre um resumo objetivo contendo:

- Tarefa executada e o que foi implementado;
- Resultado das validações (`tsc` e `build`);
- Arquivos de código e documentação atualizados;
- Próxima tarefa recomendada (`TASK-*`).
