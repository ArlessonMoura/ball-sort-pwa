# IMPLEMENTATION_PLAN.md — Plano de Implementação

## Fase 01 — Fundação e Configuração PWA *(Concluída — v1.0)*

**Objetivo:** Estruturar o projeto Vite, configurar checagem JSDoc e garantir instalabilidade offline no Android.

### Etapa 01.01 — Setup Inicial e PWA

- **TASK-001: Inicialização do projeto e configuração PWA** *(Concluída)*
  - **Objetivo:** Configurar `package.json`, `vite.config.js` com `vite-plugin-pwa`, `jsconfig.json` (`checkJs: true`) e ícones base.
  - **Requisitos / Regras:** RNF-002, RNF-004, RNF-005.
  - **Dependências:** Nenhuma.
  - **Arquivos:** `package.json`, `vite.config.js`, `jsconfig.json`, `public/icons/*`.
  - **Critérios de Aceitação:** `npm run build` gera `dist/` com `manifest.webmanifest` e `sw.js` sem erros; `npx tsc -p jsconfig.json --noEmit` passa sem erros.

- **TASK-002: Shell HTML e CSS Mobile Nativo (Glassmorphism)** *(Concluída)*
  - **Objetivo:** Criar `index.html` e `src/style.css` com bloqueio de gestos móveis, safe-areas, HUD superior (nível, desfazer, reiniciar, som) e estilos 3D/glassmorphism para tubos e esferas.
  - **Requisitos / Regras:** RF-001, RNF-001, RNF-003.
  - **Dependências:** TASK-001.
  - **Arquivos:** `index.html`, `src/style.css`, `src/main.js` (stub mínimo de entrada para build).
  - **Critérios de Aceitação:** Layout responsivo centrado em retrato, sem scroll/zoom acidental no Android, tubos com reflexo de vidro e 6 cores de esferas estilizadas.

---

## Fase 02 — Motor Lógico e Fases *(Concluída — v1.0)*

**Objetivo:** Implementar as regras de negócio puras e a progressão inicial de níveis sem acoplamento visual.

### Etapa 02.01 — Estado, Regras e Fases

- **TASK-003: Implementação do estado e regras de validação (`state.js`)** *(Concluída)*
  - **Objetivo:** Criar estrutura de estado com JSDoc, validação de movimentos, verificação de tubo completo, vitória da fase, Undo e Reset.
  - **Requisitos / Regras:** BR-001 a BR-010, RF-005, RF-006, RF-007.
  - **Dependências:** TASK-001.
  - **Arquivos:** `src/game/state.js`.
  - **Critérios de Aceitação:** Todas as regras BR-001 a BR-009 implementadas em funções puras e tipadas via JSDoc.

- **TASK-004: Catálogo de fases e persistência (`levels.js`)** *(Concluída)*
  - **Objetivo:** Criar conjunto inicial de fases com dificuldade progressiva (mínimo 10 fases) e persistência do progresso no `localStorage`.
  - **Requisitos / Regras:** RF-008.
  - **Dependências:** TASK-003.
  - **Arquivos:** `src/game/levels.js`.
  - **Critérios de Aceitação:** Fases carregam corretamente, todas são solucionáveis e o índice da fase atual persiste ao recarregar a página.

---

## Fase 03 — Motor de "Juice" (Animações, Áudio e Partículas) *(Concluída — v1.0)*

**Objetivo:** Construir os módulos sensoriais de alta fluidez.

### Etapa 03.01 — Física Visual e Feedback Sensorial

- **TASK-005: Motor de animação WAAPI (`animator.js`)** *(Concluída)*
  - **Objetivo:** Implementar `animateSelect`, `animateDeselect`, `animateTransfer` (arco parabólico + squash & stretch) e `animateInvalidShake` (tremor horizontal sutil).
  - **Requisitos / Regras:** RF-002, RF-003, RNF-001.
  - **Dependências:** TASK-002.
  - **Arquivos:** `src/juice/animator.js`.
  - **Critérios de Aceitação:** Esfera voa em arco entre tubos de qualquer posição sem saltos de layout e executa compressão ao pousar.

- **TASK-006: Sintetizador Web Audio e Háptico (`audio.js`)** *(Concluída)*
  - **Objetivo:** Criar módulo de áudio procedural para seleção, pouso, erro suave, tubo completo e vitória, integrado ao `navigator.vibrate` e controle de mudo.
  - **Requisitos / Regras:** RF-004, RF-009, RNF-005.
  - **Dependências:** TASK-001.
  - **Arquivos:** `src/juice/audio.js`.
  - **Critérios de Aceitação:** Sons tocam sem atraso após primeiro toque do usuário e respeitam o estado de mudo salvo.

- **TASK-007: Efeito de partículas de conclusão (`particles.js`)** *(Concluída)*
  - **Objetivo:** Criar explosão leve de partículas brilhantes ao completar um tubo (4 cores iguais) e na vitória da fase.
  - **Requisitos / Regras:** RF-004, RF-005, RNF-001.
  - **Dependências:** TASK-002.
  - **Arquivos:** `src/juice/particles.js`.
  - **Critérios de Aceitação:** Partículas disparam na posição exata do tubo completado e são removidas do DOM após o término da animação.

---

## Fase 04 — Integração, Polimento e Validação Final *(Concluída — v1.0)*

**Objetivo:** Conectar lógica, UI e efeitos sensoriais, validando o fluxo completo no Android.

### Etapa 04.01 — Orquestração e Acabamento

- **TASK-008: Orquestração principal (`main.js`) e Modal de Vitória** *(Concluída)*
  - **Objetivo:** Conectar cliques nos tubos, fila de animação com slot fantasma, botões HUD (Undo, Reset, Som) e transição entre fases.
  - **Requisitos / Regras:** BR-001 a BR-010, RF-001 a RF-009.
  - **Dependências:** TASK-002, TASK-003, TASK-004, TASK-005, TASK-006, TASK-007.
  - **Arquivos:** `src/main.js`, `index.html`, `src/style.css`.
  - **Critérios de Aceitação:** Fluxo completo jogável do início ao fim da fase, sem condições de corrida em toques rápidos e build PWA validado.

---

## Fase 05 — Tutorial Invisível, Geração Procedural e Modo Ultra *(Planejada — v2.0)*

**Objetivo:** Evoluir a progressão para a curva estruturada (Níveis 1–4 × 2 games, Níveis 5–10 × 3 games, transição 11–12), introduzir geração procedural infinita determinística, mecânica de bolas ocultas (*Mystery Mode*), restrição de 1 tubo livre e o **Nível Ultra** (`14+` tubos / `12+` cores).

### Etapa 05.01 — Estado Estendido e Motor Procedural

- **TASK-009: Expansão da paleta (`12+` cores) e *Mystery Mode* em `state.js`** *(Pendente)*
  - **Objetivo:** Ampliar `BALL_COLORS` para suportar no mínimo `12`–`14` cores distintas de alto contraste e adicionar suporte imutável a esferas ocultas (`initialHiddenMasks`, `hiddenMasks`, `revealedInSource` no `Move`) seguindo `ADR-005`.
  - **Requisitos / Regras:** BR-006, BR-007, BR-008, BR-009, BR-013, BR-016, RF-006, RF-007, RF-012, RF-013, RNF-007.
  - **Dependências:** TASK-003.
  - **Arquivos:** `src/game/state.js`.
  - **Critérios de Aceitação:** Revelação automática ao expor uma esfera oculta no topo; Undo restaura o mascaramento exatamente; Reset restaura as máscaras iniciais; tubos só são considerados completos/vencidos com todas as esferas reveladas; zero acesso a DOM; `tsc` e testes Node passam sem erros.

- **TASK-010: Gerador procedural determinístico (`src/game/generator.js`)** *(Pendente)*
  - **Objetivo:** Implementar gerador puro semeado (`mulberry32`) via embaralhamento reverso controlado (`ADR-004`) capaz de criar: (a) partidas padrão infinitas (suportando `singleEmpty` e `mystery`) e (b) partidas de **Nível Ultra** (`14+` tubos, `12+` cores, `mystery` obrigatório, `1` ou `2` tubos vazios).
  - **Requisitos / Regras:** BR-012, BR-013, BR-014, BR-015, BR-016, RF-011, RF-013, RF-014, RNF-006.
  - **Dependências:** TASK-009.
  - **Arquivos:** `src/game/generator.js`.
  - **Critérios de Aceitação:** Mesma `seed` gera sempre exatamente o mesmo tabuleiro e máscaras; zero tubos pré-completados; `4` esferas exatas por cor; solucionabilidade garantida por construção; tempo de geração `< 100 ms` por partida (inclusive Ultra); zero acesso a DOM; testes Node com centenas de seeds passam.

### Etapa 05.02 — Progressão em Faixas e Persistência Expandida

- **TASK-011: Campanha 1–10 (tutorial invisível), transição 11–12 e ciclo infinito em `levels.js`** *(Pendente)*
  - **Objetivo:** Estruturar Níveis 1–4 com **2 games cada** (8 games), Níveis 5–10 com **3 games cada** (18 games), Níveis 11–12 como patamar de fluxo e ativação do ciclo procedural infinito com **20%** chance de **Nível Ultra**, e nos demais **80%**: **40%** chance de bolas ocultas e **40%** chance de apenas `1` tubo livre. Expandir persistência (`level`, `stageIndex`, `seed`, `mode`, `modifiers`).
  - **Requisitos / Regras:** BR-011, BR-012, BR-014, BR-015, BR-016, RF-008, RF-010, RF-011, RF-014.
  - **Dependências:** TASK-004, TASK-010.
  - **Arquivos:** `src/game/levels.js`.
  - **Critérios de Aceitação:** Contagens exatas (Níveis 1–4: 2 cada; Níveis 5–10: 3 cada); distribuição estatística validada em teste Node (~20% Ultra, ~40% ocultas e ~40% 1 tubo livre no modo padrão); recarregar a página com a mesma `seed` restaura exatamente a mesma partida procedural; fallback seguro em JSON antigo (v1.0) no `localStorage`.

### Etapa 05.03 — Interface Adaptativa e Integração Final v2.0

- **TASK-012: Paleta visual `12+` cores, esferas ocultas, densidade Ultra e badges no HUD** *(Concluída)*
  - **Objetivo:** Atualizar `index.html` e `src/style.css` com estilos 3D para todas as novas cores (`12–14` cores de alto contraste), visual `.ball.is-hidden` (sem vazar cor), modos de densidade adaptativa (`data-density="standard" | "compact" | "ultra"` para `14+` tubos sem scroll em retrato) e indicadores de progresso/modificadores no HUD (`1/2`, `2/3`, `ULTRA`, `Mistério`, `1 Tubo`).
  - **Requisitos / Regras:** BR-011, BR-013, BR-016, RF-010, RF-012, RF-013, RNF-001, RNF-003, RNF-007.
  - **Dependências:** TASK-002, TASK-009.
  - **Arquivos:** `index.html`, `src/style.css`, `src/juice/particles.js` (novas cores na paleta de partículas).
  - **Critérios de Aceitação:** Tabuleiro com 14–16 tubos cabe centrado em retrato mobile sem scroll; esferas ocultas são claramente distinguíveis sem expor a cor; animações/transições permanecem restritas a `transform` e `opacity`.

- **TASK-013: Orquestração v2.0 em `main.js` e validação final** *(Concluída)*
  - **Objetivo:** Integrar a campanha em sub-fases, geração procedural infinita, revelação visual/sonora de bolas ocultas (sem vazar cor em `aria-label` enquanto mascarada), Undo/Reset determinísticos e badges `ULTRA`/modificadores.
  - **Requisitos / Regras:** BR-001 a BR-016, RF-001 a RF-014, RNF-001 a RNF-007.
  - **Dependências:** TASK-008, TASK-009, TASK-010, TASK-011, TASK-012.
  - **Arquivos:** `src/main.js`, `src/juice/animator.js`, `src/juice/particles.js`.
  - **Critérios de Aceitação:** Fluxo completo validado (tutorial 1–4, fixação 5–10, transição 11–12, infinito procedural, Ultra 14+ tubos e *Mystery Mode*), `npx tsc -p jsconfig.json --noEmit` sem erros e `npm run build` abaixo de `100 KB gzip`.

---

## Fase 06 — Seleção de Nível Inicial *(Concluída — v2.2)*

**Objetivo:** Permitir que o jogador escolha diretamente o nível inicial ao abrir o jogo (ou durante a partida pelo HUD), mantendo retomada rápida para quem já possui progresso salvo.

### Etapa 06.01 — Seletor de Nível e Retomada

- **TASK-014: Modal de Seleção de Nível Inicial e Acesso pelo HUD** *(Concluída)*
  - **Objetivo:** Criar modal glassmorphism exibido na inicialização com Níveis 1–4 (Iniciante · Tutorial), 5–10 (Intermediário · Evolução), 11, Pro (12), Expert ∞ e atalho direto Ultra, botão "Continuar" quando houver progresso salvo e abertura pelo botão de nível no HUD.
  - **Requisitos / Regras:** BR-017, RF-015, RNF-001, RNF-008.
  - **Dependências:** TASK-013.
  - **Arquivos:** `src/game/levels.js`, `index.html`, `src/style.css`, `src/main.js`.
  - **Critérios de Aceitação:** Seleção inicia o nível correto preservando áudio/háptico; Ultra gera tabuleiro `14+` tubos com Mystery; responsivo a partir de `320px`; `tsc` e `build` passam sem erros.
