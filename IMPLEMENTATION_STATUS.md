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
- **Última tarefa concluída:** Auditoria e refatoração de responsividade 100% proporcional em todo o código (`src/style.css`, `src/main.js`, `src/juice/animator.js`, `src/juice/particles.js`)
- **Tarefa atual:** Nenhuma (todas as melhorias concluídas)

## Tarefas Concluídas

- [x] TASK-001 a TASK-013 — Infraestrutura, Motor Lógico, Juice, Partículas, Geração Procedural e Orquestração v2.0
- [x] TASK-v2.1 — Refinamento da Paleta de Alto Contraste, Nível 12 (Pro com 35 games), Nível 13 (Expert Infinito Padrão com 70% 1-Empty / 30% Mystery) e Nível Ultra Procedural (20%).
- [x] TASK-Metadata-OG — Configuração de metadados Open Graph, Twitter Cards e link canônico.
- [x] TASK-Visual-Juice — Paleta Neon / Elétrica de Altíssimo Contraste e desaceleração graciosa da trajetória parabólica das esferas.
- [x] TASK-014 — Seletor de nível inicial na abertura do app e via botão de nível no HUD (`BR-017`, `RF-015`).
- [x] Fix Pro Mystery Ball — Geração real de `hiddenMasks` via `buildMysteryMasks` nas sub-fases com *Mystery Ball* do Nível 12 (`BR-013`, `RF-012`).
- [x] Fix Responsividade Total (100% proporcional) — Eliminados valores fixos em `px` de layout/sizing em `style.css` (substituídos por `clamp`, `rem`, `em`, `%`, `dvh`, `vw` e `calc(var(--ball-size) * ...)`), `fitBoardToStage()` simplificado para razões puras de `ball`, e deslocamentos/partículas em `animator.js` e `particles.js` escalados proporcionalmente ao tubo/esfera/viewport.

## Arquivos Criados / Atualizados

- `src/style.css` *(refatorado: zero `px` fixos de layout; removidos breakpoints frágeis em `px`; tudo deriva de `clamp`/`rem`/`dvh`/`vw` e `--ball-size`)*
- `src/main.js` *(refatorado: `fitBoardToStage()` 100% em frações puras de `ball`, tie-breaker horizontal-first)*
- `src/juice/animator.js` *(refatorado: overshoot, squash, rebound, clearance, arco e shake proporcionais à altura da esfera / largura do tubo)*
- `src/juice/particles.js` *(refatorado: tamanho, raio de explosão e gravidade proporcionais ao tubo/viewport)*
- `DEVELOPMENT_LOG.md`
- `IMPLEMENTATION_STATUS.md`

## Validação

- Auditoria `grep` em `src/style.css`: **zero** medidas fixas de layout em `px` (restam apenas `border-radius: 999px` para pílulas, bordas finas `1px–2px` e `blur`/`box-shadow`).
- Matriz proporcional em Node (`3..16` tubos × 6 viewports `320×460` a `520×900`): aprovado (`ALL_PROPORTIONAL_TESTS_PASSED`).
- Smoke tests em Node (`animator.js` e `particles.js`): aprovado (`JUICE_PROPORTIONAL_TESTS_OK`).
- `npx tsc -p jsconfig.json --noEmit`: aprovado sem erros (0 erros).
- `npm run build`: aprovado (`dist/` com `manifest.webmanifest`, `sw.js`, 9 entradas / 77.24 KiB; total HTML+CSS+JS = **19.26 kB gzip**, abaixo de `100 KB gzip` da `RNF-005`).

## HANDOFF — Ponto de Retomada

**Próxima ação concreta:**
Projeto **v2.2 concluído e validado**. Pronto para teste manual no navegador / dispositivo Android (`npm run preview`) verificando a abertura do seletor inicial, retomada via "Continuar", troca de nível pelo HUD e início direto em **Pro**, **Expert ∞** e **Ultra**.

## Decisões / Confirmações Pendentes

Nenhuma.

## Bloqueios

Nenhum.
