<div align="center">

[![English](https://shields.io🇺🇸_English-Read_below-0f111a?style=for-the-badge)](#-english)
[![Português](https://shields.io🇧🇷_Português-Ler_abaixo-0f111a?style=for-the-badge)](#-português-br)

</div>

---

# 🇺🇸 English

# Ball Sort Puzzle PWA — AI-Governed Engineering Benchmark

A lightweight, 60fps offline-first **Ball Sort Puzzle** Progressive Web App built to validate a deterministic, documentation-driven development methodology (`DOCUMENTATION_STANDARD.md`) for AI-assisted software engineering.

## About the Methodology

Conceived from real-world engineering needs, this governance structure crystallizes a practical workflow designed to harness the **rapid, high-throughput code generation enabled by modern AI** without sacrificing **human supervision, architectural clarity, or granular control** over both the AI agents and every line of code.

While born from personal engineering preferences, the framework is intentionally **didactic, lightweight, and human-friendly**—accessible to developers across all experience levels. Conceptually, it pays tribute to the iterative discipline and continuous validation of **Extreme Programming (XP)** alongside the structured traceability and artifact rigor of the **Rational Unified Process (RUP)**.

Rather than replacing hands-on programming, this workflow is built for **agentic IDEs** where the developer retains full access to traditional software engineering tools and enjoys reviewing, refining, and approving every change **diff by diff**—keeping complete ownership and craft over the codebase.

## Methodology Highlights

- **Agent-Agnostic Continuity:** All product rules (`PRODUCT_SPEC.md`), requirements (`REQUIREMENTS.md`), architecture (`ARCHITECTURE.md`), and execution state (`IMPLEMENTATION_STATUS.md`) live in the repository, enabling seamless handoffs across AI models and IDEs without context loss.
- **Strict Traceability:** Every feature maps end-to-end via `BR-* → RF-* → TASK-*`.
- **Zero-Framework Architecture:** Built with **Vite + Vanilla ES2022 + JSDoc (`// @ts-check`) + Web Animations API (WAAPI) + Web Audio API + `vite-plugin-pwa`** for instant mobile load times and hardware-accelerated physics.

## What This Project Effectively Tests in My Methodology

- **Layer isolation compliance:** Verifies whether the agent respects `AGENTS.md` by keeping `src/game/state.js` 100% pure (zero DOM references) while isolating GPU animations in `src/juice/animator.js`.
- **Cross-agent handoff continuity:** Lets you switch mid-build—for example, running `TASK-002` to `TASK-004` in **Antigravity (VS Code)** and `TASK-005` to `TASK-008` in **Google AI Studio** or **Claude**—relying solely on `IMPLEMENTATION_STATUS.md` (`HANDOFF`) rather than chat history.
- **Traceability & verification discipline:** Enforces that no task is marked done until `npm run typecheck` (`tsc -p jsconfig.json --noEmit`) and `npm run build` pass, and `DEVELOPMENT_LOG.md` reflects the exact changes.

## Commands

- `npm install` — Install dependencies
- `npm run dev` — Start local development server
- `npm run typecheck` — Run strict JSDoc static type checking (`tsc -p jsconfig.json --noEmit`)
- `npm run build` — Generate production bundle and PWA Service Worker

---

# 🇧🇷 Português (BR)

# Ball Sort Puzzle PWA — Benchmark de Engenharia Governada por IA

Um Progressive Web App (PWA) leve de **Ball Sort Puzzle**, fluido a 60fps e _offline-first_, construído para validar uma metodologia determinística e orientada a documentação (`DOCUMENTATION_STANDARD.md`) aplicada à engenharia de software assistida por Inteligência Artificial.

## Sobre a Metodologia

Concebida a partir de necessidades reais de desenvolvimento, esta estrutura de governança cristaliza um fluxo prático criado para aproveitar o **ritmo acelerado de produção que as IAs modernas proporcionam** sem abrir mão da **supervisão humana, da clareza arquitetural e do controle rigoroso** tanto sobre os agentes quanto sobre cada bloco de código.

Embora nasça de preferências próprias de engenharia, o método é intencionalmente **simples, didático e _human-friendly_** — podendo ser adotado facilmente por desenvolvedores de diferentes níveis de experiência. Conceitualmente, sua forma de pensar presta tributo à disciplina iterativa e validação contínua do **Extreme Programming (XP)** aliadas à rastreabilidade estruturada e ao rigor de artefatos do **Rational Unified Process (RUP)**.

Mais do que automatizar código às cegas, este fluxo foi pensado para **IDEs agênticas** onde o desenvolvedor mantém à mão todas as ferramentas clássicas da engenharia de software e tem o prazer de inspecionar, ajustar e aprovar cada alteração **diff por diff**, preservando autoria e domínio total sobre o projeto.

## Destaques da Metodologia

- **Continuidade Agnóstica de Agente:** Todas as regras de negócio (`PRODUCT_SPEC.md`), requisitos (`REQUIREMENTS.md`), arquitetura (`ARCHITECTURE.md`) e estado de execução (`IMPLEMENTATION_STATUS.md`) residem no próprio repositório, permitindo alternar entre modelos e IDEs de IA sem perda de contexto.
- **Rastreabilidade Estrita:** Cada funcionalidade é mapeada de ponta a ponta por meio de identificadores `BR-* → RF-* → TASK-*`.
- **Arquitetura Zero-Framework:** Desenvolvido com **Vite + Vanilla ES2022 + JSDoc (`// @ts-check`) + Web Animations API (WAAPI) + Web Audio API + `vite-plugin-pwa`** para carregamento instantâneo em dispositivos móveis e física acelerada por hardware.

## O que Este Projeto Testa Efetivamente na Minha Metodologia

- **Conformidade de isolamento entre camadas:** Verifica se o agente respeita o `AGENTS.md` ao manter `src/game/state.js` 100% puro (zero referências ao DOM), isolando as animações em GPU dentro de `src/juice/animator.js`.
- **Continuidade de handoff entre agentes:** Permite trocar de ferramenta no meio da construção — por exemplo, executando da `TASK-002` à `TASK-004` no **Antigravity (VS Code)** e da `TASK-005` à `TASK-008` no **Google AI Studio** ou **Claude** — apoiando-se exclusivamente no bloco `HANDOFF` do `IMPLEMENTATION_STATUS.md`, sem depender do histórico de chat.
- **Disciplina de rastreabilidade e verificação:** Garante que nenhuma tarefa seja marcada como concluída antes que `npm run typecheck` (`tsc -p jsconfig.json --noEmit`) e `npm run build` passem sem erros, e que o `DEVELOPMENT_LOG.md` registre exatamente o que foi alterado.

## Comandos

- `npm install` — Instalar dependências
- `npm run dev` — Iniciar servidor local de desenvolvimento
- `npm run typecheck` — Executar checagem estática de tipos JSDoc (`tsc -p jsconfig.json --noEmit`)
- `npm run build` — Gerar pacote de produção e Service Worker do PWA
