# IMPLEMENTATION_STATUS.md

## Estado Geral

**MVP v1.0 concluído e validado** (`TASK-001` a `TASK-008`).  
**Evolução v2.0 especificada e planejada** (tutorial invisível em sub-fases, geração procedural infinita, *Mystery Mode*, restrição de 1 tubo livre e **Nível Ultra** com 14+ tubos / 12+ cores) — pronta para iniciar a **TASK-009**.

## Progresso

- **Versão vigente no código:** v1.0 (12 fases fixas)
- **Fase atual:** 05 - Tutorial Invisível, Geração Procedural e Modo Ultra (v2.0)
- **Etapa atual:** 05.01 - Estado Estendido e Motor Procedural
- **Última tarefa concluída:** TASK-008
- **Tarefa atual:** TASK-009

## Tarefas Concluídas (MVP v1.0)

- [x] TASK-001 — Inicialização do projeto e configuração PWA
- [x] TASK-002 — Shell HTML e CSS Mobile Nativo (Glassmorphism)
- [x] TASK-003 — Implementação do estado e regras de validação (`state.js`)
- [x] TASK-004 — Catálogo de fases e persistência (`levels.js`)
- [x] TASK-005 — Motor de animação WAAPI (`animator.js`)
- [x] TASK-006 — Sintetizador Web Audio e Háptico (`audio.js`)
- [x] TASK-007 — Efeito de partículas de conclusão (`particles.js`)
- [x] TASK-008 — Orquestração principal (`main.js`) e Modal de Vitória

## Tarefas Pendentes (Evolução v2.0)

- [ ] TASK-009 — Expansão da paleta (`12+` cores) e *Mystery Mode* em `state.js`
- [ ] TASK-010 — Gerador procedural determinístico (`src/game/generator.js`)
- [ ] TASK-011 — Campanha 1–10 (tutorial invisível), transição 11–12 e ciclo infinito em `levels.js`
- [ ] TASK-012 — Paleta visual `12+` cores, esferas ocultas, densidade Ultra e badges no HUD
- [ ] TASK-013 — Orquestração v2.0 em `main.js` e validação final

## Arquivos Criados (código vigente v1.0)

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
- `src/game/state.js`
- `src/game/levels.js`
- `src/juice/animator.js`
- `src/juice/audio.js`
- `src/juice/particles.js`

## Validação (última execução sobre o código v1.0)

- `npx tsc -p jsconfig.json --noEmit`: aprovado sem erros.
- `npm run build`: aprovado (`dist/` gerado com `manifest.webmanifest`, `sw.js`, `workbox-9c191d2f.js`, 7 entradas em precache / 39.11 KiB).
  - `dist/index.html`: 5.42 kB (1.52 kB gzip)
  - `dist/assets/index-BpvvZs3t.css`: 12.32 kB (3.43 kB gzip)
  - `dist/assets/index-BaaChvgW.js`: 21.75 kB (7.19 kB gzip)
  - **Total HTML + CSS + JS:** 39.49 kB raw / **12.14 kB gzip** (`RNF-005`: < 100 KB gzip).
- Observação: a documentação (`PRODUCT_SPEC.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`) foi atualizada para a v2.0; o código em `src/` ainda reflete a v1.0 até a execução de `TASK-009` a `TASK-013`.

## HANDOFF — Ponto de Retomada

**Próxima ação concreta:**
Executar a **TASK-009**: atualizar `src/game/state.js` (mantendo 100% pureza sem DOM/`window`/`localStorage`) para:
1. Expandir `BALL_COLORS` para suportar `12–14` cores distintas (preservando as 6 atuais);
2. Adicionar suporte opcional e imutável a *Mystery Mode* (`initialHiddenMasks`, `hiddenMasks`, `revealedInSource` em `Move` conforme `ADR-005`), com revelação automática ao expor uma esfera oculta no topo, restauração fiel no `undoMove` / `resetLevel` e verificação em `isTubeComplete` / `isLevelWon`.

**Antes de continuar:**

1. Ler `AGENTS.md`, `PRODUCT_SPEC.md` (`BR-001` a `BR-016`), `ARCHITECTURE.md` (`ADR-004`, `ADR-005`, `ADR-006`) e `IMPLEMENTATION_PLAN.md` (`TASK-009`).
2. Preservar retrocompatibilidade com chamadas existentes de `createInitialState(initialTubes, levelIndex)` (tornando `initialHiddenMasks` opcional).
3. Validar com testes Node, `npx tsc -p jsconfig.json --noEmit` e `npm run build` antes de marcar a `TASK-009` como concluída.

## Decisões / Confirmações Pendentes

- No ciclo infinito (80% não-Ultra), os modificadores **bolas ocultas (40%)** e **1 tubo livre (40%)** estão documentados como **probabilidades independentes** (`16%` combinados, `24%` só ocultas, `24%` só 1 tubo livre, `36%` sem modificador). Confirmar caso se prefira exclusão mútua antes da `TASK-011`.

## Bloqueios

Nenhum.
