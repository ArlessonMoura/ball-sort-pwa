// @ts-check

/**
 * @fileoverview Gerador procedural determinístico de fases via embaralhamento
 * reverso controlado (`ADR-004`, `BR-012` a `BR-016`, `RNF-006`).
 * Camada isolada: proibido importar ou acessar DOM, `document`, `window` ou `localStorage`.
 */

import {
  BALL_COLORS,
  TUBE_CAPACITY,
  canMove,
  isLevelWon,
  isTubeComplete,
} from './state.js';

/**
 * @typedef {import('./state.js').BallColor} BallColor
 * @typedef {import('./state.js').Tube} Tube
 * @typedef {import('./state.js').TubeHiddenMask} TubeHiddenMask
 */

/**
 * Modo de geração procedural.
 * @typedef {'standard' | 'ultra'} GeneratedMode
 */

/**
 * Opções para `generateLevel`.
 * @typedef {{
 *   readonly seed: number,
 *   readonly mode?: GeneratedMode,
 *   readonly numColors?: number,
 *   readonly emptyTubes?: 1 | 2,
 *   readonly mystery?: boolean,
 *   readonly singleEmpty?: boolean,
 * }} GenerateLevelOptions
 */

/**
 * Resultado completo e imutável de uma fase gerada proceduralmente.
 * @typedef {{
 *   readonly seed: number,
 *   readonly mode: GeneratedMode,
 *   readonly numColors: number,
 *   readonly emptyTubes: 1 | 2,
 *   readonly mystery: boolean,
 *   readonly singleEmpty: boolean,
 *   readonly tubes: readonly Tube[],
 *   readonly hiddenMasks: readonly TubeHiddenMask[],
 * }} GeneratedLevel
 */

/**
 * Cria um gerador pseudoaleatório determinístico (`mulberry32`).
 * @param {number} seed
 * @returns {() => number}
 */
export function createSeededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Embaralha uma cópia de array usando Fisher-Yates com PRNG semeado.
 * @template T
 * @param {readonly T[]} items
 * @param {() => number} rng
 * @returns {T[]}
 */
function shuffleWithRng(items, rng) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Verifica se o movimento reverso `from -> to` é exatamente o inverso de um
 * movimento válido no jogo real (`BR-004`, `ADR-004`).
 * @param {readonly (readonly BallColor[])[]} tubes
 * @param {number} from
 * @param {number} to
 * @returns {boolean}
 */
export function isReverseLegalMove(tubes, from, to) {
  if (from === to) {
    return false;
  }

  const src = tubes[from];
  const dst = tubes[to];
  if (!src || !dst || src.length === 0 || dst.length >= TUBE_CAPACITY) {
    return false;
  }

  if (src.length === 1) {
    return true;
  }

  return src[src.length - 1] === src[src.length - 2];
}

/**
 * Calcula o tamanho do bloco contíguo da mesma cor no topo do tubo.
 * @param {readonly BallColor[]} tube
 * @returns {number}
 */
function getTopRunLength(tube) {
  if (tube.length === 0) {
    return 0;
  }

  const top = tube[tube.length - 1];
  let count = 1;
  for (let i = tube.length - 2; i >= 0; i -= 1) {
    if (tube[i] !== top) {
      break;
    }
    count += 1;
  }
  return count;
}

/**
 * Mede o grau de mistura do tabuleiro (transições de cor entre esferas adjacentes).
 * @param {readonly (readonly BallColor[])[]} tubes
 * @returns {number}
 */
function measureTransitions(tubes) {
  let transitions = 0;
  let filled = 0;

  for (const tube of tubes) {
    if (tube.length === 0) {
      continue;
    }
    filled += 1;
    for (let i = 1; i < tube.length; i += 1) {
      if (tube[i] !== tube[i - 1]) {
        transitions += 1;
      }
    }
  }

  return filled > 0 ? transitions / filled : 0;
}

/**
 * Valida a pilha reversa reproduzindo os movimentos para frente com `canMove`.
 * @param {readonly (readonly BallColor[])[]} tubes
 * @param {readonly (readonly [number, number])[]} reverseStack
 * @returns {boolean}
 */
function verifyForwardSolution(tubes, reverseStack) {
  const replay = tubes.map((tube) => [...tube]);
  for (let i = reverseStack.length - 1; i >= 0; i -= 1) {
    const [from, to] = reverseStack[i];
    if (!canMove(replay, from, to)) {
      return false;
    }
    const ball = /** @type {BallColor} */ (replay[from].pop());
    replay[to].push(ball);
  }
  return isLevelWon(replay);
}

/**
 * Executa uma tentativa de geração via embaralhamento reverso controlado.
 * @param {readonly BallColor[]} selectedColors
 * @param {1 | 2} emptyTubes
 * @param {number} attemptSeed
 * @param {number} minTransitions
 * @param {number} scrambleSteps
 * @returns {Tube[] | null}
 */
function attemptReverseGeneration(
  selectedColors,
  emptyTubes,
  attemptSeed,
  minTransitions,
  scrambleSteps
) {
  const rng = createSeededRng(attemptSeed);
  /** @type {BallColor[][]} */
  const tubes = selectedColors.map((color) => [color, color, color, color]);
  for (let i = 0; i < emptyTubes; i += 1) {
    tubes.push([]);
  }

  /** @type {[number, number][]} */
  const reverseStack = [];
  let prevFrom = -1;
  let prevTo = -1;

  for (let step = 0; step < scrambleSteps; step += 1) {
    /** @type {{ i: number, j: number, weight: number }[]} */
    const candidates = [];

    for (let i = 0; i < tubes.length; i += 1) {
      const src = tubes[i];
      if (src.length === 0) {
        continue;
      }
      const runLen = getTopRunLength(src);
      const srcTop = src[src.length - 1];

      for (let j = 0; j < tubes.length; j += 1) {
        if (!isReverseLegalMove(tubes, i, j)) {
          continue;
        }
        if (i === prevTo && j === prevFrom) {
          continue;
        }

        const dst = tubes[j];
        let weight = 1;
        if (dst.length > 0 && dst[dst.length - 1] !== srcTop) {
          weight = 7 + runLen * 2;
        } else if (dst.length === 0 && src.length > 1) {
          weight = 3 + runLen;
        }

        candidates.push({ i, j, weight });
      }
    }

    if (candidates.length === 0) {
      break;
    }

    let totalWeight = 0;
    for (const candidate of candidates) {
      totalWeight += candidate.weight;
    }

    let pickPoint = rng() * totalWeight;
    let chosen = candidates[candidates.length - 1];
    for (const candidate of candidates) {
      pickPoint -= candidate.weight;
      if (pickPoint <= 0) {
        chosen = candidate;
        break;
      }
    }

    const ball = /** @type {BallColor} */ (tubes[chosen.i].pop());
    tubes[chosen.j].push(ball);
    reverseStack.push([chosen.j, chosen.i]);
    prevFrom = chosen.i;
    prevTo = chosen.j;
  }

  // Normaliza para terminar com exatamente `emptyTubes` tubos vazios e demais cheios.
  for (let guard = 0; guard < tubes.length * TUBE_CAPACITY * 2; guard += 1) {
    let emptyCount = 0;
    for (const tube of tubes) {
      if (tube.length === 0) {
        emptyCount += 1;
      }
    }
    if (emptyCount >= emptyTubes) {
      break;
    }

    /** @type {{ i: number, j: number, score: number }[]} */
    const drainMoves = [];
    for (let i = 0; i < tubes.length; i += 1) {
      if (tubes[i].length === 0) {
        continue;
      }
      for (let j = 0; j < tubes.length; j += 1) {
        if (tubes[j].length === 0 || !isReverseLegalMove(tubes, i, j)) {
          continue;
        }
        const score = (TUBE_CAPACITY - tubes[i].length) * 10 + tubes[j].length;
        drainMoves.push({ i, j, score });
      }
    }

    if (drainMoves.length === 0) {
      return null;
    }

    drainMoves.sort((a, b) => b.score - a.score);
    const chosen = drainMoves[0];
    const ball = /** @type {BallColor} */ (tubes[chosen.i].pop());
    tubes[chosen.j].push(ball);
    reverseStack.push([chosen.j, chosen.i]);
  }

  let finalEmpty = 0;
  for (const tube of tubes) {
    if (tube.length === 0) {
      finalEmpty += 1;
    } else if (tube.length !== TUBE_CAPACITY || isTubeComplete(tube)) {
      return null;
    }
  }

  if (finalEmpty !== emptyTubes) {
    return null;
  }

  if (measureTransitions(tubes) < minTransitions) {
    return null;
  }

  if (!verifyForwardSolution(tubes, reverseStack)) {
    return null;
  }

  // Reordena tubos preenchidos mantendo os vazios agrupados no final.
  const filled = shuffleWithRng(
    tubes.filter((tube) => tube.length > 0),
    rng
  );
  /** @type {Tube[]} */
  const result = filled.map((tube) => Object.freeze([...tube]));
  for (let i = 0; i < emptyTubes; i += 1) {
    result.push(Object.freeze([]));
  }
  return result;
}

/**
 * Constrói máscaras de visibilidade para *Mystery Mode* (`BR-013`).
 * A esfera do topo de cada tubo sempre inicia visível (`false`).
 * @param {readonly Tube[]} tubes
 * @param {() => number} rng
 * @param {boolean} enabled
 * @param {GeneratedMode} mode
 * @returns {TubeHiddenMask[]}
 */
export function buildMysteryMasks(tubes, rng, enabled, mode) {
  if (!enabled) {
    return tubes.map((tube) => Object.freeze(tube.map(() => false)));
  }

  const hideChance = mode === 'ultra' ? 0.85 : 0.7;

  return tubes.map((tube) => {
    if (tube.length === 0) {
      return Object.freeze([]);
    }

    const mask = tube.map((_, idx) => {
      // BR-013: topo sempre visível.
      if (idx === tube.length - 1) {
        return false;
      }
      return rng() < hideChance;
    });

    // Garante pelo menos 1 esfera oculta em tubos preenchidos para preservar o desafio.
    const hasAnyHidden = mask.some(Boolean);
    if (!hasAnyHidden && tube.length > 1) {
      mask[0] = true;
    }

    return Object.freeze(mask);
  });
}

/**
 * Gera uma fase procedural determinística e garantidamente solucionável (`ADR-004`).
 * @param {GenerateLevelOptions} options
 * @returns {GeneratedLevel}
 */
export function generateLevel(options) {
  const seed = options.seed >>> 0;
  const rng = createSeededRng(seed);
  /** @type {GeneratedMode} */
  const mode = options.mode === 'ultra' ? 'ultra' : 'standard';

  /** @type {1 | 2} */
  let emptyTubes;
  if (mode === 'ultra') {
    if (options.emptyTubes === 1 || options.emptyTubes === 2) {
      emptyTubes = options.emptyTubes;
    } else if (options.singleEmpty === true) {
      emptyTubes = 1;
    } else {
      emptyTubes = rng() < 0.5 ? 1 : 2;
    }
  } else if (options.singleEmpty === true || options.emptyTubes === 1) {
    emptyTubes = 1;
  } else {
    emptyTubes = 2;
  }

  let numColors;
  if (mode === 'ultra') {
    // BR-016: Ultra exige 12+ cores e 14+ tubos totais.
    const minColors = Math.max(12, 14 - emptyTubes);
    const maxColors = BALL_COLORS.length;
    if (
      typeof options.numColors === 'number' &&
      Number.isFinite(options.numColors)
    ) {
      numColors = Math.min(
        maxColors,
        Math.max(minColors, Math.trunc(options.numColors))
      );
    } else {
      const span = maxColors - minColors + 1;
      numColors = minColors + Math.floor(rng() * span);
    }
  } else if (
    typeof options.numColors === 'number' &&
    Number.isFinite(options.numColors)
  ) {
    numColors = Math.min(
      BALL_COLORS.length,
      Math.max(2, Math.trunc(options.numColors))
    );
  } else {
    // Faixa prazerosa pós-Nível 12: 6 a 8 cores.
    numColors = 6 + Math.floor(rng() * 3);
  }

  const mystery = mode === 'ultra' ? true : Boolean(options.mystery);
  const singleEmpty = emptyTubes === 1;

  const selectedColors = shuffleWithRng(BALL_COLORS, rng).slice(0, numColors);
  const scrambleSteps = numColors * (mode === 'ultra' ? 28 : 26);

  /** @type {Tube[] | null} */
  let tubes = null;

  // Tenta atingir mistura alta primeiro e relaxa o limiar apenas se necessário.
  const thresholds = [1.4, 1.0, 0.5];
  for (const minTransitions of thresholds) {
    for (let attempt = 0; attempt < 25; attempt += 1) {
      const attemptSeed = (seed + Math.imul(attempt + 1, 2654435761)) >>> 0;
      const candidate = attemptReverseGeneration(
        selectedColors,
        emptyTubes,
        attemptSeed,
        minTransitions,
        scrambleSteps
      );
      if (candidate) {
        tubes = candidate;
        break;
      }
    }
    if (tubes) {
      break;
    }
  }

  if (!tubes) {
    throw new Error(
      `Falha ao gerar fase procedural válida para seed=${seed}, mode=${mode}.`
    );
  }

  const frozenTubes = Object.freeze(tubes);
  const frozenMasks = Object.freeze(
    buildMysteryMasks(frozenTubes, rng, mystery, mode)
  );

  return Object.freeze({
    seed,
    mode,
    numColors,
    emptyTubes,
    mystery,
    singleEmpty,
    tubes: frozenTubes,
    hiddenMasks: frozenMasks,
  });
}

/**
 * Atalho para gerar uma partida padrão do ciclo infinito (`BR-012`).
 * @param {number} seed
 * @param {{ readonly numColors?: number, readonly mystery?: boolean, readonly singleEmpty?: boolean }} [options]
 * @returns {GeneratedLevel}
 */
export function generateStandardInfiniteLevel(seed, options = {}) {
  return generateLevel({
    seed,
    mode: 'standard',
    numColors: options.numColors,
    mystery: options.mystery,
    singleEmpty: options.singleEmpty,
  });
}

/**
 * Atalho para gerar uma partida de **Nível Ultra** (`BR-016`):
 * `14+` tubos, `12+` cores, bolas ocultas obrigatórias e `1` ou `2` tubos vazios.
 * @param {number} seed
 * @param {{ readonly numColors?: number, readonly emptyTubes?: 1 | 2 }} [options]
 * @returns {GeneratedLevel}
 */
export function generateUltraLevel(seed, options = {}) {
  return generateLevel({
    seed,
    mode: 'ultra',
    numColors: options.numColors,
    emptyTubes: options.emptyTubes,
    mystery: true,
  });
}
