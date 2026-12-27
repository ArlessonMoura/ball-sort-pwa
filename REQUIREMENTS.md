# REQUIREMENTS.md — Requisitos do Sistema

## 1. Requisitos Funcionais (RF)

| ID | Requisito | Regra Relacionada | Critério de Aceitação | Status |
| :--- | :--- | :--- | :--- | :---: |
| **RF-001** | Renderização do Tabuleiro | BR-001 | O tabuleiro exibe todos os tubos da partida atual com suas respectivas esferas empilhadas de baixo para cima (máx. 4). | Implementado |
| **RF-002** | Seleção e Desseleção de Esfera | BR-002, BR-003 | Tocar em um tubo válido eleva a esfera do topo; tocar no mesmo tubo a devolve ao repouso com animação suave. | Implementado |
| **RF-003** | Transferência Animada de Esfera | BR-004, BR-005, BR-010 | Ao tocar em um destino válido, a esfera percorre trajetória parabólica até o destino com *squash & stretch* no pouso; cliques são ignorados durante o voo. | Implementado |
| **RF-004** | Feedback de Tubo Completo | BR-006 | Ao completar 4 esferas iguais em um tubo (todas visíveis), o tubo recebe destaque visual dourado, dispara partículas leves e aciona vibração curta no dispositivo. | Implementado |
| **RF-005** | Detecção de Vitória e Avanço | BR-007, BR-011 | Ao completar todos os tubos coloridos, um modal/overlay de vitória é exibido permitindo avançar para a próxima partida/nível. | Implementado (v1.0) / Expandir (v2.0) |
| **RF-006** | Histórico e Desfazer (Undo) | BR-008, BR-013 | Botão "Desfazer" reverte o último movimento registrado no histórico (incluindo estado de visibilidade das esferas ocultas) e desabilita-se quando o histórico está vazio. | Implementado (v1.0) / Expandir (v2.0) |
| **RF-007** | Reinício de Fase | BR-009, BR-015 | Botão "Reiniciar" restaura os tubos ao estado exato do início da partida (mesma `seed` e máscara inicial de bolas ocultas) e limpa o histórico de jogadas. | Implementado (v1.0) / Expandir (v2.0) |
| **RF-008** | Persistência de Progresso | BR-007, BR-011, BR-015 | Nível atual, sub-fase (`stageIndex`), `seed`/modificadores da partida procedural atual e preferências (som/vibração) são salvos localmente (`localStorage`). | Implementado (v1.0) / Expandir (v2.0) |
| **RF-009** | Áudio Procedural e Tato | BR-002, BR-003, BR-006 | O sistema sintetiza efeitos sonoros via Web Audio API (seleção, pouso, vitória) e vibração via `navigator.vibrate`, com opção de silenciar. | Implementado |
| **RF-010** | Campanha Estruturada (Tutorial Invisível) | BR-011 | Níveis 1–4 possuem exatamente 2 partidas cada (8 games no total) e Níveis 5–10 possuem exatamente 3 partidas cada (18 games no total); o HUD indica nível e sub-fase (ex.: `1/2`, `2/3`). | Planejado (`TASK-011`, `TASK-012`) |
| **RF-011** | Geração Procedural Infinita | BR-012, BR-014, BR-015 | A partir dos Níveis 11–12, novas partidas são geradas proceduralmente de forma infinita com `20%` de chance de **Nível Ultra** e, nos `80%` padrão, `40%` de chance de bolas ocultas e `40%` de chance de apenas `1` tubo livre. | Planejado (`TASK-010`, `TASK-011`) |
| **RF-012** | Mecânica de Bolas Ocultas (*Mystery Mode*) | BR-006, BR-008, BR-013 | Esferas mascaradas são exibidas sem revelar a cor (visual + `aria-label`), são reveladas automaticamente ao chegarem ao topo do tubo e têm seu estado restaurado corretamente no Undo/Reset. | Planejado (`TASK-009`, `TASK-012`, `TASK-013`) |
| **RF-013** | Modo Ultra (`14+` Tubos / `12+` Cores) | BR-014, BR-016 | Partidas Ultra exibem `14` ou mais tubos (`12+` cores distintas), bolas ocultas ativas, `1` ou `2` tubos vazios de manobra, badge `ULTRA` no HUD e layout adaptativo em retrato sem scroll. | Planejado (`TASK-009`, `TASK-010`, `TASK-012`) |
| **RF-014** | Solucionabilidade e Determinismo por Seed | BR-015 | Toda partida procedural gerada (padrão ou Ultra) parte de algoritmo comprovadamente solucionável e reproduz exatamente o mesmo tabuleiro quando recarregada com a mesma `seed`. | Implementado |
| **RF-015** | Seletor de Nível Inicial | BR-017 | Na abertura do app (e acessível via HUD durante o jogo), exibe seletor com Níveis 1–11, Pro (12), Expert ∞ e Ultra, além de botão "Continuar" quando houver progresso salvo, preservando preferências de áudio/háptico. | Implementado (`TASK-014`) |

## 2. Requisitos Não Funcionais (RNF)

| ID | Categoria | Requisito | Critério de Aceitação | Status |
| :--- | :--- | :--- | :--- | :---: |
| **RNF-001** | Desempenho | Taxa de quadros constante | Animações utilizam exclusivamente propriedades compostas por GPU (`transform`, `opacity`), mantendo 60fps em dispositivos Android intermediários (incluindo tabuleiros Ultra de 14+ tubos). | Implementado (v1.0) / Validar em Ultra |
| **RNF-002** | PWA / Offline | Instalação e funcionamento offline | Possui `manifest.webmanifest` validado e Service Worker ativo; funciona 100% sem conexão após o primeiro carregamento. | Implementado |
| **RNF-008** | Responsividade | Suporte a telas a partir de 320px | O layout ajusta-se dinamicamente (incluindo iPhone SE de 1ª geração), dimensionando proporcionalmente tubos e esferas (`--ball-size`, gaps e margens) sem corte de conteúdo em retrato. | Implementado |

| **RNF-003** | UX Mobile Nativa | Bloqueio de gestos e densidade adaptativa | Roda em `display: standalone`, `orientation: portrait`, sem *pull-to-refresh* (`overscroll-behavior-y: none`), sem zoom por toque duplo (`touch-action: manipulation`), respeitando `safe-area-inset` e acomodando até 14+ tubos sem scroll. | Implementado (v1.0) / Expandir (v2.0) |
| **RNF-004** | Manutenibilidade | Tipagem estática via JSDoc | Todo código JavaScript possui `// @ts-check` e anotações JSDoc válidas sem erros no compilador TypeScript (`tsc --noEmit`). | Implementado |
| **RNF-005** | Tamanho de Pacote | Leveza extrema | Bundle final (HTML + CSS + JS) inferior a 100 KB (gzip), sem uso de engines externas pesadas ou assets de áudio/imagem binários desnecessários. | Implementado (12.14 kB gzip) |
| **RNF-006** | Desempenho Procedural | Geração sem travamento | A geração procedural determinística de qualquer partida (incluindo Nível Ultra com 14+ tubos) deve concluir em `< 100 ms` na thread principal, sem bloquear a UI. | Planejado (`TASK-010`) |
| **RNF-007** | Acessibilidade Visual | Contraste das 12+ cores | As `12+` cores de esferas devem possuir diferenciação clara de matiz/luminosidade no fundo escuro e esferas ocultas não podem vazar sua cor em `aria-label`. | Planejado (`TASK-009`, `TASK-012`) |
