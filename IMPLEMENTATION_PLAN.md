# IMPLEMENTATION_PLAN.md — Plano de Implementação

## Fase 01 — Fundação e Configuração PWA

**Objetivo:** Estruturar o projeto Vite, configurar checagem JSDoc e garantir instalabilidade offline no Android.

### Etapa 01.01 — Setup Inicial e PWA

- **TASK-001: Inicialização do projeto e configuração PWA**
  - **Objetivo:** Configurar `package.json`, `vite.config.js` com `vite-plugin-pwa`, `jsconfig.json` (`checkJs: true`) e ícones base.
  - **Requisitos / Regras:** RNF-002, RNF-004, RNF-005.
  - **Dependências:** Nenhuma.
  - **Arquivos:** `package.json`, `vite.config.js`, `jsconfig.json`, `public/icons/*`.
  - **Critérios de Aceitação:** `npm run build` gera `dist/` com `manifest.webmanifest` e `sw.js` sem erros; `npx tsc -p jsconfig.json --noEmit` passa sem erros.

- **TASK-002: Shell HTML e CSS Mobile Nativo (Glassmorphism)**
  - **Objetivo:** Criar `index.html` e `src/style.css` com bloqueio de gestos móveis, safe-areas, HUD superior (nível, desfazer, reiniciar, som) e estilos 3D/glassmorphism para tubos e esferas.
  - **Requisitos / Regras:** RF-001, RNF-001, RNF-003.
  - **Dependências:** TASK-001.
  - **Arquivos:** `index.html`, `src/style.css`, `src/main.js` (stub mínimo de entrada para build).
  - **Critérios de Aceitação:** Layout responsivo centrado em retrato, sem scroll/zoom acidental no Android, tubos com reflexo de vidro e 6 cores de esferas estilizadas.

---

## Fase 02 — Motor Lógico e Fases

**Objetivo:** Implementar as regras de negócio puras e a progressão de níveis sem acoplamento visual.

### Etapa 02.01 — Estado, Regras e Fases

- **TASK-003: Implementação do estado e regras de validação (`state.js`)**
  - **Objetivo:** Criar estrutura de estado com JSDoc, validação de movimentos, verificação de tubo completo, vitória da fase, Undo e Reset.
  - **Requisitos / Regras:** BR-001 a BR-010, RF-005, RF-006, RF-007.
  - **Dependências:** TASK-001.
  - **Arquivos:** `src/game/state.js`.
  - **Critérios de Aceitação:** Todas as regras BR-001 a BR-009 implementadas em funções puras e tipadas via JSDoc.

- **TASK-004: Catálogo de fases e persistência (`levels.js`)**
  - **Objetivo:** Criar conjunto inicial de fases com dificuldade progressiva (mínimo 10 fases) e persistência do progresso no `localStorage`.
  - **Requisitos / Regras:** RF-008.
  - **Dependências:** TASK-003.
  - **Arquivos:** `src/game/levels.js`.
  - **Critérios de Aceitação:** Fases carregam corretamente, todas são solucionáveis e o índice da fase atual persiste ao recarregar a página.

---

## Fase 03 — Motor de "Juice" (Animações, Áudio e Partículas)

**Objetivo:** Construir os módulos sensoriais de alta fluidez.

### Etapa 03.01 — Física Visual e Feedback Sensorial

- **TASK-005: Motor de animação WAAPI (`animator.js`)**
  - **Objetivo:** Implementar `animateSelect`, `animateDeselect`, `animateTransfer` (arco parabólico + squash & stretch) e `animateInvalidShake` (tremor horizontal sutil).
  - **Requisitos / Regras:** RF-002, RF-003, RNF-001.
  - **Dependências:** TASK-002.
  - **Arquivos:** `src/juice/animator.js`.
  - **Critérios de Aceitação:** Esfera voa em arco entre tubos de qualquer posição sem saltos de layout e executa compressão ao pousar.

- **TASK-006: Sintetizador Web Audio e Háptico (`audio.js`)**
  - **Objetivo:** Criar módulo de áudio procedural para seleção, pouso, erro suave, tubo completo e vitória, integrado ao `navigator.vibrate` e controle de mudo.
  - **Requisitos / Regras:** RF-004, RF-009, RNF-005.
  - **Dependências:** TASK-001.
  - **Arquivos:** `src/juice/audio.js`.
  - **Critérios de Aceitação:** Sons tocam sem atraso após primeiro toque do usuário e respeitam o estado de mudo salvo.

- **TASK-007: Efeito de partículas de conclusão (`particles.js`)**
  - **Objetivo:** Criar explosão leve de partículas brilhantes ao completar um tubo (4 cores iguais) e na vitória da fase.
  - **Requisitos / Regras:** RF-004, RF-005, RNF-001.
  - **Dependências:** TASK-002.
  - **Arquivos:** `src/juice/particles.js`.
  - **Critérios de Aceitação:** Partículas disparam na posição exata do tubo completado e são removidas do DOM após o término da animação.

---

## Fase 04 — Integração, Polimento e Validação Final

**Objetivo:** Conectar lógica, UI e efeitos sensoriais, validando o fluxo completo no Android.

### Etapa 04.01 — Orquestração e Acabamento

- **TASK-008: Orquestração principal (`main.js`) e Modal de Vitória**
  - **Objetivo:** Conectar cliques nos tubos, fila de animação com slot fantasma, botões HUD (Undo, Reset, Som) e transição entre fases.
  - **Requisitos / Regras:** BR-001 a BR-010, RF-001 a RF-009.
  - **Dependências:** TASK-002, TASK-003, TASK-004, TASK-005, TASK-006, TASK-007.
  - **Arquivos:** `src/main.js`, `index.html`, `src/style.css`.
  - **Critérios de Aceitação:** Fluxo completo jogável do início ao fim da fase, sem condições de corrida em toques rápidos e build PWA validado.
