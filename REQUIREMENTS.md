# REQUIREMENTS.md — Requisitos do Sistema

## 1. Requisitos Funcionais (RF)

| ID         | Requisito                       | Regra Relacionada      | Critério de Aceitação                                                                                                                                      |
| :--------- | :------------------------------ | :--------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **RF-001** | Renderização do Tabuleiro       | BR-001                 | O tabuleiro exibe todos os tubos da fase atual com suas respectivas esferas empilhadas de baixo para cima (máx. 4).                                        |
| **RF-002** | Seleção e Desseleção de Esfera  | BR-002, BR-003         | Tocar em um tubo válido eleva a esfera do topo; tocar no mesmo tubo a devolve ao repouso com animação suave.                                               |
| **RF-003** | Transferência Animada de Esfera | BR-004, BR-005, BR-010 | Ao tocar em um destino válido, a esfera percorre trajetória parabólica até o destino com _squash & stretch_ no pouso; cliques são ignorados durante o voo. |
| **RF-004** | Feedback de Tubo Completo       | BR-006                 | Ao completar 4 esferas iguais em um tubo, o tubo recebe destaque visual dourado, dispara partículas leves e aciona vibração curta no dispositivo.          |
| **RF-005** | Detecção de Vitória e Avanço    | BR-007                 | Ao completar todos os tubos coloridos, um modal/overlay de vitória é exibido permitindo avançar para a próxima fase.                                       |
| **RF-006** | Histórico e Desfazer (Undo)     | BR-008                 | Botão "Desfazer" reverte o último movimento registrado no histórico e desabilita-se quando o histórico está vazio.                                         |
| **RF-007** | Reinício de Fase                | BR-009                 | Botão "Reiniciar" restaura os tubos ao estado exato do início da fase e limpa o histórico de jogadas.                                                      |
| **RF-008** | Persistência de Progresso       | BR-007                 | O número da fase atual e preferências (som/vibração) são salvos localmente (`localStorage`).                                                               |
| **RF-009** | Áudio Procedural e Tato         | BR-002, BR-003, BR-006 | O sistema sintetiza efeitos sonoros via Web Audio API (seleção, pouso, vitória) e vibração via `navigator.vibrate`, com opção de silenciar.                |

## 2. Requisitos Não Funcionais (RNF)

| ID          | Categoria         | Requisito                          | Critério de Aceitação                                                                                                                                                                                             |
| :---------- | :---------------- | :--------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **RNF-001** | Desempenho        | Taxa de quadros constante          | Animações utilizam exclusivamente propriedades compostas por GPU (`transform`, `opacity`), mantendo 60fps em dispositivos Android intermediários.                                                                 |
| **RNF-002** | PWA / Offline     | Instalação e funcionamento offline | Possui `manifest.json` validado e Service Worker ativo; funciona 100% sem conexão após o primeiro carregamento.                                                                                                   |
| **RNF-003** | UX Mobile Nativa  | Bloqueio de gestos do navegador    | Aplicação roda em `display: standalone`, `orientation: portrait`, sem _pull-to-refresh_ (`overscroll-behavior-y: none`), sem zoom por toque duplo (`touch-action: manipulation`) e respeitando `safe-area-inset`. |
| **RNF-004** | Manutenibilidade  | Tipagem estática via JSDoc         | Todo código JavaScript possui `// @ts-check` e anotações JSDoc válidas sem erros no compilador TypeScript (`tsc --noEmit`).                                                                                       |
| **RNF-005** | Tamanho de Pacote | Leveza extrema                     | Bundle final (HTML + CSS + JS) inferior a 100 KB (gzip), sem uso de engines externas pesadas ou assets de áudio/imagem binários desnecessários.                                                                   |
