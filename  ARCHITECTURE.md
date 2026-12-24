# ARCHITECTURE.md — Arquitetura e Decisões Técnicas

## 1. Stack Tecnológica

- **Bundler & Dev Server:** Vite (template `vanilla`)
- **Linguagem:** JavaScript ES2022+ com checagem estática via JSDoc (`// @ts-check`)
- **Renderização & Estilo:** HTML5 semântico, CSS3 (Custom Properties, Flexbox, Glassmorphism) e SVG inline para partículas/ícones
- **Motor de Animação:** Web Animations API (WAAPI) nativa
- **Áudio & Háptico:** Web Audio API (síntese procedural via osciladores) + Vibration API (`navigator.vibrate`)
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

## 3. Estrutura de Pastas do Repositório

```text
ball-sort-pwa/
├── DOCUMENTATION_STANDARD.md   # Manual de governança documental
├── PRODUCT_SPEC.md             # Especificação funcional e regras de negócio
├── REQUIREMENTS.md             # Requisitos verificáveis e critérios de aceitação
├── ARCHITECTURE.md             # Arquitetura vigente e ADRs
├── IMPLEMENTATION_PLAN.md      # Plano executivo em Fases, Etapas e Tarefas
├── IMPLEMENTATION_STATUS.md    # Estado atual e bloco HANDOFF
├── DEVELOPMENT_LOG.md          # Histórico cronológico de decisões e entregas
├── AGENTS.md                   # Contrato operacional para agentes de IA
├── index.html                  # Estrutura base, viewport mobile e HUD
├── vite.config.js              # Configuração Vite + vite-plugin-pwa
├── jsconfig.json               # Habilita checkJs para validação JSDoc
├── package.json
├── public/
│   └── icons/                  # Ícones PWA (icon-192.png, icon-512.png, maskable)
└── src/
    ├── main.js                 # Orquestração de eventos, DOM e fluxo de jogada
    ├── style.css               # Design system, tubos glassmorphism, esferas 3D
    ├── game/
    │   ├── state.js            # Estado central, regras de validação, undo/reset
    │   └── levels.js           # Definição das fases e gerador procedural válido
    └── juice/
        ├── animator.js         # Animações WAAPI (select, deselect, arco, shake)
        ├── audio.js            # Sintetizador Web Audio API
        └── particles.js        # Sistema leve de partículas SVG/DOM na conclusão
```

## 4. Limites de Responsabilidade entre Camadas

- `src/game/`: Lógica pura e determinística. **Proibido** manipular DOM, `document` ou APIs de animação dentro de `state.js` ou `levels.js`.
- `src/juice/`: Efeitos visuais, sonoros e táteis isolados. Recebem elementos DOM ou coordenadas e retornam `Promise` quando aplicável.
- `src/main.js`: Ponte exclusiva entre entrada do usuário, mutação do estado (`src/game/`) e execução sensorial (`src/juice/`).
