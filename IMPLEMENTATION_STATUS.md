# IMPLEMENTATION_STATUS.md

## Estado Geral

**Versão v2.2 (Seletor de Nível Inicial + Retomada + v2.1 completa) concluída e validada**. O jogo agora exibe um seletor de nível inicial ao abrir (e acessível via HUD durante a partida), permitindo começar em qualquer nível (1–11, **Pro**, **Expert ∞** ou **Ultra**) ou retomar rapidamente o progresso salvo:
- **Níveis 1–4:** 2 games cada (tutorial não explícito).
- **Níveis 5–10:** 3 games cada (fixação e evolução).
- **Nível 11:** Antepenúltimo (transição equilibrada).
- **Nível 12 (Pro):** **35 games** estruturados (21 games com 1 único tubo livre e 40% de chance de Mystery Ball).
- **Nível 13+ (Expert):** **Ciclo procedural infinito padrão**, com **70% de chance de 1 tubo livre** e **30% de chance de Mystery Ball**.
- **Nível Ultra:** Evento procedural raro com **20% de chance** de surgimento (`14+` tubos, `12+` cores, Mystery Ball obrigatório) e também acessível diretamente pelo seletor inicial.
- **Paleta de Cores:** 14 tokens com gradientes 3D refinados de alto contraste.

## Progresso

- **Versão vigente no código:** **v2.2 Completa**
- **Última tarefa concluída:** Correção definitiva de `--tube-width`/`--tube-height` em `.tube` e preenchimento horizontal-first em `fitBoardToStage()` (`src/style.css`, `src/main.js`)
- **Tarefa atual:** Nenhuma (todas as melhorias concluídas)

## Tarefas Concluídas

- [x] TASK-001 a TASK-013 — Infraestrutura, Motor Lógico, Juice, Partículas, Geração Procedural e Orquestração v2.0
- [x] TASK-v2.1 — Refinamento da Paleta de Alto Contraste, Nível 12 (Pro com 35 games), Nível 13 (Expert Infinito Padrão com 70% 1-Empty / 30% Mystery) e Nível Ultra Procedural (20%).
- [x] TASK-Metadata-OG — Configuração de metadados Open Graph, Twitter Cards e link canônico.
- [x] TASK-Visual-Juice — Paleta Neon / Elétrica de Altíssimo Contraste e desaceleração graciosa da trajetória parabólica das esferas.
- [x] TASK-014 — Seletor de nível inicial na abertura do app e via botão de nível no HUD (`BR-017`, `RF-015`).
- [x] Fix Pro Mystery Ball — Geração real de `hiddenMasks` via `buildMysteryMasks` nas sub-fases com *Mystery Ball* do Nível 12 (`BR-013`, `RF-012`).
- [x] Fix Responsividade iPhone SE 1ª Gen & Preenchimento Horizontal — Remoção de `--tube-width`/`--tube-height` pré-calculados em `:root` (agora `--_tube-w`/`--_tube-h` calculados diretamente em `.tube`), correção de `max-width` em `[data-density='compact']`, ordem `@media` (`360px` → `320px`), `z-index` do HUD e tie-breaker horizontal-first (`rows < best.rows`) em `fitBoardToStage()`.

## Arquivos Criados / Atualizados

- `src/style.css` *(atualizado: `--_tube-w`/`--_tube-h` calculados em `.tube`, `flex: 0 0 auto`, reflexo proporcional em `::after`, `max-width: var(--board-max-width)` em `compact`)*
- `src/main.js` *(atualizado: `fitBoardToStage()` com tie-breaker horizontal-first `rows < best.rows`, menos sobra `waste` e piso de segurança `12px`)*
- `DEVELOPMENT_LOG.md`
- `IMPLEMENTATION_STATUS.md`

## Validação

- `node` responsive matrix (`3..16` tubos em `320×568`, `320×460`, `360×640`, `390×844`, `520×720` e `520×900`): aprovado (`ALL_HORIZONTAL_AND_FIT_TESTS_PASSED`) — `3` tubos sempre `1×3` horizontal; `14` tubos sempre `3×5` (`5+5+4`); `16` tubos sempre `3×6`; **0 px overflow**.
- `npx tsc -p jsconfig.json --noEmit`: aprovado sem erros (0 erros).
- `npm run build`: aprovado (`dist/` gerado com `manifest.webmanifest`, `sw.js`, 9 entradas em precache / 78.02 KiB; total HTML+CSS+JS = **19.41 kB gzip**, abaixo de `100 KB gzip` da `RNF-005`).

## HANDOFF — Ponto de Retomada

**Próxima ação concreta:**
Projeto **v2.2 concluído e validado**. Pronto para teste manual no navegador / dispositivo Android (`npm run preview`) verificando a abertura do seletor inicial, retomada via "Continuar", troca de nível pelo HUD e início direto em **Pro**, **Expert ∞** e **Ultra**.

## Decisões / Confirmações Pendentes

Nenhuma.

## Bloqueios

Nenhum.
