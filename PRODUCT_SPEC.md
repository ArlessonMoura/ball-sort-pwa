# PRODUCT_SPEC.md — Especificação do Produto

## 1. Visão Geral e Propósito

O **Ball Sort PWA** é um jogo de quebra-cabeça casual para dispositivos móveis (foco primário em Android via PWA instalável) baseado na mecânica clássica de ordenação de esferas por cor em tubos de ensaio. O diferencial do produto não está na complexidade de sistemas, mas na **sofisticação sensorial ("juice")**: animações físicas fluidas a 60fps, efeitos visuais de vidro (glassmorphism), feedback tátil (vibração) e áudio procedural responsivo.

## 2. Público-Alvo e Experiência Esperada

- **Perfil:** Jogadores casuais mobile que buscam sessões rápidas, offline e visualmente relaxantes/satisfatórias.
- **Experiência:** Sensação indistinguível de um aplicativo nativo Android (tela cheia, sem barras de navegador, sem atraso de toque e com resposta imediata a gestos).

## 3. Entidades do Domínio e Vocabulário

- **Tubo (`Tube`):** Recipiente vertical com capacidade fixa para `4` esferas. Pode estar vazio, parcialmente preenchido ou completo.
- **Esfera (`Ball`):** Peça circular com uma cor definida (`cyan`, `magenta`, `amber`, `emerald`, `violet`, `coral`). Apenas a esfera do topo de um tubo pode ser selecionada e movida.
- **Fase (`Level`):** Configuração inicial de tubos preenchidos e tubos auxiliares vazios que possui pelo menos uma solução válida.
- **Jogada (`Move`):** Transferência válida da esfera do topo de um tubo de origem para o topo de um tubo de destino.

## 4. Regras de Negócio (BR)

- **BR-001 (Capacidade do Tubo):** Cada tubo comporta no máximo `4` esferas.
- **BR-002 (Seleção de Origem):** Ao tocar em um tubo não vazio enquanto nenhum tubo está selecionado, a esfera do topo é elevada ("selecionada"). Tocar em um tubo vazio sem seleção prévia não produz efeito.
- **BR-003 (Cancelamento de Seleção):** Tocar novamente no mesmo tubo já selecionado devolve a esfera à sua posição de repouso.
- **BR-004 (Validação de Transferência):** Uma esfera selecionada só pode ser transferida para um tubo de destino se:
  1. O tubo de destino for diferente do tubo de origem;
  2. O tubo de destino tiver menos de `4` esferas;
  3. O tubo de destino estiver vazio **OU** a esfera no topo do tubo de destino for da **mesma cor** da esfera em movimento.
- **BR-005 (Redirecionamento de Seleção):** Se o jogador tocar em um tubo de destino inválido (cheio ou com cor diferente no topo), a esfera atual retorna ao tubo de origem e, caso o tubo tocado não esteja vazio, sua esfera do topo passa a ser a nova selecionada.
- **BR-006 (Conclusão de Tubo):** Um tubo é considerado **completo** quando contém exatamente `4` esferas da mesma cor. Tubos completos exibem feedback visual/tátil de conclusão.
- **BR-007 (Condição de Vitória da Fase):** A fase é concluída quando todos os tubos não vazios estiverem completos (4 esferas da mesma cor cada) e os tubos restantes estiverem totalmente vazios.
- **BR-008 (Desfazer Jogada - Undo):** O jogador pode reverter jogadas realizadas na fase atual em ordem inversa (LIFO), retornando as esferas às posições anteriores sem restrição de cor.
- **BR-009 (Reiniciar Fase):** O jogador pode restaurar a configuração inicial da fase atual a qualquer momento.
- **BR-010 (Bloqueio Durante Animação):** Nenhuma nova interação de seleção ou transferência pode ser processada enquanto uma animação de movimento estiver em curso.
