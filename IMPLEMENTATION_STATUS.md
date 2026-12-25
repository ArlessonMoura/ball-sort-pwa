# IMPLEMENTATION_STATUS.md

## Estado Geral

Em evolução para a **v2.0** (MVP v1.0 concluído e funcional; `TASK-009` concluída e validada). Próxima tarefa: **TASK-010** (`src/game/generator.js`).

## Progresso

- **Versão vigente no código:** v1.0 + `state.js` v2.0 (`14` cores e *Mystery Mode*)
- **Fase atual:** 05 - Tutorial Invisível, Geração Procedural e Modo Ultra (v2.0)
- **Etapa atual:** 05.01 - Estado Estendido e Motor Procedural
- **Última tarefa concluída:** TASK-009
- **Tarefa atual:** TASK-010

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

## Tarefas Pendentes (Evolução v2.0)

- [ ] TASK-010 — Gerador procedural determinístico (`src/game/generator.js`)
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
- `src/game/levels.js`
- `src/juice/animator.js`
- `src/juice/audio.js`
- `src/juice/particles.js`

## Validação

- `node` tests (`TASK-009`): aprovado (`ALL_STATE_V2_TESTS_PASSED` — 14 cores distintas, retrocompatibilidade 2 args, normalização da esfera do topo visível, revelação automática, restauração exata no Undo e Reset, bloqueio de conclusão com esferas ocultas e zero globals DOM/`window`/`localStorage`).
- `npx tsc -p jsconfig.json --noEmit`: aprovado sem erros.
- `npm run build`: aprovado (`dist/` gerado com `manifest.webmanifest`, `sw.js`, `workbox-9c191d2f.js`, 7 entradas em precache / 39.98 KiB).
  - `dist/index.html`: 5.42 kB (1.52 kB gzip)
  - `dist/assets/index-BpvvZs3t.css`: 12.32 kB (3.43 kB gzip)
  - `dist/assets/index-sdOJ0eNO.js`: 22.64 kB (7.46 kB gzip)
  - **Total HTML + CSS + JS:** **12.41 kB gzip** (`RNF-005`: < 100 KB gzip).

## HANDOFF — Ponto de Retomada

**Próxima ação concreta:**
Executar a **TASK-010**: criar `src/game/generator.js` (100% puro, `// @ts-check`, zero acesso a DOM/`window`/`localStorage`) implementando geração procedural determinística semeada (`mulberry32`) via embaralhamento reverso controlado (`ADR-004`), garantindo solucionabilidade por construção e tempo `< 100 ms` (`RNF-006`).

**Antes de continuar:**

1. Ler `AGENTS.md`, `PRODUCT_SPEC.md` (`BR-012` a `BR-016`), `ARCHITECTURE.md` (`ADR-004`) e `IMPLEMENTATION_PLAN.md` (`TASK-010`).
2. Reaproveitar `BALL_COLORS`, `TUBE_CAPACITY`, `isTubeComplete` e `isLevelWon` de `src/game/state.js`.
3. Suportar geração de:
   - Partidas padrão procedurais (cores configuráveis, `1` ou `2` tubos vazios, `mystery` opcional);
   - Partidas **Ultra** (`14+` tubos / `12+` cores dentre as `14` disponíveis em `BALL_COLORS`, `mystery` obrigatório, `1` ou `2` tubos vazios).
4. Validar com testes Node em centenas de seeds (determinismo, 4 esferas por cor, zero tubos pré-completados, tempo `< 100 ms`, top sempre visível no `hiddenMasks`), `npx tsc -p jsconfig.json --noEmit` e `npm run build`.

## Decisões / Confirmações Pendentes

- No ciclo infinito (80% não-Ultra), os modificadores **bolas ocultas (40%)** e **1 tubo livre (40%)** estão documentados como **probabilidades independentes** (`16%` combinados, `24%` só ocultas, `24%` só 1 tubo livre, `36%` sem modificador). Confirmar caso se prefira exclusão mútua antes da `TASK-011`.

## Bloqueios

Nenhum.
