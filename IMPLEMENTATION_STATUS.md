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
- **Última tarefa concluída:** Novas artes 3D e ícones PNG multiplataforma PWA (Android, iOS, PC e Open Graph) (`public/icons/*`, `vite.config.js`, `index.html`)
- **Tarefa atual:** Nenhuma (todas as melhorias concluídas)

## Tarefas Concluídas

- [x] TASK-001 a TASK-013 — Infraestrutura, Motor Lógico, Juice, Partículas, Geração Procedural e Orquestração v2.0
- [x] TASK-v2.1 — Refinamento da Paleta de Alto Contraste, Nível 12 (Pro com 35 games), Nível 13 (Expert Infinito Padrão com 70% 1-Empty / 30% Mystery) e Nível Ultra Procedural (20%).
- [x] TASK-Metadata-OG — Configuração de metadados Open Graph, Twitter Cards e link canônico.
- [x] TASK-Visual-Juice — Paleta Neon / Elétrica de Altíssimo Contraste e desaceleração graciosa da trajetória parabólica das esferas.
- [x] TASK-014 — Seletor de nível inicial na abertura do app e via botão de nível no HUD (`BR-017`, `RF-015`).
- [x] Fix Pro Mystery Ball — Geração real de `hiddenMasks` via `buildMysteryMasks` nas sub-fases com *Mystery Ball* do Nível 12 (`BR-013`, `RF-012`).
- [x] Fix Responsividade Total (100% proporcional) — Eliminados valores fixos em `px` de layout/sizing em `style.css` (`clamp`, `rem`, `em`, `%`, `dvh`, `vw`, `calc(var(--ball-size) * ...)`), `fitBoardToStage()` em frações puras, e deslocamentos/partículas escalados proporcionalmente.
- [x] Fix Quebra Subpixel em Breakpoints (`378×616`) — Substituído `flex-wrap: wrap` + `max-width` por fileiras explícitas `.board-row` (`flex-wrap: nowrap`) e cálculo de pior caso para bordas (`2px`) em `fitBoardToStage()`.
- [x] Paleta 14 Cores Aprovada (`RNF-007`) — Aplicada a nova seleção de 14 cores distintas (com tons `Oliva`, `Azul`, `Vermelho`, `Azure`, `Rosa Pastel`, `Ouro`, `Branco` e `Menta`) preservando os identificadores do domínio.
- [x] Artes 3D e PWA Multiplataforma (Android / iOS / PC / OG) — Novos ícones PNG (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`), novo favicon `icon.svg` e novo `og-image.png` (`1200×630`, excluído do precache offline).

## Arquivos Criados / Atualizados

- `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-maskable-512.png`, `public/icons/apple-touch-icon.png`, `public/icons/icon.svg`, `public/icons/og-image.png` *(removido `og-image.svg`)*
- `vite.config.js` *(manifest com PNGs `any`/`maskable` + `globIgnores: ['**/og-image.png']`)*
- `index.html` *(`apple-touch-icon.png`, favicon PNG `192×192`, `og:image`/`twitter:image` em PNG)*
- `DEVELOPMENT_LOG.md`
- `IMPLEMENTATION_STATUS.md`

## Validação

- Varredura exaustiva em Node: **`51.352` combinações `(w, h, n)`** (`w = 280..540`, `h = 380..920`, `n = 3..16`) — **ZERO overflow** (`304×616` e `378×616` ambos `3×5` com `ball=31.1px`).
- `npx tsc -p jsconfig.json --noEmit`: aprovado sem erros (0 erros).
- `npm run build`: aprovado (`dist/` com `manifest.webmanifest`, `sw.js`, 9 entradas / 77.76 KiB; total HTML+CSS+JS = **19.38 kB gzip**, abaixo de `100 KB gzip` da `RNF-005`).

## HANDOFF — Ponto de Retomada

**Próxima ação concreta:**
Projeto **v2.2 concluído e validado**. Pronto para teste manual no navegador / dispositivo Android (`npm run preview`) verificando a abertura do seletor inicial, retomada via "Continuar", troca de nível pelo HUD e início direto em **Pro**, **Expert ∞** e **Ultra**.

## Decisões / Confirmações Pendentes

Nenhuma.

## Bloqueios

Nenhum.
