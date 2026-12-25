# IMPLEMENTATION_STATUS.md

## Estado Geral

Em evolução para a **v2.0** (`TASK-001` a `TASK-010` concluídas e validadas). Próxima tarefa: **TASK-011** (`src/game/levels.js`).

## Progresso

- **Versão vigente no código:** v1.0 + `state.js` v2.0 + `generator.js` v2.0
- **Fase atual:** 05 - Tutorial Invisível, Geração Procedural e Modo Ultra (v2.0)
- **Etapa atual:** 05.02 - Progressão em Faixas e Persistência Expandida
- **Última tarefa concluída:** TASK-010
- **Tarefa atual:** TASK-011

## Tarefas Concluídas

- [x] TASK-001 — Inicialização do projeto e configuração PWA
- [x] TASK-002 — Shell HTML e CSS Mobile Nativo (Glassmorphism)
- [x] TASK-003 — Implementação do estado e regras de validação (`state.js`)
- [x] TASK-004 — Catálogo de fases e persistência (`levels.js`)
- [x] TASK-005 — Motor de animação WAAPI (`animator.js`)
- [x] TASK-006 — Sintetizador Web Audio e Háptico (`audio.js`)
- [x] TASK-007 — Efeito de partículas de conclusão (`particles.js`)
- [x] TASK-008 — Orquestração principal (`main.js`) e Modal de Vitória
- [x] TASK-009 — Expansão da paleta (`12+` cores) e *Mystery Mode* em `state.js`
- [x] TASK-010 — Gerador procedural determinístico (`src/game/generator.js`)

## Tarefas Pendentes (Evolução v2.0)

- [ ] TASK-011 — Campanha 1–10 (tutorial invisível), transição 11–12 e ciclo infinito em `levels.js`
- [ ] TASK-012 — Paleta visual `12+` cores, esferas ocultas, densidade Ultra e badges no HUD
- [ ] TASK-013 — Orquestração v2.0 em `main.js` e validação final

## Arquivos Criados / Atualizados

- `DOCUMENTATION_STANDARD.md`
- `PRODUCT_SPEC.md`
- `REQUIREMENTS.md`
- `ARCHITECTURE.md`
- `IMPLEMENTATION_PLAN.md`
- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`
- `AGENTS.md`
- `.gitignore`
- `package.json`
- `jsconfig.json`
- `vite.config.js`
- `public/icons/icon.svg`
- `index.html`
- `src/style.css`
- `src/main.js`
- `src/game/state.js` *(atualizado na TASK-009: 14 cores + Mystery Mode)*
- `src/game/generator.js` *(criado na TASK-010: gerador procedural reverso semeado)*
- `src/game/levels.js`
- `src/juice/animator.js`
- `src/juice/audio.js`
- `src/juice/particles.js`

## Validação

- `node` tests (`TASK-010` — 300 seeds): aprovado (`ALL_GENERATOR_TESTS_PASSED`):
  - **Standard (100/100):** média `0.26 ms`, máx `2.07 ms` (`RNF-006`: < 100 ms);
  - **Ultra (200/200 — 14..16 tubos, 12..14 cores, `1e=108`, `2e=92`, mystery=true):** média `0.77 ms`, máx `9.05 ms`;
  - Determinismo exato, 4 esferas/cor, zero tubos pré-completados, topo sempre visível (`BR-013`), replay direto validado via `canMove`/`isLevelWon` e zero globals DOM/`window`/`localStorage`.
- `npx tsc -p jsconfig.json --noEmit`: aprovado sem erros.
- `npm run build`: aprovado (`dist/` gerado com `manifest.webmanifest`, `sw.js`, 7 entradas em precache / 39.98 KiB; total HTML+CSS+JS = **12.41 kB gzip**).

## HANDOFF — Ponto de Retomada

**Próxima ação concreta:**
Executar a **TASK-011**: atualizar `src/game/levels.js` para implementar:
1. **Níveis 1 a 4** com exatamente **2 partidas cada** (`8` partidas fixas — tutorial não explícito);
2. **Níveis 5 a 10** com exatamente **3 partidas cada** (`18` partidas fixas — fixação/evolução);
3. **Níveis 11 e 12** como transição ao fluxo avançado e ativação do **ciclo procedural infinito** usando `src/game/generator.js` (`20%` chance de **Nível Ultra**; nos `80%` padrão, `40%` bolas ocultas e `40%` apenas `1` tubo livre);
4. Persistência expandida no `localStorage` (`level`, `stageIndex`, `seed`, `mode`, `mystery`, `singleEmpty`, `soundEnabled`, `hapticsEnabled`) com migração/fallback seguro para o formato v1.0.

**Antes de continuar:**

1. Ler `AGENTS.md`, `PRODUCT_SPEC.md` (`BR-011` a `BR-016`) e `IMPLEMENTATION_PLAN.md` (`TASK-011`).
2. Confirmar com o usuário (ou manter padrão documentado de probabilidades independentes, sinalizando claramente) a combinação dos modificadores de 40% no modo padrão infinito.
3. Validar todas as 26+ partidas fixas via solver Node, testar distribuição estatística do sorteio infinito (ex.: 10.000 amostras), testar migração de JSON v1.0 no `localStorage`, e rodar `npx tsc -p jsconfig.json --noEmit` + `npm run build`.

## Decisões / Confirmações Pendentes

- No ciclo infinito (80% não-Ultra), os modificadores **bolas ocultas (40%)** e **1 tubo livre (40%)** estão documentados como **probabilidades independentes** (`16%` combinados, `24%` só ocultas, `24%` só 1 tubo livre, `36%` sem modificador). Confirmar caso se prefira exclusão mútua antes da `TASK-011`.

## Bloqueios

Nenhum.
