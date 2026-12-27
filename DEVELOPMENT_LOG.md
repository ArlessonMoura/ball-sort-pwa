# DEVELOPMENT_LOG.md

## 2026-12-27 — Novas Artes 3D e Suíte Completa de Ícones PNG Multiplataforma (Android, iOS, PC e OG)

### Contexto

Substituição das artes SVG antigas por visuais 3D minimalistas em estética glassmorphism e preenchimento dos gaps de compatibilidade PNG para instalação no Android/PC, `apple-touch-icon` no iOS Safari e prévia social em redes que ignoram SVG (`og:image`).

### Alterações

- Geradas novas artes 3D (ícone `1:1` e banner editorial `1200×630`) e exportados em `public/icons/`: `icon-192.png` (`192×192`), `icon-512.png` (`512×512`), `icon-maskable-512.png` (`512×512` com safe-zone ampla), `apple-touch-icon.png` (`180×180` opaco) e `og-image.png` (`1200×630`); removido o antigo `og-image.svg`.
- Redesenhado `public/icons/icon.svg` como favicon vetorial minimalista alinhado à nova identidade visual.
- Atualizado `vite.config.js`: ícones PNG `any`/`maskable` + `icon.svg` no `manifest.webmanifest`, `includeAssets` completo e `globIgnores: ['**/og-image.png']` para não inflar o cache offline.
- Atualizado `index.html`: `<link rel="icon" type="image/png" sizes="192x192">`, `<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png">` e `og:image`/`twitter:image` apontando para `og-image.png` (`image/png`).

### Resultado

Validado com `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (`manifest.webmanifest` e `sw.js` atualizados sem precache de `og-image.png`).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-27 — Aplicação da Nova Paleta de 14 Cores de Alto Contraste

### Contexto

Substituição dos tokens visuais das 14 cores pela nova seleção aprovada pelo usuário para maximizar diferenciação visual no modo **Ultra** (`RNF-007`), mantendo os identificadores existentes de `BallColor` (sem quebrar saves ou fases).

### Alterações

- `src/style.css`: atualizados os tokens `--ball-*-light/mid/dark/bounce` (`cyan: #00ffff`, `magenta: #ff00ff`, `amber: #ff6600`, `emerald: #00ff00`, `violet: #7f00ff`, `coral: #ff007f`, `lime: #808000`, `cobalt: #0000ff`, `crimson: #ff0000`, `teal: #0080ff`, `rose: #fabed4`, `lemon: #ffd700`, `silver: #ffffff`, `bronze: #aaffc3`).
- `src/juice/particles.js`: sincronizado `BALL_PARTICLE_COLORS` com os 14 novos códigos hex.

### Resultado

Validado com `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` sem erros.

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-27 — Correção Definitiva de Quebra Subpixel em Breakpoints (`378×616`)

### Contexto

Em `304×616` o tabuleiro Ultra (`14` tubos) renderizava em `5+5+4` perfeitamente, mas em `378×616` (maior!) quebrava para `4+4+4+2` estourando o HUD e a base.

### Causa Raiz

O uso de `flex-wrap: wrap` + `max-width` dependia de margem subpixel mínima (`~2.48px` entre 5 tubos). Em certos valores de `ball`/DPR, o arredondamento de bordas e caixas no navegador ultrapassava `max-width` por fração de pixel e empurrava o 5º tubo para uma 4ª linha (`4+4+4+2`, `+33%` de altura).

### Alterações

- `src/style.css`: `.board` passou para `flex-direction: column` com fileiras explícitas `.board-row { flex-direction: row; flex-wrap: nowrap; justify-content: center; gap: var(--board-col-gap); }`.
- `src/main.js`: criada `layoutTubeRows(cols)` para agrupar exatamente `cols` tubos por `.board-row` (impossibilitando quebra indesejada); `fitBoardToStage()` passou a descontar o pior caso de borda (`2px`) antes de calcular `ball` e sincronizar `--tube-border-w`.

### Resultado

Varredura exaustiva em Node validou **`51.352` combinações `(w, h, n)`** (`w=280..540`, `h=380..920`, `n=3..16`) com **zero overflow** (`304×616` e `378×616` idênticos em `3×5` / `ball=31.1px`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (**19.38 kB gzip**).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-27 — Auditoria e Refatoração de Responsividade 100% Proporcional

### Contexto

Revisão completa de todo o código para eliminar medidas fixas de layout em `px` e garantir adaptação proporcional em qualquer viewport (`320×460` até desktop).

### Alterações

- `src/style.css`: substituídas todas as medidas fixas de layout/sizing (`.app-shell`, `.hud`, `.hud-btn`, `.hud-icon`, `.board`, `.tube`, `.tube::before`, `.tube::after`, `.start-card`, `.level-chip`, `.modal-card`, `.modal-badge`, `.modal-btn`) por `clamp()`, `rem`, `em`, `%`, `dvh`, `vw`, `min()` e frações `calc(var(--ball-size) * ...)`; removidos breakpoints frágeis em `px`.
- `src/main.js`: `fitBoardToStage()` simplificado para frações puras de `ball` (`padXRatio`, `padTopRatio`, `padBottomRatio`, `ballGapRatio`, `borderRatio`, `lipOffsetRatio`, `liftRatio`, `colGapRatio`), mantendo tie-breaker horizontal-first e escrevendo apenas variáveis base (`--ball-size`, `--ball-lift`, `--board-col-gap`, `--board-max-width`).
- `src/juice/animator.js`: overshoot, micro-dip, squash, rebound, clearance, arco e amplitude de tremor (`animateInvalidShake`) agora escalam proporcionalmente à altura da esfera / largura do tubo.
- `src/juice/particles.js`: tamanho das partículas, distâncias e gravidade agora escalam proporcionalmente à largura do tubo (`burstAtTube`) ou dimensões da viewport (`burstAtPoint` / `burstVictory`).

### Resultado

Auditoria `grep` confirmou zero medidas fixas de layout em `px` em `src/style.css` (apenas `border-radius: 999px` para formato pílula, bordas finas e blur/sombras). Matriz de 6 viewports (`ALL_PROPORTIONAL_TESTS_PASSED`), smoke tests em `animator.js`/`particles.js` (`JUICE_PROPORTIONAL_TESTS_OK`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (**19.26 kB gzip**).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-27 — Correção Definitiva: Tubos 100% Responsivos e Layout Horizontal-First

### Contexto

Screenshots reais revelaram dois problemas após a primeira tentativa de ajuste: (1) no **Ultra (14 tubos)** os tubos permaneciam gigantes e quebravam em `4+4+4+2` estourando o HUD e a base; (2) no **Nível 1 (3 tubos)** os tubos empilhavam em `3×1` vertical.

### Causas Raiz Identificadas

1. **Armadilha de `calc()` em `:root`:** `--tube-width` e `--tube-height` eram pré-calculados em `:root` com `--ball-size: 52px`; quando `#board` sobrescrevia `--ball-size` em JS, os tubos **não** encolhiam e continuavam com dimensões fixas de `:root`.
2. **Tie-breaker vertical em `fitBoardToStage()`:** a regra `cols < best.cols` escolhia a coluna mais estreita em empates (`3×1` em vez de `1×3` quando ambos atingiam `52px`).
3. **Especificidade em `.board[data-density='compact']`:** `max-width: 490px` literal sobrescrevia `var(--board-max-width)`.

### Alterações

- `src/style.css`: removidos `--tube-width`/`--tube-height` de `:root`; cálculo movido diretamente para `.tube` (`--_tube-w` e `--_tube-h`), adicionado `flex: 0 0 auto`, reflexo proporcional em `::after` e `max-width: var(--board-max-width, 490px)` em `compact`.
- `src/main.js`: `fitBoardToStage()` atualizado para priorizar maior esfera, depois **menos fileiras** (`rows < best.rows` — horizontal-first) e menor sobra (`waste`), com margem extra de `4px` no `maxWidth` e piso `12px`.

### Resultado

Validado em matriz de 6 viewports (`320×568`, `320×460`, `360×640`, `390×844`, `520×720`, `520×900`) para `3..16` tubos (`ALL_HORIZONTAL_AND_FIT_TESTS_PASSED`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (**19.41 kB gzip**).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-27 — Correção de Responsividade e Overflow no iPhone SE 1ª Geração (`320×568`)

### Contexto

Nos níveis mais altos (`compact`/`ultra`), os tubos ultrapassavam os limites de `vh`/`vw` e se sobrepunham ao HUD em telas compactas (especialmente iPhone SE 1ª geração `320×568` e Safari com barras `320×460`).

### Causas Raiz Identificadas

1. Em `src/style.css`, `@media (max-width: 360px)` vinha **depois** de `@media (max-width: 320px)`, sobrescrevendo `--ball-size` (`26px → 34px`) e `--board-col-gap` (`6px → 10px`) em telas de `320px`.
2. `.hud` não possuía `position: relative; z-index`, permitindo que tubos (com `backdrop-filter`/`will-change`) pintassem por cima da barra superior quando o tabuleiro excedia a altura útil.
3. `.tube::before` tinha `left/right: -5px` fixo, somando `10px` extras por tubo e colidindo em fileiras densas.
4. O dimensionamento estático via `clamp()` não considerava simultaneamente a área útil real (`width × height`) da `.board-stage` + folga de elevação (`--ball-lift`).

### Alterações

- `src/style.css`: adicionado `position: relative; z-index: 20` no `.hud` (`z-index: 1` em `.board-stage`), reordenada a cascata `@media` (`max-width: 360px` antes de `max-width: 320px`), compactados padding/HUD em telas baixas (`<= 660px`) e estreitas (`<= 320px`), e parametrizados `--tube-lip-offset`, `--tube-lip-height` e `--board-max-width`.
- `src/main.js`: implementado `fitBoardToStage()` (acionado em `renderBoard()`, `ResizeObserver` em `.board-stage`, `resize` e `orientationchange`) calculando `rows × cols` e o maior `--ball-size` (com `ballLift` e `rowGap` inclusos) que cabe matematicamente dentro de `stageW × stageH`, aplicando as variáveis diretamente em `#board` e sincronizando `--ball-lift` em `.board-stage`.

### Resultado

Validado matematicamente em Node para `3..16` tubos (`ALL_RESPONSIVE_MATH_OK`: zero overflow em `320×568`, `320×460`, `360×640` e `390×844`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (**19.36 kB gzip**, 9 entradas / 77.95 KiB em precache).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-27 — Correção: *Mystery Ball* não aplicada no Nível 12 (Pro)

### Contexto

Identificado que, nas sub-fases do Nível 12 (**Pro**), `resolveStageDescriptor` calculava corretamente a flag `mystery` (exibindo o badge `? Mistério` no HUD), porém retornava sempre `hiddenMasks: visibleMasksFor(tubes)` (todas visíveis).

### Alterações

- `src/game/levels.js`: importado `buildMysteryMasks` de `src/game/generator.js` e aplicado em `resolveStageDescriptor` quando `isProLevel && mystery`, usando o mesmo `rng` semeado da sub-fase (`mode: 'standard'`).

### Resultado

Validado em todas as 35 sub-fases do Nível 12 (**Pro**): `16/35` partidas com `mystery=true` agora possuem esferas ocultas reais abaixo do topo (determinístico, topo sempre visível — `BR-013`), `21/35` com 1 tubo livre, `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (**18.48 kB gzip**).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-26 — Conclusão da TASK-014 (Seletor de Nível Inicial e Acesso pelo HUD)

### Contexto

Atendimento ao requisito de permitir que jogadores escolham em qual nível desejam começar ao abrir o jogo (sem obrigar jogadores experientes a passar pelo tutorial inicial), mantendo retomada rápida para quem já tem progresso salvo (`BR-017`, `RF-015`).

### Alterações

- `src/game/levels.js`: adicionadas as funções puras `hasSavedProgress()` e `createProgressForLevel(current, selection)` suportando níveis `1–11`, `Pro (12)`, `Expert ∞ (13+)` (`standard`) e atalho direto `Ultra` (`14+` tubos + *Mystery Mode*), preservando preferências de áudio/háptico.
- `index.html`: transformado o indicador de nível do HUD em botão acessível (`#btn-level-picker`) e adicionado o modal `#start-modal` organizado em 3 faixas (`Iniciante · Tutorial`, `Intermediário · Evolução`, `Avançado · Desafio`) com botão `#btn-continue`.
- `src/style.css`: estilização glassmorphism GPU-only (`transform`, `opacity`) para `.start-card`, `.level-grid`, `.level-chip` (destaques para `Pro`, `Expert ∞` e `Ultra`), `.hud-level-btn` e adaptação para telas de `320px` (`RNF-008`).
- `src/main.js`: abertura do seletor no `init()` (com `Continuar` exibido quando há progresso salvo), troca de nível pelo HUD durante o jogo e persistência imediata da escolha.

### Resultado

`TASK-014` concluída e validada com testes Node (`ALL_LEVEL_PICKER_TESTS_PASSED`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (**18.46 kB gzip** total de HTML+CSS+JS, 9 entradas / 75.12 KiB em precache).

### Documentos afetados

- `PRODUCT_SPEC.md`
- `REQUIREMENTS.md`
- `IMPLEMENTATION_PLAN.md`
- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`
## 2026-12-26 — Refinamento Visual de Cores Neon/Elétricas e Suavização das Animações

### Contexto

Atendimento às melhorias de percepção visual e juice sensorial:
1. Eliminação de ambiguidades entre grupos de cores próximas (laranjas, vermelhos, marrons e verdes) com a introdução de uma paleta de cores **neon/elétricas de alto contraste**.
2. Suavização da velocidade do percurso das esferas entre tubos, tornando a trajetória parabólica e os efeitos de *squash & stretch* mais perceptíveis, charmosos e prazerosos.

### Alterações

- **Paleta de Cores Neon / Elétricas (`src/style.css`):**
  - Atualizados os gradientes das 14 cores (`cyan`, `magenta`, `amber`, `emerald`, `violet`, `coral`, `lime`, `cobalt`, `crimson`, `teal`, `rose`, `lemon`, `silver`, `bronze`) para tons elétricos/neon puros, garantindo diferenciação instantânea sem sobreposição de tons.
- **Duração e Suavidade das Animações (`src/juice/animator.js`):**
  - Ajustados os tempos de transição em `DEFAULT_DURATIONS`: `select` de 165ms para 200ms, `deselect` de 175ms para 210ms, `transferMin` de 310ms para 440ms e `transferMax` de 460ms para 620ms.
  - Ajustado o cálculo dinâmico de duração em `animateTransfer` para `Math.max(440, 360 + distance * 0.65)ms`, conferindo elegância ao arco de voo.

### Resultado

- Validação estática: `npx tsc -p jsconfig.json --noEmit` aprovado (0 erros).
- Build de produção: `npm run build` aprovado sem erros (bundle otimizado em ~16.8 kB gzip total).

### Documentos afetados

- `src/style.css`
- `src/juice/animator.js`
- `DEVELOPMENT_LOG.md`
- `IMPLEMENTATION_STATUS.md`


## 2026-12-26 — Correção de Responsividade (iPhone SE de 1ª Gen)

### Contexto

Melhoria da responsividade para telas muito pequenas, visando o suporte mínimo ao iPhone SE de primeira geração.

### Alterações

- Adicionado `media query` específico para `max-width: 320px` no `src/style.css`.
- Ajuste das variáveis CSS `--ball-size`, `--board-col-gap` e `--board-row-gap` para assegurar que tabuleiros mais densos não sofram cortes de conteúdo ou desproporcionalidade entre tubos e esferas em telas estreitas.

### Resultado

- Validação estática: `npx tsc -p jsconfig.json --noEmit` aprovado.
- Build de produção: `npm run build` aprovado sem erros.

### Documentos afetados

- `src/style.css`
- `PRODUCT_SPEC.md`
- `REQUIREMENTS.md`
- `DEVELOPMENT_LOG.md`
- `IMPLEMENTATION_STATUS.md`


## 2026-12-25 — Conclusão da TASK-Metadata-OG (Configuração Open Graph e Twitter Cards)

### Contexto

Finalização da configuração de metadados para redes sociais (Open Graph e Twitter Cards) e link canônico na `index.html`, utilizando a URL oficial do deploy (`https://ball-sort-pwa.netlify.app/`) e garantindo o precache do asset `icons/og-image.svg` no `vite.config.js`.

### Alterações

- Adicionado/Validado as Meta tags:
  - Canonical Link
  - `og:*` (site_name, title, description, url, image, etc.)
  - `twitter:*` (card, title, description, image)
- Atualizado `vite.config.js`:
  - `includeAssets` inclui `'icons/og-image.svg'`.

### Resultado

- Metadados configurados e validados no `index.html`.
- `npm run build` inclui `icons/og-image.svg` no precache do Service Worker.
- Validação estática: `npx tsc -p jsconfig.json --noEmit` aprovado.
- Build de produção: `npm run build` aprovado sem erros.

### Documentos afetados

- `index.html`
- `vite.config.js`
- `DEVELOPMENT_LOG.md`
- `IMPLEMENTATION_STATUS.md`
- `IMPLEMENTATION_PLAN.md`



## 2026-12-25 — Refinamento de Game Design v2.1 (Níveis Pro, Expert, Ultra Procedural e Alto Contraste de Cores)

### Contexto

Atendimento às melhorias de game design na curva dos níveis avançados: reorganização do penúltimo nível para **Nível 12 (Pro)** com 35 partidas estruturadas (21 com 1 tubo livre e 40% Mystery), estabelecimento do **Nível 13 (Expert)** como patamar procedural infinito padrão (70% 1 tubo livre e 30% Mystery), Nível Ultra procedural (20% de chance) como evento de desafio extremo e refinamento das 14 cores da paleta para contraste e diferenciação máxima.

### Alterações

- **Refinamento de Cores (`src/style.css`):**
  - Reajustados gradientes e luminosidade dos 14 tokens de cores (`cyan`, `magenta`, `amber`, `emerald`, `violet`, `coral`, `lime`, `cobalt`, `crimson`, `teal`, `rose`, `lemon`, `silver`, `bronze`) para eliminar ambiguidades entre cores próximas em telas mobile.
- **Níveis e Progressão (`src/game/levels.js`):**
  - Nível 11 mantido como antepenúltimo (transição equilibrada).
  - Nível 12 definido como **Pro**, contendo exatamente 35 games determinísticos (21 games com 1 único tubo livre e 40% de chance de esferas ocultas).
  - Nível 13+ definido como **Expert** no ciclo procedural infinito padrão, com **70% de chance de 1 tubo livre** e **30% de chance de Mystery Ball**.
  - O **Nível Ultra** mantido proceduralmente com **20% de chance** de surgimento no ciclo avançado.
- **HUD e Interface (`src/main.js`):**
  - Atualizado a renderização do número do nível no HUD para exibir os nomes textuais **Pro**, **Expert** e **Ultra** de forma orgânica.
  - Atualizados os textos do Modal de Vitória para refletir Nível Pro e Expert.

### Resultado

- Validação estática: `npx tsc -p jsconfig.json --noEmit` (0 erros).
- Build de produção: `npm run build` aprovado sem erros (**16.43 kB gzip**).

### Documentos afetados

- `src/style.css`
- `src/game/levels.js`
- `src/main.js`
- `DEVELOPMENT_LOG.md`
- `IMPLEMENTATION_STATUS.md`


## 2026-12-25 — Conclusão da TASK-013 (Orquestração v2.0 em main.js e Validação Final)

### Contexto

Integração final da versão v2.0 em `src/main.js`, conectando a campanha em sub-fases (tutorial invisível Níveis 1–10, transição 11–12), a geração procedural infinita, o mascaramento e revelação de esferas ocultas (*Mystery Mode* — BR-013, RNF-007), densidade adaptativa do tabuleiro (`data-density="standard" | "compact" | "ultra"`) e os badges no HUD.

### Alterações

- Atualizado `src/main.js` para:
  - Importar e utilizar `loadProgress`, `resolveStageDescriptor`, `advanceProgress` e `saveProgress` de `src/game/levels.js`;
  - Renderizar esferas ocultas com a classe `.ball.is-hidden` sem vazar a cor em `dataset.color` ou em `aria-label` (`BR-013`, `RNF-007`);
  - Revelar automaticamente esferas expostas ao mover a esfera do topo e re-ocultar corretamente no Undo e Reset (`BR-008`, `BR-009`, `BR-013`);
  - Aplicar densidade adaptativa no elemento `#board` via atributo `data-density="standard" | "compact" | "ultra"` conforme o número de tubos (`<= 8`: `standard`, `9..12`: `compact`, `>= 13`: `ultra` — `ADR-006`);
  - Atualizar o indicador de sub-fases (`#level-stage` com `1/2`, `2/3` nos Níveis 1–10; oculto em 11+) e os badges no HUD (`#badge-ultra`, `#badge-mystery`, `#badge-single-empty`);
  - Adaptar os textos do Modal de Vitória e do botão de avanço conforme a sub-fase ou Nível Ultra concluído.

### Resultado

- `TASK-013` e desenvolvimento v2.0 finalizados com sucesso.
- Validação estática: `npx tsc -p jsconfig.json --noEmit` aprovado sem erros (0 erros).
- Build de produção: `npm run build` aprovado sem erros (**16.40 kB gzip** total de HTML+CSS+JS, abaixo do limite de 100 KB da `RNF-005`).

### Documentos afetados

- `src/main.js`
- `IMPLEMENTATION_STATUS.md`
- `IMPLEMENTATION_PLAN.md`
- `DEVELOPMENT_LOG.md`


## 2026-12-24 — Conclusão da TASK-012 (Paleta 14 Cores, Mystery Mode, Densidade Ultra e Badges)

### Contexto

Adaptação visual da interface e das partículas para suportar o **Nível Ultra** (`14+` tubos / `12+` cores), **bolas ocultas (*Mystery Mode*)** e indicadores de sub-fase/modificadores (`ADR-006`, `RNF-003`, `RNF-007`).

### Alterações

- Atualizado `index.html` com `#level-stage` (`1/2`, `2/3`) e badges ocultáveis `#badge-ultra`, `#badge-mystery` e `#badge-single-empty` no HUD superior.
- Atualizado `src/style.css` com:
  - Tokens e gradientes 3D de alto contraste para as **8 novas cores** (`lime`, `cobalt`, `crimson`, `teal`, `rose`, `lemon`, `silver`, `bronze`);
  - Estilo `.ball.is-hidden` fosco escuro com `?` centralizado sem vazar a cor real;
  - Modos de densidade `.board[data-density="compact"]` e `.board[data-density="ultra"]` (incluindo ajuste para telas com altura `<= 660px`);
  - Estilos dos pills `.hud-stage-pill` e `.hud-badge--ultra/mystery/single`.
- Atualizado `BALL_PARTICLE_COLORS` em `src/juice/particles.js` com todas as 14 cores do domínio.

### Resultado

`TASK-012` concluída e validada com `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (**14.23 kB gzip** total de HTML+CSS+JS, 7 entradas / 49.50 KiB em precache).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-011 (Campanha 1–12, Ciclo Infinito e Persistência v2)

### Contexto

Implementação da curva de progressão v2.0 (tutorial invisível em sub-fases + ciclo procedural infinito com Nível Ultra) em `src/game/levels.js`, mantendo retrocompatibilidade temporária com `src/main.js` (v1.0) até a `TASK-013`.

### Alterações

- Estruturado `CAMPAIGN_STAGES` com **28 partidas fixas** usando a paleta base de 6 cores:
  - Níveis 1–4: `2` partidas cada (`8` games — tutorial não explícito);
  - Níveis 5–10: `3` partidas cada (`18` games — fixação e evolução);
  - Níveis 11–12: `1` partida cada (fluxo avançado / entrada no infinito).
- Exportados `INFINITE_PROBABILITIES`, `getFixedLevelCount`, `isInfiniteLevel`, `getStageCountForLevel`, `rollInfiniteModifiers`, `resolveStageDescriptor` e `advanceProgress`.
- Atualizada a persistência para `STORAGE_KEY = 'ball-sort-pwa:progress:v2'` (`version`, `levelIndex`, `stageIndex`, `seed`, `mode`, `mystery`, `singleEmpty`, `soundEnabled`, `hapticsEnabled`) com migração automática da chave legada `v1`.

### Resultado

`TASK-011` concluída e validada com testes Node (`ALL_LEVELS_V2_TESTS_PASSED`: 28/28 partidas fixas solucionáveis; distribuição em 10.000 sorteios `ultra=20.3%`, `std mystery=40.8%`, `std 1-empty=39.5%`, `std both=16.2%`; migração `v1 → v2` OK), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (**12.99 kB gzip**).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-010 (Gerador Procedural Determinístico)

### Contexto

Implementação do gerador procedural puro (`src/game/generator.js`) seguindo a `ADR-004` para garantir solucionabilidade matemática e desempenho ultrarrápido mesmo em tabuleiros **Ultra** (`14+` tubos / `12+` cores).

### Alterações

- Criado `src/game/generator.js` com `// @ts-check`, tipagem JSDoc completa e zero acesso a DOM, `window` ou `localStorage`.
- Exportados `createSeededRng` (`mulberry32`), `isReverseLegalMove`, `buildMysteryMasks`, `generateLevel`, `generateStandardInfiniteLevel` e `generateUltraLevel`.
- Embaralhamento reverso ponderado que respeita exatamente a condição inversa de `canMove` (`src.length === 1 || src[topo] === src[abaixo]`), normaliza tubos vazios ao final e comprova a solução por replay direto antes de retornar.

### Resultado

`TASK-010` concluída e validada em 300 seeds (`ALL_GENERATOR_TESTS_PASSED`: 100/100 padrão em `0.26 ms` méd. e 200/200 Ultra em `0.77 ms` méd., máx `9.05 ms` — bem abaixo de `100 ms` da `RNF-006`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (12.41 kB gzip).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-009 (Expansão de Cores e Mystery Mode em `state.js`)

### Contexto

Primeira tarefa da Fase 05 (v2.0): preparar o motor lógico puro para suportar o **Nível Ultra** (`12+` cores) e a mecânica de **bolas ocultas (*Mystery Mode*)** conforme `ADR-005`.

### Alterações

- Expandido `BALL_COLORS` / `BallColor` em `src/game/state.js` de `6` para **`14` cores distintas** (`cyan`, `magenta`, `amber`, `emerald`, `violet`, `coral` + `lime`, `cobalt`, `crimson`, `teal`, `rose`, `lemon`, `silver`, `bronze`).
- Adicionados tipos `TubeHiddenMask`, campo `revealedInSource` em `Move`, e campos `initialHiddenMasks` / `hiddenMasks` em `GameState` (e `revealedInSource` no ramo `'move'` de `InteractionResult`).
- Adicionados helpers `isBallHidden` e `hasHiddenBalls`.
- Atualizados `createInitialState` (3º parâmetro `initialHiddenMasks` opcional, garantindo retrocompatibilidade e esfera do topo sempre visível — `BR-013`), `isTubeComplete`, `isLevelWon`, `applyMove` (revelação automática ao expor no topo), `undoMove` (re-ocultamento exato ao desfazer) e `resetLevel` (restauração das máscaras iniciais).

### Resultado

`TASK-009` concluída e validada com testes Node (`ALL_STATE_V2_TESTS_PASSED`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (12.41 kB gzip).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Planejamento v2.0: Tutorial Invisível, Geração Procedural Infinita e Nível Ultra

### Contexto

Redefinição de escopo solicitada para evoluir o **Ball Sort PWA** de 12 fases fixas (v1.0) para uma curva de progressão com tutorial invisível, geração procedural infinita, mecânicas restritivas (*Mystery Mode* e apenas 1 tubo livre) e **Nível Ultra** (`14+` tubos / `12+` cores).

### Alterações Documentais

- `PRODUCT_SPEC.md`: adicionada seção completa de progressão em 4 faixas (Níveis 1–4 com 2 games cada = 8; Níveis 5–10 com 3 games cada = 18; Níveis 11–12 de fluxo + ciclo procedural infinito com 20% Ultra / 40% bolas ocultas / 40% 1 tubo livre) e formalizadas as novas regras de negócio `BR-011` a `BR-016`.
- `REQUIREMENTS.md`: atualizados status dos requisitos existentes e adicionados `RF-010` a `RF-014`, `RNF-006` e `RNF-007`.
- `ARCHITECTURE.md`: adicionadas `ADR-004` (geração procedural determinística via embaralhamento reverso semeado), `ADR-005` (modelagem pura de *Mystery Mode* via `hiddenMasks` + `revealedInSource`) e `ADR-006` (densidade adaptativa para `14+` tubos no mobile retrato), além de previsto `src/game/generator.js` na árvore do repositório.
- `IMPLEMENTATION_PLAN.md`: adicionada a **Fase 05 (v2.0)** com as tarefas `TASK-009` a `TASK-013`, mantendo `TASK-001` a `TASK-008` concluídas.
- `IMPLEMENTATION_STATUS.md`: atualizado para diferenciar claramente o código vigente (v1.0) do escopo planejado (v2.0) e apontar o `HANDOFF` para `TASK-009`.

### Decisões e Observações

- Não foi alterado código em `src/` nesta rodada (solicitação exclusivamente documental).
- Registrada explicitamente a hipótese de independência entre os modificadores de 40% (bolas ocultas e 1 tubo livre) no ciclo infinito, sinalizada para confirmação antes da `TASK-011`.
- Registrada a necessidade de expandir `BALL_COLORS` de 6 para `12–14` cores distintas para suportar o Nível Ultra (`14+` tubos / `12+` cores).

### Documentos afetados

- `PRODUCT_SPEC.md`
- `REQUIREMENTS.md`
- `ARCHITECTURE.md`
- `IMPLEMENTATION_PLAN.md`
- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Correção do namespace SVG em `public/icons/icon.svg`

### Contexto

Ajuste do ícone PWA para garantir reconhecimento correto como imagem SVG externa em navegadores, favicons e instalação no Android.

### Alterações

- Corrigido o atributo `xmlns` em `public/icons/icon.svg` de `"http://w3.org"` para `"http://www.w3.org/2000/svg"`.
- Confirmada a remoção do espaço inicial no nome de `ARCHITECTURE.md`.
- Removida a lista de pendências opcionais já resolvidas em `IMPLEMENTATION_STATUS.md`.

### Resultado

Validado com `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (`dist/icons/icon.svg` atualizado no precache PWA).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-008 (Orquestração Principal e Modal de Vitória)

### Contexto

Integração final de todas as camadas do **Ball Sort PWA** (`src/game/`, `src/juice/`, UI e Modal de Vitória), concluindo as 8 tarefas do plano inicial (`TASK-001` a `TASK-008`).

### Alterações

- Atualizado `index.html` com o modal de vitória acessível (`#victory-modal`, `role="dialog"`, ícone de troféu SVG inline e `#btn-next-level`).
- Atualizado `src/style.css` com estilos glassmorphism e transições GPU-only (`transform`, `opacity`) para `.modal-overlay`, `.modal-card`, `.modal-badge` e `.modal-btn`, respeitando `prefers-reduced-motion` e `safe-area-inset-*`.
- Implementada a orquestração completa em `src/main.js` (`// @ts-check` e JSDoc estrito):
  - Carregamento de progresso e preferências (`loadProgress`, `configureAudio`);
  - Renderização acessível dos tubos e esferas (`renderBoard`, `syncTubeVisualState`, `syncHud`);
  - Fluxo completo de interação (`select`, `deselect`, `redirect` com `animateInvalidShake` + `playInvalid`, `move` com `animateTransfer` + `playLand`);
  - Bloqueio contra condições de corrida durante animações (`BR-010` via `setAnimating` + `try/finally`);
  - Destaque dourado `.is-complete`, `playTubeComplete` e `burstAtTube` ao completar um tubo (`RF-004`);
  - Celebração `playVictory` + `burstVictory`, persistência imediata da próxima fase e abertura do modal de vitória (`RF-005`, `RF-008`);
  - Controles HUD: Undo com animação reversa (`#btn-undo`), Reset (`#btn-reset`), alternância/persistência de som (`#btn-sound`) e avanço de fase (`#btn-next-level`).

### Decisões

- Persistir `getNextLevelIndex` imediatamente no momento da vitória para preservar o avanço mesmo se o usuário fechar o PWA antes de tocar em "Próximo nível".
- Cancelar o timer do modal em `closeVictoryModal()` para evitar reabertura tardia após Reset ou Undo.
- Desbloquear Web Audio no primeiro `pointerdown` (`once: true`, `passive: true`) e também em cada interação.

### Resultado

`TASK-008` concluída e validada com `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (**12.14 kB gzip** total de HTML+CSS+JS, atendendo com folga o limite `< 100 KB gzip` de `RNF-005`, com `manifest.webmanifest`, `sw.js` e 7 entradas em precache / 39.10 KiB).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-007 (Efeito de Partículas de Conclusão)

### Contexto

Conclusão da Fase 03 com o módulo leve de partículas em GPU (`src/juice/particles.js`) para destaque de tubo completo e vitória de fase (`RF-004`, `RF-005`, `RNF-001`).

### Alterações

- Criado `src/juice/particles.js` com `// @ts-check`, tipagem JSDoc completa, paletas `GOLD_COLORS` e `BALL_PARTICLE_COLORS`.
- Exportadas `burstAtPoint`, `burstAtTube` (explosão posicionada no topo do tubo combinando dourado + cor das esferas) e `burstVictory` (3 ondas escalonadas com as cores do domínio + dourado).
- Animações WAAPI restritas a `transform` e `opacity`, com respeito a `prefers-reduced-motion`.

### Decisões

- Utilizar um contêiner `position: fixed; pointer-events: none` efêmero por explosão e removê-lo em `finally` após `Promise.all`, garantindo zero vazamento de nós no DOM mesmo em disparos simultâneos.

### Resultado

`TASK-007` concluída e validada com testes em Node/mock DOM (`ALL_PARTICLES_TESTS_PASSED`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (build PWA válido).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-006 (Sintetizador Web Audio e Háptico)

### Contexto

Implementação do módulo procedural de áudio e vibração (`src/juice/audio.js`) conforme `ADR-003`, `RF-004`, `RF-009` e `RNF-005`.

### Alterações

- Criado `src/juice/audio.js` com `// @ts-check`, tipagem JSDoc completa e zero assets de áudio binários.
- Implementados efeitos sintetizados com envelope suave (sem cliques/pops): `playSelect`, `playDeselect`, `playLand`, `playInvalid`, `playTubeComplete` (arpejo brilhante) e `playVictory` (acorde arpejado).
- Integrado `vibrate` com `HAPTIC_PATTERNS` seguros via `globalThis.navigator.vibrate`.
- Exportados `unlockAudio`, `configureAudio`, `setSoundEnabled`, `isSoundEnabled`, `toggleSound`, `setHapticsEnabled` e `isHapticsEnabled`.

### Decisões

- Manter criação *lazy* do `AudioContext` apenas quando `soundEnabled` é `true`, evitando erro ou alocação desnecessária antes do gesto do usuário ou com o jogo silenciado.
- Manter persistência fora de `audio.js` (exclusiva em `src/game/levels.js`), permitindo integração direta por `src/main.js` na `TASK-008`.

### Resultado

`TASK-006` concluída e validada com testes em Node/mocks (`ALL_AUDIO_TESTS_PASSED`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (build PWA válido).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-005 (Motor de Animação WAAPI)

### Contexto

Implementação do primeiro módulo sensorial da Fase 03 (`src/juice/animator.js`), seguindo a `ADR-002` (slot fantasma) e o requisito `RNF-001` (propriedades exclusivas de GPU).

### Alterações

- Criado `src/juice/animator.js` com `// @ts-check`, tipagem JSDoc completa e `DEFAULT_DURATIONS`.
- Implementadas as funções assíncronas (`Promise<void>`):
  - `animateSelect`: elevação suave com leve estiramento e manutenção de `.is-selected`;
  - `animateDeselect`: retorno ao repouso com compressão sutil;
  - `animateTransfer`: medição da posição visual e base, inserção de slot fantasma `.ball.is-placeholder` no tubo de destino, elevação de `z-index` no tubo de origem durante o voo, trajetória parabólica amostrada sobre as bordas de ambos os tubos, *squash & stretch* no pouso e troca atômica via `replaceChild` no `finally`;
  - `animateInvalidShake`: tremor horizontal amortecido em GPU.

### Decisões

- Elevar temporariamente `fromTubeEl.style.zIndex = '40'` durante `animateTransfer` porque `.tube` cria um *stacking context* via `backdrop-filter`/`will-change: transform`.
- Tratar `AbortError` em `animation.finished`, fallback para ausência de `element.animate` e respeito a `prefers-reduced-motion: reduce`.

### Resultado

`TASK-005` concluída e validada com testes em Node/mock DOM (`ALL_ANIMATOR_TESTS_PASSED`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (build PWA válido).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-004 (Catálogo de Fases e Persistência)

### Contexto

Conclusão da Fase 02 com a criação do catálogo inicial progressivo (`src/game/levels.js`) e persistência local de progresso/preferências (`RF-008`).

### Alterações

- Criado `src/game/levels.js` com `// @ts-check`, tipagem JSDoc completa (`LevelDefinition`, `PlayerProgress`, `AudioPreferencesPatch`), reaproveitando constantes e validadores de `src/game/state.js`.
- Definidas 12 fases progressivas em `LEVELS` (de 2 cores / 3 tubos até 6 cores / 8 tubos), todas validadas quanto à contagem exata de 4 esferas por cor e verificadas como solucionáveis por solver DFS.
- Exportadas funções de catálogo (`getLevelCount`, `clampLevelIndex`, `getNextLevelIndex`, `getLevel`, `isValidLevelDefinition`) e persistência segura via `globalThis.localStorage` (`loadProgress`, `saveProgress`, `loadCurrentLevelIndex`, `saveCurrentLevelIndex`, `saveAudioPreferences`).

### Decisões

- Incluir 12 fases (acima do mínimo de 10) cobrindo todas as 6 cores do domínio, iniciando com uma fase introdutória de 6 jogadas e progredindo até fases de 6 cores com 25–31 jogadas.
- Proteger o acesso a `globalThis.localStorage` com `try/catch` e normalização defensiva para não falhar em modo privado, JSON corrompido ou execução fora do navegador, sem acessar `document` ou `window`.
- Ciclar `getNextLevelIndex` para `0` após a última fase para permitir replay contínuo.

### Resultado

`TASK-004` concluída e validada com solver/testes em Node (`ALL_LEVELS_TESTS_PASSED`, 12/12 fases solucionáveis), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (build PWA válido).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-003 (Estado e Regras de Validação)

### Contexto

Implementação do motor lógico puro da Fase 02 (`src/game/state.js`) sem acoplamento com DOM, `document`, `window` ou `localStorage`.

### Alterações

- Criado `src/game/state.js` com `// @ts-check` e tipagem JSDoc estrita cobrindo `BallColor`, `Tube`, `Move`, `GameState` e a união discriminada `InteractionResult`.
- Exportadas constantes imutáveis (`TUBE_CAPACITY = 4`, `BALL_COLORS`) e funções puras: `isBallColor`, `isValidTubeIndex`, `getTopBall`, `isTubeComplete`, `isLevelWon`, `canMove`, `createInitialState`, `applyMove`, `resolveTubeInteraction`, `canUndo`, `getLastMove`, `undoMove`, `resetLevel` e `setAnimating`.
- Garantida imutabilidade via clonagem defensiva e `Object.freeze` em tubos, histórico e snapshots de estado.

### Decisões

- Modelar `resolveTubeInteraction` como função pura retornando uma união discriminada (`ignored`, `select`, `deselect`, `redirect`, `move`) para facilitar a orquestração assíncrona das animações WAAPI na `TASK-008`.
- Modelar `isAnimating` no próprio `GameState` (`BR-010`) e exigir pelo menos um tubo preenchido em `isLevelWon` para evitar falso positivo em tabuleiros vazios.
- Manter `undoMove` retornando `GameState` e expor `getLastMove` separadamente para inspeção prévia da jogada desfeita.

### Resultado

`TASK-003` concluída e validada com testes de fumaça em Node cobrindo `BR-001` a `BR-010` (`ALL_STATE_TESTS_PASSED`), `npx tsc -p jsconfig.json --noEmit` (0 erros) e `npm run build` (build PWA válido).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-002 (Shell HTML e CSS Mobile Nativo)

### Contexto

Execução da segunda tarefa da Fase 01 para construir a casca HTML5 mobile-first, design system glassmorphism com tubos de vidro e esferas 3D nas 6 cores do domínio, e ponto de entrada mínimo para validação do build PWA.

### Alterações

- Criado `index.html` com viewport mobile travado (`viewport-fit=cover`, `user-scalable=no`), meta tags PWA/Android/iOS, HUD superior acessível (`#level-number`, `#btn-undo`, `#btn-reset`, `#btn-sound` com ícones SVG inline de som ligado/desligado) e contêiner `#board`.
- Criado `src/style.css` com:
  - Bloqueio de gestos nativos (`overscroll-behavior-y: none`, `touch-action: manipulation`, `user-select: none`, `100dvh`) e suporte a `env(safe-area-inset-*)`;
  - Layout responsivo centrado em retrato com `clamp()` para tubos de 4 posições e telas compactas;
  - Tubos glassmorphism (`flex-direction: column-reverse`, borda/boca 3D via `::before`, reflexo especular vertical via `::after`, estados `.is-selected` e `.is-complete` dourado);
  - Esferas 3D com `radial-gradient` multicamada e brilho especular nas 6 cores do domínio (`cyan`, `magenta`, `amber`, `emerald`, `violet`, `coral`), suportando tanto classes (`.ball--<cor>`) quanto `[data-color="<cor>"]`;
  - Classes utilitárias `.is-placeholder` / `.ball-placeholder` para o slot fantasma da `ADR-002`, além de `.is-selected` e `.is-flying`;
  - Transições restritas a propriedades compostas por GPU (`transform`, `opacity`) e suporte a `prefers-reduced-motion`.
- Criado `src/main.js` mínimo (`// @ts-check` + `import './style.css'`) apenas para permitir empacotamento Vite/PWA.

### Decisões

- Manter apenas o stub de importação CSS em `src/main.js` e não antecipar o modal de vitória nem lógica de jogo (escopo reservado às tarefas `TASK-003` a `TASK-008`).
- Alternar ícone de som via `aria-pressed="true"` diretamente no CSS para manter acessibilidade e integração simples na `TASK-008`.

### Resultado

`TASK-002` concluída e validada com `npx tsc -p jsconfig.json --noEmit` (sem erros) e `npm run build` (total comprimido de HTML+CSS+JS ≈ 4.56 kB gzip, com `manifest.webmanifest`, `sw.js` e precache de 7 entradas).

### Observações Registradas

- Identificado espaço inicial no nome do arquivo ` ARCHITECTURE.md` e `xmlns="http://w3.org"` em `public/icons/icon.svg` (não alterados nesta tarefa por estarem fora do escopo da `TASK-002`).

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `IMPLEMENTATION_PLAN.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Conclusão da TASK-001 (Setup Inicial e PWA)

### Contexto

Execução da primeira tarefa do plano de implementação para estruturar o ambiente Vite, checagem JSDoc e suporte offline via PWA.

### Alterações

- Criados `package.json`, `jsconfig.json`, `vite.config.js`, `public/icons/icon.svg` e `.gitignore`.
- Instaladas as dependências `vite`, `vite-plugin-pwa` e `typescript` (devDependency para `tsc --noEmit`).

### Resultado

`TASK-001` concluída e validada com `npm run typecheck` sem erros.

### Documentos afetados

- `IMPLEMENTATION_STATUS.md`
- `DEVELOPMENT_LOG.md`

## 2026-12-24 — Concepção, Definição Arquitetural e Governança Documental

### Contexto

Definição inicial do projeto **Ball Sort PWA** voltado para Android, priorizando leveza extrema e sofisticação visual/sensorial ("juice"), aliado à adoção integral do padrão `DOCUMENTATION_STANDARD.md`.

### Alterações

- Criada a suíte completa de governança documental (`PRODUCT_SPEC.md`, `REQUIREMENTS.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_PLAN.md`, `IMPLEMENTATION_STATUS.md`, `DEVELOPMENT_LOG.md`, `AGENTS.md`).
- Formalizadas as regras de negócio (`BR-001` a `BR-010`), requisitos (`RF-001` a `RF-009`, `RNF-001` a `RNF-005`) e plano de execução em 8 tarefas (`TASK-001` a `TASK-008`).

### Decisões

- **Mecânica escolhida:** Ball Sort Puzzle (esferas sólidas em tubos de 4 posições).
- **Stack:** Vite + Vanilla JS com JSDoc (`// @ts-check`) + CSS3 + Web Animations API + Web Audio API + `vite-plugin-pwa`.
- **Justificativa:** Elimina overhead de frameworks/engines, garante 60fps nativos em GPU e permite controle assíncrono limpo (`await animation.finished`) antes das mutações de estado.

### Resultado

Base documental aprovada e pronta para execução da `TASK-001` por qualquer agente de IA.
