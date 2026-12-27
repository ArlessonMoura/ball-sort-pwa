# PRODUCT_SPEC.md — Especificação do Produto

## 1. Visão Geral e Propósito

O **Ball Sort PWA** é um jogo de quebra-cabeça casual para dispositivos móveis (foco primário em Android via PWA instalável) baseado na mecânica clássica de ordenação de esferas por cor em tubos de ensaio. O diferencial do produto combina **sofisticação sensorial ("juice")** — animações físicas fluidas a 60fps, efeitos visuais de vidro (glassmorphism), feedback tátil (vibração) e áudio procedural responsivo — com uma **curva de progressão baseada em tutorial invisível e geração procedural infinita** com picos ocasionais de desafio extremo (**Nível Ultra**).

## 2. Público-Alvo e Experiência Esperada

- **Perfil:** Jogadores casuais mobile que buscam sessões rápidas, offline, visualmente relaxantes e com longevidade infinita, mas também picos ocasionais de desafio intenso.
- **Experiência:** Sensação indistinguível de um aplicativo nativo Android (tela cheia, sem barras de navegador, sem atraso de toque e com resposta imediata a gestos).

## 3. Entidades do Domínio e Vocabulário

- **Tubo (`Tube`):** Recipiente vertical com capacidade fixa para `4` esferas. Pode estar vazio, parcialmente preenchido ou completo.
- **Esfera (`Ball`):** Peça circular com uma cor definida dentro de uma paleta expandida de pelo menos `12` cores distintas (ex.: `cyan`, `magenta`, `amber`, `emerald`, `violet`, `coral`, mais `6` a `8` cores adicionais de alto contraste a serem formalizadas na `TASK-009` para suportar o Nível Ultra). Apenas a esfera do topo de um tubo pode ser selecionada e movida.
- **Esfera Oculta (*Mystery Mode*):** Esfera cujo valor de cor está mascarado visual e semanticamente enquanto estiver abaixo do topo do tubo. Ela é revelada permanentemente (salvo reversão por Undo) assim que passar a ocupar o topo do tubo.
- **Nível (`Level`):** Estágio macro da progressão do jogador (`1`, `2`, ..., `∞`). Nos Níveis 1 a 10, cada nível agrupa múltiplas partidas (*sub-fases/stages*).
- **Partida / Fase (`Stage` / `Game`):** Configuração inicial de tubos preenchidos e tubos auxiliares vazios que possui pelo menos uma solução válida.
- **Jogada (`Move`):** Transferência válida da esfera do topo de um tubo de origem para o topo de um tubo de destino.
- **Seed (`Seed`):** Semente numérica determinística que identifica uma partida gerada proceduralmente, permitindo reprodução fiel no Reinício (`Reset`) e ao recarregar o aplicativo.
- **Modificadores de Desafio (`Modifiers`):** Regras restritivas aplicadas a partidas do ciclo infinito ou do Nível Ultra:
  - `mystery` (**Bolas Ocultas**): parte das esferas abaixo do topo inicia oculta.
  - `singleEmpty` (**1 Tubo Livre**): apenas `1` tubo vazio de manobra disponível em vez de `2`.
- **Nível Ultra (`Ultra`):** Partida procedural de alta intensidade (hardcore) dosada ocasionalmente no ciclo infinito, combinando `14+` tubos (`12+` cores) com **Bolas Ocultas** e apenas `1` ou `2` tubos vazios de manobra.

## 4. Progressão de Níveis e Curva de Game Design

A progressão do jogo é dividida em quatro faixas bem definidas:

| Faixa | Papel no Game Design | Partidas por Nível | Total / Frequência | Regras e Complexidade |
| :--- | :--- | :---: | :---: | :--- |
| **Níveis 1 a 4** | **Tutorial não explícito** (onboarding intuitivo sem textos intrusivos) | **2 games por nível** | **8 games fixos** | Dificuldade muito baixa (2 a 3 cores, 3 a 5 tubos), ensinando seleção, transferência, uso de tubo livre e planejamento básico. |
| **Níveis 5 a 10** | **Fixação e evolução mental** (*tutorial invisível*) | **3 games por nível** | **18 games fixos** | Evolução gradual de raciocínio espacial (4 a 6 cores, 6 a 8 tubos), consolidando padrões de abertura de espaço e agrupamento. |
| **Níveis 11 e 12** | **Fluxo prazeroso** (entrada no patamar avançado) | **1+ game (transição ao infinito)** | **Base + infinito** | Alta dificuldade sem estresse excessivo e bom tempo por partida. A partir daqui o jogo entra no ciclo procedural infinito. |
| **Ciclo Infinito (13+)** | **Longevidade infinita dosada** | **1 game procedural por nível** | **Infinito** | A cada nova partida: **20%** de chance de **Nível Ultra**; nos **80%** restantes (modo padrão avançado), **40%** de chance de **bolas ocultas** e **40%** de chance de **apenas 1 tubo livre**. |
- **Responsividade Adaptativa (iPhone SE 1ª Gen e superiores):** Suporte garantido a viewports a partir de `320px` de largura sem corte de conteúdo e com dimensionamento proporcional entre tubos e esferas (`ADR-006`).

| **Nível Ultra** | **Hardcore dosado** (pico de desafio e recompensa) | **1 game procedural quando sorteado** | **20% no infinito** | **`14` ou mais tubos** (`12+` cores), **bolas ocultas (*Mystery Mode*)** obrigatórias e apenas **`1` ou `2` tubos vazios** de manobra. |

> **Nota de modelagem sobre probabilidades independentes no Ciclo Infinito:**  
> Nas partidas padrão (80% não-Ultra), aplicando **40%** de chance de bolas ocultas e **40%** de chance de apenas 1 tubo livre de forma **independente**:
> - `36%` sem modificador restritivo (2 tubos vazios, todas visíveis);
> - `24%` somente bolas ocultas (2 tubos vazios);
> - `24%` somente 1 tubo livre (todas visíveis);
> - `16%` ambos os modificadores simultaneamente (bolas ocultas + 1 tubo livre).  
> Caso se deseje exclusão mútua entre os modificadores, registrar a alteração nesta especificação antes da implementação da `TASK-011`.

## 5. Regras de Negócio (BR)

### 5.1. Mecânica Base (Implementada no MVP v1.0)

- **BR-001 (Capacidade do Tubo):** Cada tubo comporta no máximo `4` esferas.
- **BR-002 (Seleção de Origem):** Ao tocar em um tubo não vazio enquanto nenhum tubo está selecionado, a esfera do topo é elevada ("selecionada"). Tocar em um tubo vazio sem seleção prévia não produz efeito.
- **BR-003 (Cancelamento de Seleção):** Tocar novamente no mesmo tubo já selecionado devolve a esfera à sua posição de repouso.
- **BR-004 (Validação de Transferência):** Uma esfera selecionada só pode ser transferida para um tubo de destino se:
  1. O tubo de destino for diferente do tubo de origem;
  2. O tubo de destino tiver menos de `4` esferas;
  3. O tubo de destino estiver vazio **OU** a esfera no topo do tubo de destino for da **mesma cor** da esfera em movimento.
- **BR-005 (Redirecionamento de Seleção):** Se o jogador tocar em um tubo de destino inválido (cheio ou com cor diferente no topo), a esfera atual retorna ao tubo de origem e, caso o tubo tocado não esteja vazio, sua esfera do topo passa a ser a nova selecionada.
- **BR-006 (Conclusão de Tubo):** Um tubo é considerado **completo** quando contém exatamente `4` esferas da mesma cor e todas estão visíveis/reveladas. Tubos completos exibem feedback visual/tátil de conclusão.
- **BR-007 (Condição de Vitória da Fase):** A partida é concluída quando todos os tubos não vazios estiverem completos (4 esferas da mesma cor cada, todas reveladas) e os tubos restantes estiverem totalmente vazios.
- **BR-008 (Desfazer Jogada - Undo):** O jogador pode reverter jogadas realizadas na partida atual em ordem inversa (LIFO), retornando as esferas às posições anteriores sem restrição de cor e restaurando corretamente o estado de visibilidade das esferas afetadas pelo *Mystery Mode*.
- **BR-009 (Reiniciar Fase):** O jogador pode restaurar a configuração inicial exata da partida atual a qualquer momento (incluindo a mesma disposição procedural via `seed` e o mascaramento inicial de bolas ocultas).
- **BR-010 (Bloqueio Durante Animação):** Nenhuma nova interação de seleção ou transferência pode ser processada enquanto uma animação de movimento estiver em curso.

### 5.2. Progressão Estruturada, Geração Procedural e Modos Restritivos (v2.0)

- **BR-011 (Campanha em Faixas — Tutorial Invisível):**
  - Os **Níveis 1 a 4** devem possuir exatamente **2 partidas cada** (totalizando `8` partidas de onboarding).
  - Os **Níveis 5 a 10** devem possuir exatamente **3 partidas cada** (totalizando `18` partidas de fixação e evolução mental).
  - Ao concluir uma partida intermediária do mesmo nível (ex.: Nível 1, partida 1/2), o jogador avança para a próxima partida do mesmo nível (1, 2/2); ao concluir a última partida do nível, avança para o nível seguinte.
- **BR-012 (Ciclo Procedural Infinito pós Níveis 11–12):**
  - Os **Níveis 11 e 12** estabelecem a mecânica principal de alta dificuldade prazerosa (sem estresse excessivo).
  - Uma vez atingido o ciclo procedural infinito, cada nova partida é gerada dinamicamente sem limite de fases, respeitando:
    - **20%** de probabilidade de gerar um **Nível Ultra**;
    - Nas demais partidas (**80%**), **40%** de probabilidade de aplicar **bolas ocultas (*Mystery Mode*)** e **40%** de probabilidade de aplicar **apenas 1 tubo livre**.
- **BR-013 (Bolas Ocultas — *Mystery Mode*):**
  - Em partidas com modificador `mystery`, as esferas abaixo do topo nos tubos inicialmente preenchidos podem iniciar ocultas (a esfera do topo de cada tubo sempre inicia visível para permitir tomada de decisão).
  - Quando uma esfera oculta passa a ocupar o topo do seu tubo (após a esfera acima dela ser movida), ela é **revelada imediatamente** com feedback visual sutil.
  - A cor real de uma esfera oculta nunca deve ser exposta visualmente nem em atributos acessíveis (`aria-label`) enquanto estiver mascarada.
  - Ao executar **Undo (`BR-008`)**, uma esfera que só havia sido revelada em consequência da jogada desfeita volta ao estado oculto, preservando integridade lógica da partida.
- **BR-014 (Restrição de Tubos Livres):**
  - Partidas padrão utilizam normalmente `2` tubos vazios de manobra (exceto os Níveis 1 e 2 de tutorial inicial, que usam `1` tubo vazio).
  - Quando o modificador `singleEmpty` é ativado no ciclo infinito (40% de chance), a partida deve possuir exatamente `1` tubo vazio de manobra.
  - Partidas de **Nível Ultra** devem possuir `1` ou `2` tubos vazios de manobra combinados com `12+` cores (totalizando `14` ou mais tubos).
- **BR-015 (Garantia de Solucionabilidade e Determinismo):**
  - Toda partida (fixa ou gerada proceduralmente, incluindo **Nível Ultra**) **deve ser garantidamente solucionável**.
  - Toda partida procedural deve ser associada a uma `seed` persistida junto ao progresso, garantindo que **Reiniciar (`BR-009`)** e **recarregar o aplicativo (`RF-008`)** restaurem exatamente o mesmo tabuleiro e modificadores.
- **BR-016 (Nível Ultra):**
  - Um **Nível Ultra** deve combinar simultaneamente:
    1. **`14` ou mais tubos** (`12` ou mais cores distintas, `4` esferas por cor);
    2. **Bolas ocultas (*Mystery Mode*)** ativo;
    3. Apenas **`1` ou `2` tubos vazios** de manobra.
  - Deve ser claramente identificado na interface por badge visual (`ULTRA`) sem quebrar o conforto de toque em retrato mobile.
- **BR-017 (Seleção de Nível Inicial):**
  - Ao abrir o aplicativo, o jogador pode escolher diretamente em qual nível iniciar (**Níveis 1–10**, **Nível 11**, **Pro (12)**, **Expert ∞ (13+)** ou partida direta **Ultra**), sem obrigar jogadores experientes a percorrerem os níveis de tutorial.
  - Havendo progresso salvo previamente, a tela inicial também oferece ação destacada para **Continuar** exatamente de onde o jogador parou.
  - Durante a partida, o jogador pode reabrir o seletor tocando no indicador de nível no HUD superior, preservando suas preferências de áudio e vibração.
