# ARCHITECTURE.md — Arquitetura e Decisões Técnicas

## 1. Stack Tecnológica

- **Bundler & Dev Server:** Vite (template `vanilla`)
- **Linguagem:** JavaScript ES2022+ com checagem estática via JSDoc (`// @ts-check`)
- **Renderização & Estilo:** HTML5 semântico, CSS3 (Custom Properties, Flexbox, Glassmorphism) e SVG inline para partículas/ícones
- **Motor de Animação:** Web Animations API (WAAPI) nativa
- **Áudio & Háptico:** Web Audio API (síntese procedural via osciladores) + Vibration API (`navigator.vibrate`)
- **Geração Procedural (v2.0 — planejado):** PRNG determinístico semeado (`mulberry32`) + embaralhamento reverso controlado a partir do estado resolvido (`src/game/generator.js`)
- **PWA & Offline:** `vite-plugin-pwa` (Workbox com estratégia `generateSW` e cache total de assets)

## 2. Decisões Arquiteturais (ADRs)

### ADR-001: Vanilla JS + JSDoc em vez de React/Preact ou Engines (Phaser)

- **Contexto:** O jogo possui estado simples (arrays bidimensionais de 4 posições) e exige controle imperativo quadro a quadro sobre trajetórias dinâmicas entre coordenadas de DOM.
- **Decisão:** Utilizar Vanilla JS puro com `// @ts-check` e JSDoc.
- **Consequências:** Zero overhead de Virtual DOM (~0 KB de framework), execução direta de `await element.animate(...).finished` antes da mutação do estado lógico, e autocompletar completo no editor sem etapa de transpilação TS.

### ADR-002: Web Animations API (WAAPI) com Slot Fantasma

- **Contexto:** Mover um elemento DOM entre containers pai diferentes (tubo A para tubo B) causa saltos visuais se o cálculo de coordenadas não considerar o layout final.
- **Decisão:** Antes de mover o nó DOM, inserir um elemento placeholder invisível (`visibility: hidden`) no tubo de destino, calcular o delta via `getBoundingClientRect()`, animar a esfera em arco parabólico usando `transform` na GPU e, somente após `animation.finished`, efetivar a troca no DOM e no array de estado.

### ADR-003: Síntese de Áudio via Web Audio API

- **Contexto:** Manter o bundle ultra-leve e evitar latência de decodificação de MP3 no Android.
- **Decisão:** Gerar efeitos sonoros ("plop" de seleção, impacto grave no pouso, acorde arpejado na vitória) matematicamente via `AudioContext` e `OscillatorNode`.

### ADR-004: Geração Procedural Determinística via Embaralhamento Reverso (v2.0)

- **Contexto:** Partidas infinitas e de **Nível Ultra** (`14+` tubos, `12+` cores, `1` ou `2` tubos vazios) tornam inviável executar um solver BFS/DFS exaustivo na thread principal em dispositivos móveis sem risco de travamento ou falha por limite de estados.
- **Decisão:** Gerar partidas procedurais em `src/game/generator.js` utilizando PRNG semeado (*seeded PRNG*, ex.: `mulberry32`) partindo do estado resolvido e aplicando movimentos válidos reversos controlados (garantindo mistura alta, ausência de tubos pré-completados e caminho de volta existente por construção).
- **Consequências:**
  - Solucionabilidade garantida matematicamente sem timeout (`BR-015`, `RF-014`);
  - Execução ultrarrápida (`< 100 ms`, `RNF-006`) mesmo em tabuleiros Ultra de 14+ tubos;
  - Determinismo total por `seed`, permitindo `Reset` exato e persistência enxuta no `localStorage` sem salvar matrizes enormes (`RF-008`).

### ADR-005: Modelagem de Bolas Ocultas (*Mystery Mode*) no Estado Puro (v2.0)

- **Contexto:** A mecânica de bolas ocultas exige esconder visualmente esferas abaixo do topo, revelá-las ao chegarem ao topo e restaurar o mascaramento no Undo (`BR-008`, `BR-013`).
- **Decisão:** Representar o mascaramento como estrutura paralela imutável (`hiddenMasks: readonly (readonly boolean[])[]`) em `src/game/state.js` e registrar no `Move` se a jogada revelou uma esfera (`revealedInSource: boolean`).
- **Consequências:** A lógica permanece 100% pura e auditável, o Undo restaura a visibilidade exata em `O(1)` e a camada de apresentação oculta cor/ARIA apenas lendo `hiddenMasks`.

### ADR-006: Densidade Adaptativa do Tabuleiro via CSS Custom Properties (v2.0)

- **Contexto:** O layout atual (v1.0) foi dimensionado para até `8` tubos em 2 linhas. O **Nível Ultra** requer `14+` tubos em retrato mobile sem scroll (`RNF-003`).
- **Decisão:** Utilizar atributos `data-density="standard" | "compact" | "ultra"` em `#board` para ajustar `--ball-size`, `--ball-gap`, `--tube-pad-x`, `--board-col-gap` e `--board-row-gap` sem alterar o modelo de componentes nem introduzir scroll.
- **Consequências:** Manutenção do layout centrado em retrato a 60fps, preservando legibilidade das `12+` cores e área clicável confortável nos tubos.

## 3. Estrutura de Pastas do Repositório

```text
ball-sort-puzzle-pwa/
├── DOCUMENTATION_STANDARD.md   # Manual de governança documental
├── PRODUCT_SPEC.md             # Especificação funcional e regras de negócio
├── REQUIREMENTS.md             # Requisitos verificáveis e critérios de aceitação
├── ARCHITECTURE.md             # Arquitetura vigente e ADRs
├── IMPLEMENTATION_PLAN.md      # Plano executivo em Fases, Etapas e Tarefas
├── IMPLEMENTATION_STATUS.md    # Estado atual e bloco HANDOFF
├── DEVELOPMENT_LOG.md          # Histórico cronológico de decisões e entregas
├── AGENTS.md                   # Contrato operacional para agentes de IA
├── index.html                  # Estrutura base, viewport mobile, HUD e modal
├── vite.config.js              # Configuração Vite + vite-plugin-pwa
├── jsconfig.json               # Habilita checkJs para validação JSDoc
├── package.json
├── public/
│   └── icons/                  # Ícone PWA (icon.svg)
└── src/
    ├── main.js                 # Orquestração de eventos, DOM e fluxo de jogada
    ├── style.css               # Design system, tubos glassmorphism, esferas 3D
    ├── game/
    │   ├── state.js            # Estado central, regras de validação, undo/reset
    │   ├── generator.js        # [Planejado - TASK-010] Gerador procedural semeado
    │   └── levels.js           # Catálogo (Níveis 1-12), ciclo infinito e persistência
    └── juice/
        ├── animator.js         # Animações WAAPI (select, deselect, arco, shake)
        ├── audio.js            # Sintetizador Web Audio API e háptico
        └── particles.js        # Sistema leve de partículas na conclusão/vitória
```

## 4. Limites de Responsabilidade entre Camadas

- `src/game/`: Lógica pura e determinística. **Proibido** manipular DOM, `document` ou APIs de animação dentro de `state.js`, `generator.js` ou `levels.js` (`levels.js` acessa apenas `globalThis.localStorage` protegido por `try/catch` para `RF-008`).
- `src/juice/`: Efeitos visuais, sonoros e táteis isolados. Recebem elementos DOM ou coordenadas e retornam `Promise` quando aplicável.
- `src/main.js`: Ponte exclusiva entre entrada do usuário, mutação do estado (`src/game/`) e execução sensorial (`src/juice/`).
