// @ts-check

/**
 * @fileoverview Estado central e regras puras de validação do Ball Sort PWA.
 * Suporta paleta expandida (14 cores para Nível Ultra) e mascaramento imutável
 * de esferas ocultas (*Mystery Mode* — ADR-005).
 * Camada isolada: proibido importar ou acessar DOM, `document` ou `window`.
 */

/**
 * Capacidade fixa de esferas por tubo (BR-001).
 * @type {4}
 */
export const TUBE_CAPACITY = 4;

/**
 * Cores válidas das esferas conforme PRODUCT_SPEC.md (6 base + 8 para Ultra/12+ cores).
 * @typedef {(
 *   | 'cyan'
 *   | 'magenta'
 *   | 'amber'
 *   | 'emerald'
 *   | 'violet'
 *   | 'coral'
 *   | 'lime'
 *   | 'cobalt'
 *   | 'crimson'
 *   | 'teal'
 *   | 'rose'
 *   | 'lemon'
 *   | 'silver'
 *   | 'bronze'
 * )} BallColor
 */

/**
 * Lista imutável das cores válidas do domínio (14 cores distintas de alto contraste).
 * @type {readonly BallColor[]}
 */
export const BALL_COLORS = Object.freeze([
  'cyan',
  'magenta',
  'amber',
  'emerald',
  'violet',
  'coral',
  'lime',
  'cobalt',
  'crimson',
  'teal',
  'rose',
  'lemon',
  'silver',
  'bronze',
]);

/**
 * Conjunto interno para validação O(1) de cores.
 * @type {ReadonlySet<string>}
 */
const BALL_COLOR_SET = new Set(BALL_COLORS);

/**
 * Representa um tubo (base no índice 0, topo em `length - 1`).
 * @typedef {readonly BallColor[]} Tube
 */

/**
 * Máscara de visibilidade paralela a um tubo (`true` = esfera oculta).
 * @typedef {readonly boolean[]} TubeHiddenMask
 */

/**
 * Registro imutável de uma jogada válida para histórico/Undo (BR-008, ADR-005).
 * @typedef {{
 *   readonly from: number,
 *   readonly to: number,
 *   readonly color: BallColor,
 *   readonly revealedInSource: boolean,
 * }} Move
 */

/**
 * Estado completo da partida atual.
 * @typedef {{
 *   readonly levelIndex: number,
 *   readonly initialTubes: readonly Tube[],
 *   readonly tubes: readonly Tube[],
 *   readonly initialHiddenMasks: readonly TubeHiddenMask[],
 *   readonly hiddenMasks: readonly TubeHiddenMask[],
 *   readonly selectedTube: number | null,
 *   readonly history: readonly Move[],
 *   readonly isAnimating: boolean,
 *   readonly isWon: boolean,
 * }} GameState
 */

/**
 * Motivo pelo qual uma interação em tubo foi ignorada.
 * @typedef {'animating' | 'won' | 'invalid-index' | 'empty-source'} IgnoreReason
 */

/**
 * Resultado discriminado da avaliação de um toque em um tubo.
 * @typedef {(
 *   | {
 *       readonly type: 'ignored',
 *       readonly state: GameState,
 *       readonly reason: IgnoreReason,
 *     }
 *   | {
 *       readonly type: 'select',
 *       readonly state: GameState,
 *       readonly tubeIndex: number,
 *       readonly color: BallColor,
 *     }
 *   | {
 *       readonly type: 'deselect',
 *       readonly state: GameState,
 *       readonly tubeIndex: number,
 *     }
 *   | {
 *       readonly type: 'redirect',
 *       readonly state: GameState,
 *       readonly from: number,
 *       readonly to: number,
 *       readonly nextSelectedTube: number | null,
 *     }
 *   | {
 *       readonly type: 'move',
 *       readonly state: GameState,
 *       readonly from: number,
 *       readonly to: number,
 *       readonly color: BallColor,
 *       readonly revealedInSource: boolean,
 *       readonly completedTube: number | null,
 *       readonly isWon: boolean,
 *     }
 * )} InteractionResult
 */

/**
 * Clona profundamente uma lista de tubos garantindo imutabilidade.
 * @param {readonly Tube[]} tubes
 * @returns {Tube[]}
 */
function cloneTubes(tubes) {
  return tubes.map((tube) => Object.freeze([...tube]));
}

/**
 * Clona profundamente as máscaras de visibilidade garantindo imutabilidade.
 * @param {readonly TubeHiddenMask[]} masks
 * @returns {TubeHiddenMask[]}
 */
function cloneHiddenMasks(masks) {
  return masks.map((mask) => Object.freeze([...mask]));
}

/**
 * Constrói e valida máscaras de visibilidade iniciais paralelas aos tubos.
 * Garante invariante da BR-013: a esfera do topo de cada tubo sempre inicia visível.
 * @param {readonly (readonly BallColor[])[]} tubes
 * @param {readonly (readonly boolean[])[] | undefined} rawMasks
 * @returns {TubeHiddenMask[]}
 */
function buildInitialHiddenMasks(tubes, rawMasks) {
  if (rawMasks === undefined) {
    return tubes.map((tube) => Object.freeze(tube.map(() => false)));
  }

  if (rawMasks.length !== tubes.length) {
    throw new RangeError(
      `hiddenMasks possui ${rawMasks.length} tubos, mas eram esperados ${tubes.length}.`
    );
  }

  return tubes.map((tube, tubeIdx) => {
    const rawMask = rawMasks[tubeIdx];
    if (!Array.isArray(rawMask) || rawMask.length !== tube.length) {
      throw new RangeError(
        `hiddenMasks[${tubeIdx}] deve ter o mesmo comprimento (${tube.length}) que o tubo correspondente.`
      );
    }

    const normalized = rawMask.map((entry, ballIdx) => {
      if (typeof entry !== 'boolean') {
        throw new TypeError(
          `Valor de visibilidade inválido em hiddenMasks[${tubeIdx}][${ballIdx}]: esperado boolean.`
        );
      }
      // BR-013: a esfera do topo sempre inicia visível.
      return ballIdx === tube.length - 1 ? false : entry;
    });

    return Object.freeze(normalized);
  });
}

/**
 * Verifica se um valor é uma cor de esfera válida do domínio.
 * @param {unknown} value
 * @returns {value is BallColor}
 */
export function isBallColor(value) {
  return typeof value === 'string' && BALL_COLOR_SET.has(value);
}

/**
 * Verifica se o índice aponta para um tubo existente.
 * @param {readonly Tube[]} tubes
 * @param {number} index
 * @returns {boolean}
 */
export function isValidTubeIndex(tubes, index) {
  return Number.isInteger(index) && index >= 0 && index < tubes.length;
}

/**
 * Retorna a esfera do topo de um tubo ou `null` caso esteja vazio.
 * @param {Tube} tube
 * @returns {BallColor | null}
 */
export function getTopBall(tube) {
  return tube.length > 0 ? tube[tube.length - 1] : null;
}

/**
 * Informa se uma esfera específica está oculta pelo *Mystery Mode* (BR-013).
 * @param {GameState} state
 * @param {number} tubeIndex
 * @param {number} ballIndex
 * @returns {boolean}
 */
export function isBallHidden(state, tubeIndex, ballIndex) {
  const mask = state.hiddenMasks[tubeIndex];
  if (!mask || ballIndex < 0 || ballIndex >= mask.length) {
    return false;
  }
  return mask[ballIndex];
}

/**
 * Indica se há alguma esfera atualmente oculta na partida.
 * @param {GameState} state
 * @returns {boolean}
 */
export function hasHiddenBalls(state) {
  for (let i = 0; i < state.hiddenMasks.length; i += 1) {
    const mask = state.hiddenMasks[i];
    for (let j = 0; j < mask.length; j += 1) {
      if (mask[j]) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Verifica se um tubo está completo: 4 esferas da mesma cor e todas visíveis (BR-006).
 * @param {Tube} tube
 * @param {TubeHiddenMask} [hiddenMask]
 * @returns {boolean}
 */
export function isTubeComplete(tube, hiddenMask) {
  if (tube.length !== TUBE_CAPACITY) {
    return false;
  }

  if (hiddenMask) {
    for (let i = 0; i < hiddenMask.length; i += 1) {
      if (hiddenMask[i]) {
        return false;
      }
    }
  }

  const baseColor = tube[0];
  for (let i = 1; i < tube.length; i += 1) {
    if (tube[i] !== baseColor) {
      return false;
    }
  }

  return true;
}

/**
 * Verifica a condição de vitória da fase (BR-007 / RF-005):
 * todos os tubos não vazios estão completos (e revelados) e os demais estão vazios.
 * @param {readonly Tube[]} tubes
 * @param {readonly TubeHiddenMask[]} [hiddenMasks]
 * @returns {boolean}
 */
export function isLevelWon(tubes, hiddenMasks) {
  if (tubes.length === 0) {
    return false;
  }

  let hasFilledTube = false;
  for (let i = 0; i < tubes.length; i += 1) {
    const tube = tubes[i];
    if (tube.length === 0) {
      continue;
    }

    hasFilledTube = true;
    if (!isTubeComplete(tube, hiddenMasks?.[i])) {
      return false;
    }
  }

  return hasFilledTube;
}

/**
 * Valida a transferência da esfera do topo entre `from` e `to` (BR-001, BR-004).
 * @param {readonly Tube[]} tubes
 * @param {number} from
 * @param {number} to
 * @returns {boolean}
 */
export function canMove(tubes, from, to) {
  if (from === to) {
    return false;
  }

  if (!isValidTubeIndex(tubes, from) || !isValidTubeIndex(tubes, to)) {
    return false;
  }

  const source = tubes[from];
  const target = tubes[to];

  if (source.length === 0 || target.length >= TUBE_CAPACITY) {
    return false;
  }

  if (target.length === 0) {
    return true;
  }

  return getTopBall(source) === getTopBall(target);
}

/**
 * Cria o estado inicial imutável de uma fase validando capacidade, cores e
 * máscaras opcionais de *Mystery Mode* (retrocompatível com chamada de 2 argumentos).
 * @param {readonly (readonly BallColor[])[]} initialTubes
 * @param {number} [levelIndex=0]
 * @param {readonly (readonly boolean[])[]} [initialHiddenMasks]
 * @returns {GameState}
 */
export function createInitialState(
  initialTubes,
  levelIndex = 0,
  initialHiddenMasks
) {
  for (let i = 0; i < initialTubes.length; i += 1) {
    const tube = initialTubes[i];
    if (tube.length > TUBE_CAPACITY) {
      throw new RangeError(
        `Tubo ${i} excede a capacidade máxima de ${TUBE_CAPACITY} esferas.`
      );
    }

    for (let j = 0; j < tube.length; j += 1) {
      if (!isBallColor(tube[j])) {
        throw new TypeError(
          `Cor inválida "${String(tube[j])}" encontrada no tubo ${i}, posição ${j}.`
        );
      }
    }
  }

  const frozenInitial = Object.freeze(cloneTubes(initialTubes));
  const frozenTubes = Object.freeze(cloneTubes(frozenInitial));
  const frozenInitialMasks = Object.freeze(
    buildInitialHiddenMasks(initialTubes, initialHiddenMasks)
  );
  const frozenMasks = Object.freeze(cloneHiddenMasks(frozenInitialMasks));

  return Object.freeze({
    levelIndex,
    initialTubes: frozenInitial,
    tubes: frozenTubes,
    initialHiddenMasks: frozenInitialMasks,
    hiddenMasks: frozenMasks,
    selectedTube: null,
    history: Object.freeze([]),
    isAnimating: false,
    isWon: isLevelWon(frozenTubes, frozenMasks),
  });
}

/**
 * Executa uma transferência válida de forma pura, revelando eventual esfera oculta
 * que passe a ocupar o topo do tubo de origem (BR-013, ADR-005).
 * Caso o movimento seja inválido, retorna o estado original inalterado.
 * @param {GameState} state
 * @param {number} from
 * @param {number} to
 * @returns {GameState}
 */
export function applyMove(state, from, to) {
  if (!canMove(state.tubes, from, to)) {
    return state;
  }

  const nextTubes = state.tubes.map((tube) => [...tube]);
  const nextMasks = state.hiddenMasks.map((mask) => [...mask]);

  const movingBall = /** @type {BallColor} */ (nextTubes[from].pop());
  nextMasks[from].pop();

  // Esfera em movimento é sempre visível (BR-013).
  nextTubes[to].push(movingBall);
  nextMasks[to].push(false);

  // Revela automaticamente a nova esfera do topo na origem, se estava oculta.
  let revealedInSource = false;
  const newTopIdx = nextMasks[from].length - 1;
  if (newTopIdx >= 0 && nextMasks[from][newTopIdx]) {
    nextMasks[from][newTopIdx] = false;
    revealedInSource = true;
  }

  const frozenTubes = Object.freeze(
    nextTubes.map((tube) => Object.freeze(tube))
  );
  const frozenMasks = Object.freeze(
    nextMasks.map((mask) => Object.freeze(mask))
  );
  /** @type {Move} */
  const move = Object.freeze({ from, to, color: movingBall, revealedInSource });

  return Object.freeze({
    ...state,
    tubes: frozenTubes,
    hiddenMasks: frozenMasks,
    selectedTube: null,
    history: Object.freeze([...state.history, move]),
    isWon: isLevelWon(frozenTubes, frozenMasks),
  });
}

/**
 * Avalia o toque do jogador em um tubo aplicando BR-002 a BR-007, BR-010 e BR-013
 * sem mutar o estado atual.
 * @param {GameState} state
 * @param {number} tubeIndex
 * @returns {InteractionResult}
 */
export function resolveTubeInteraction(state, tubeIndex) {
  if (state.isAnimating) {
    return Object.freeze({ type: 'ignored', state, reason: 'animating' });
  }

  if (state.isWon) {
    return Object.freeze({ type: 'ignored', state, reason: 'won' });
  }

  if (!isValidTubeIndex(state.tubes, tubeIndex)) {
    return Object.freeze({ type: 'ignored', state, reason: 'invalid-index' });
  }

  const tappedTube = state.tubes[tubeIndex];

  if (state.selectedTube === null) {
    const topBall = getTopBall(tappedTube);
    if (topBall === null) {
      return Object.freeze({ type: 'ignored', state, reason: 'empty-source' });
    }

    const nextState = Object.freeze({
      ...state,
      selectedTube: tubeIndex,
    });
    return Object.freeze({
      type: 'select',
      state: nextState,
      tubeIndex,
      color: topBall,
    });
  }

  const from = state.selectedTube;

  if (from === tubeIndex) {
    const nextState = Object.freeze({
      ...state,
      selectedTube: null,
    });
    return Object.freeze({
      type: 'deselect',
      state: nextState,
      tubeIndex,
    });
  }

  if (canMove(state.tubes, from, tubeIndex)) {
    const color = /** @type {BallColor} */ (getTopBall(state.tubes[from]));
    const nextState = applyMove(state, from, tubeIndex);
    const lastMove = nextState.history[nextState.history.length - 1];
    const completedTube = isTubeComplete(
      nextState.tubes[tubeIndex],
      nextState.hiddenMasks[tubeIndex]
    )
      ? tubeIndex
      : null;

    return Object.freeze({
      type: 'move',
      state: nextState,
      from,
      to: tubeIndex,
      color,
      revealedInSource: lastMove ? lastMove.revealedInSource : false,
      completedTube,
      isWon: nextState.isWon,
    });
  }

  // BR-005: destino inválido retorna seleção atual e seleciona o tubo tocado se não vazio.
  const nextSelectedTube = tappedTube.length > 0 ? tubeIndex : null;
  const nextState = Object.freeze({
    ...state,
    selectedTube: nextSelectedTube,
  });

  return Object.freeze({
    type: 'redirect',
    state: nextState,
    from,
    to: tubeIndex,
    nextSelectedTube,
  });
}

/**
 * Indica se a ação de desfazer (Undo) está disponível no estado atual (BR-008, RF-006).
 * @param {GameState} state
 * @returns {boolean}
 */
export function canUndo(state) {
  return !state.isAnimating && state.history.length > 0;
}

/**
 * Retorna a última jogada registrada no histórico sem removê-la.
 * @param {GameState} state
 * @returns {Move | null}
 */
export function getLastMove(state) {
  return state.history.length > 0
    ? state.history[state.history.length - 1]
    : null;
}

/**
 * Reverte a última jogada em ordem LIFO sem restrição de cor, restaurando também
 * eventual esfera que havia sido revelada na origem (BR-008, BR-013, ADR-005).
 * Caso não haja histórico ou haja animação em curso, retorna o estado atual.
 * @param {GameState} state
 * @returns {GameState}
 */
export function undoMove(state) {
  if (!canUndo(state)) {
    return state;
  }

  const lastMove = state.history[state.history.length - 1];
  const nextTubes = state.tubes.map((tube) => [...tube]);
  const nextMasks = state.hiddenMasks.map((mask) => [...mask]);

  const ball = nextTubes[lastMove.to].pop();
  nextMasks[lastMove.to].pop();

  if (ball === undefined) {
    return state;
  }

  // Se o movimento desfeito revelou o topo da origem, re-oculta antes de devolver a esfera.
  if (lastMove.revealedInSource && nextMasks[lastMove.from].length > 0) {
    nextMasks[lastMove.from][nextMasks[lastMove.from].length - 1] = true;
  }

  nextTubes[lastMove.from].push(ball);
  nextMasks[lastMove.from].push(false);

  const frozenTubes = Object.freeze(
    nextTubes.map((tube) => Object.freeze(tube))
  );
  const frozenMasks = Object.freeze(
    nextMasks.map((mask) => Object.freeze(mask))
  );

  return Object.freeze({
    ...state,
    tubes: frozenTubes,
    hiddenMasks: frozenMasks,
    selectedTube: null,
    history: Object.freeze(state.history.slice(0, -1)),
    isWon: isLevelWon(frozenTubes, frozenMasks),
  });
}

/**
 * Restaura os tubos e máscaras de visibilidade à configuração inicial da partida
 * e limpa o histórico (BR-009, RF-007).
 * @param {GameState} state
 * @returns {GameState}
 */
export function resetLevel(state) {
  const frozenTubes = Object.freeze(cloneTubes(state.initialTubes));
  const frozenMasks = Object.freeze(cloneHiddenMasks(state.initialHiddenMasks));

  return Object.freeze({
    ...state,
    tubes: frozenTubes,
    hiddenMasks: frozenMasks,
    selectedTube: null,
    history: Object.freeze([]),
    isAnimating: false,
    isWon: isLevelWon(frozenTubes, frozenMasks),
  });
}

/**
 * Atualiza a flag de bloqueio durante animações (BR-010).
 * @param {GameState} state
 * @param {boolean} isAnimating
 * @returns {GameState}
 */
export function setAnimating(state, isAnimating) {
  if (state.isAnimating === isAnimating) {
    return state;
  }

  return Object.freeze({
    ...state,
    isAnimating,
  });
}
