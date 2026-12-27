// @ts-check

/**
 * @fileoverview Campanha estruturada v2.0 (tutorial invisível nos Níveis 1–10,
 * transição nos Níveis 11–12), ciclo procedural infinito com **Nível Ultra** e
 * persistência expandida no `localStorage` (`RF-008`, `RF-010`, `RF-011`, `RF-014`).
 * Sem acesso a DOM, `document` ou `window`.
 */

import { BALL_COLORS, TUBE_CAPACITY, isBallColor } from './state.js';
import {
  buildMysteryMasks,
  createSeededRng,
  generateStandardInfiniteLevel,
  generateUltraLevel,
} from './generator.js';

/**
 * @typedef {import('./state.js').BallColor} BallColor
 * @typedef {import('./state.js').Tube} Tube
 * @typedef {import('./state.js').TubeHiddenMask} TubeHiddenMask
 * @typedef {import('./generator.js').GeneratedMode} GeneratedMode
 */

/**
 * Definição imutável de uma fase fixa (retrocompatível com v1.0).
 * @typedef {{
 *   readonly id: number,
 *   readonly tubes: readonly Tube[],
 * }} LevelDefinition
 */

/**
 * Sorteio de modificadores para uma partida do ciclo procedural infinito (`BR-012`).
 * @typedef {{
 *   readonly seed: number,
 *   readonly mode: GeneratedMode,
 *   readonly mystery: boolean,
 *   readonly singleEmpty: boolean,
 * }} InfiniteRoll
 */

/**
 * Descritor completo de qualquer partida (fixa ou procedural) pronto para o `main.js`.
 * @typedef {{
 *   readonly levelIndex: number,
 *   readonly levelNumber: number,
 *   readonly stageIndex: number,
 *   readonly stageCount: number,
 *   readonly isProcedural: boolean,
 *   readonly seed: number | null,
 *   readonly mode: GeneratedMode,
 *   readonly mystery: boolean,
 *   readonly singleEmpty: boolean,
 *   readonly tubes: readonly Tube[],
 *   readonly hiddenMasks: readonly TubeHiddenMask[],
 * }} StageDescriptor
 */

/**
 * Progresso e preferências persistidas localmente (v2.0 — `RF-008`).
 * @typedef {{
 *   readonly version: 2,
 *   readonly levelIndex: number,
 *   readonly stageIndex: number,
 *   readonly seed: number | null,
 *   readonly mode: GeneratedMode,
 *   readonly mystery: boolean,
 *   readonly singleEmpty: boolean,
 *   readonly soundEnabled: boolean,
 *   readonly hapticsEnabled: boolean,
 * }} PlayerProgress
 */

/**
 * Atualização parcial de preferências de áudio/háptico.
 * @typedef {{
 *   readonly soundEnabled?: boolean,
 *   readonly hapticsEnabled?: boolean,
 * }} AudioPreferencesPatch
 */

/**
 * Chave versionada atual (v2) e chave legada (v1) para migração segura.
 * @type {string}
 */
export const STORAGE_KEY = 'ball-sort-pwa:progress:v2';

/** @type {string} */
export const LEGACY_STORAGE_KEY_V1 = 'ball-sort-pwa:progress:v1';

/**
 * Probabilidades oficiais do ciclo procedural infinito (`BR-012`).
 * No modo padrão (80% não-Ultra), `mysteryChance` e `singleEmptyChance`
 * são aplicadas de forma independente conforme documentado em `PRODUCT_SPEC.md`.
 * @type {Readonly<{
 *   ultraChance: number,
 *   mysteryChance: number,
 *   singleEmptyChance: number,
 * }>}
 */
export const INFINITE_PROBABILITIES = Object.freeze({
  ultraChance: 0.2,
  mysteryChance: 0.3,     // 30% chance de Mystery Ball no Nível Expert (ciclo padrão)
  singleEmptyChance: 0.7, // 70% chance de 1 tubo livre no Nível Expert (ciclo padrão)
});

/**
 * Congela uma lista de tubos (uma partida fixa).
 * @param {readonly (readonly BallColor[])[]} tubes
 * @returns {readonly Tube[]}
 */
function freezeTubes(tubes) {
  return Object.freeze(tubes.map((tube) => Object.freeze([...tube])));
}

/**
 * Cria máscaras todas visíveis (`false`) alinhadas aos tubos de uma partida fixa.
 * @param {readonly Tube[]} tubes
 * @returns {readonly TubeHiddenMask[]}
 */
function visibleMasksFor(tubes) {
  return Object.freeze(tubes.map((tube) => Object.freeze(tube.map(() => false))));
}

/**
 * Campanha estruturada de 12 níveis fixos (`BR-011`, `BR-012`):
 * - Níveis 1 a 4: **2 partidas cada** (`8` partidas — tutorial não explícito);
 * - Níveis 5 a 10: **3 partidas cada** (`18` partidas — fixação e evolução);
 * - Níveis 11 e 12: **1 partida cada** (transição ao ciclo procedural infinito).
 * @type {readonly (readonly (readonly Tube[])[])[]}
 */
export const CAMPAIGN_STAGES = Object.freeze([
  // Nível 1 — Tutorial não explícito (2 cores, 1 tubo auxiliar — 2 partidas)
  Object.freeze([
    freezeTubes([
      ['cyan', 'cyan', 'magenta', 'magenta'],
      ['magenta', 'magenta', 'cyan', 'cyan'],
      [],
    ]),
    freezeTubes([
      ['amber', 'amber', 'amber', 'emerald'],
      ['emerald', 'amber', 'emerald', 'emerald'],
      [],
    ]),
  ]),
  // Nível 2 — Tutorial não explícito (2 cores alternadas, 1 tubo auxiliar — 2 partidas)
  Object.freeze([
    freezeTubes([
      ['amber', 'emerald', 'amber', 'emerald'],
      ['amber', 'emerald', 'emerald', 'amber'],
      [],
    ]),
    freezeTubes([
      ['coral', 'violet', 'coral', 'violet'],
      ['violet', 'coral', 'coral', 'violet'],
      [],
    ]),
  ]),
  // Nível 3 — Tutorial não explícito (3 cores, 2 tubos auxiliares — 2 partidas)
  Object.freeze([
    freezeTubes([
      ['amber', 'magenta', 'magenta', 'cyan'],
      ['magenta', 'cyan', 'amber', 'cyan'],
      ['magenta', 'cyan', 'amber', 'amber'],
      [],
      [],
    ]),
    freezeTubes([
      ['amber', 'amber', 'cyan', 'violet'],
      ['violet', 'violet', 'amber', 'cyan'],
      ['amber', 'violet', 'cyan', 'cyan'],
      [],
      [],
    ]),
  ]),
  // Nível 4 — Tutorial não explícito (3 cores alternadas, 2 tubos auxiliares — 2 partidas)
  Object.freeze([
    freezeTubes([
      ['emerald', 'violet', 'emerald', 'violet'],
      ['coral', 'violet', 'coral', 'emerald'],
      ['coral', 'emerald', 'coral', 'violet'],
      [],
      [],
    ]),
    freezeTubes([
      ['magenta', 'magenta', 'emerald', 'emerald'],
      ['coral', 'coral', 'coral', 'magenta'],
      ['coral', 'magenta', 'emerald', 'emerald'],
      [],
      [],
    ]),
  ]),
  // Nível 5 — Fixação e evolução (4 cores, 2 tubos auxiliares — 3 partidas)
  Object.freeze([
    freezeTubes([
      ['magenta', 'emerald', 'amber', 'emerald'],
      ['cyan', 'emerald', 'amber', 'amber'],
      ['cyan', 'magenta', 'magenta', 'amber'],
      ['cyan', 'magenta', 'emerald', 'cyan'],
      [],
      [],
    ]),
    freezeTubes([
      ['amber', 'amber', 'cyan', 'cyan'],
      ['violet', 'violet', 'violet', 'coral'],
      ['coral', 'coral', 'coral', 'cyan'],
      ['violet', 'amber', 'cyan', 'amber'],
      [],
      [],
    ]),
    freezeTubes([
      ['magenta', 'magenta', 'magenta', 'emerald'],
      ['violet', 'violet', 'violet', 'emerald'],
      ['amber', 'emerald', 'amber', 'amber'],
      ['magenta', 'violet', 'amber', 'emerald'],
      [],
      [],
    ]),
  ]),
  // Nível 6 — Fixação e evolução (4 cores, 2 tubos auxiliares — 3 partidas)
  Object.freeze([
    freezeTubes([
      ['cyan', 'cyan', 'coral', 'violet'],
      ['amber', 'coral', 'amber', 'violet'],
      ['amber', 'violet', 'cyan', 'amber'],
      ['cyan', 'coral', 'violet', 'coral'],
      [],
      [],
    ]),
    freezeTubes([
      ['cyan', 'cyan', 'cyan', 'emerald'],
      ['emerald', 'emerald', 'emerald', 'coral'],
      ['cyan', 'magenta', 'coral', 'magenta'],
      ['coral', 'magenta', 'coral', 'magenta'],
      [],
      [],
    ]),
    freezeTubes([
      ['emerald', 'emerald', 'emerald', 'amber'],
      ['violet', 'violet', 'violet', 'amber'],
      ['coral', 'coral', 'coral', 'amber'],
      ['amber', 'emerald', 'coral', 'violet'],
      [],
      [],
    ]),
  ]),
  // Nível 7 — Fixação e evolução (4 cores, 2 tubos auxiliares — 3 partidas)
  Object.freeze([
    freezeTubes([
      ['violet', 'emerald', 'emerald', 'emerald'],
      ['magenta', 'violet', 'violet', 'emerald'],
      ['coral', 'violet', 'magenta', 'magenta'],
      ['coral', 'coral', 'coral', 'magenta'],
      [],
      [],
    ]),
    freezeTubes([
      ['magenta', 'magenta', 'magenta', 'amber'],
      ['amber', 'amber', 'cyan', 'amber'],
      ['violet', 'violet', 'violet', 'cyan'],
      ['cyan', 'cyan', 'violet', 'magenta'],
      [],
      [],
    ]),
    freezeTubes([
      ['cyan', 'cyan', 'cyan', 'violet'],
      ['emerald', 'emerald', 'emerald', 'coral'],
      ['coral', 'coral', 'cyan', 'violet'],
      ['emerald', 'coral', 'violet', 'violet'],
      [],
      [],
    ]),
  ]),
  // Nível 8 — Fixação e evolução (5 cores, 2 tubos auxiliares — 3 partidas)
  Object.freeze([
    freezeTubes([
      ['amber', 'cyan', 'emerald', 'amber'],
      ['cyan', 'magenta', 'emerald', 'violet'],
      ['magenta', 'amber', 'amber', 'emerald'],
      ['violet', 'cyan', 'magenta', 'cyan'],
      ['magenta', 'violet', 'violet', 'emerald'],
      [],
      [],
    ]),
    freezeTubes([
      ['cyan', 'cyan', 'cyan', 'amber'],
      ['magenta', 'magenta', 'magenta', 'emerald'],
      ['emerald', 'emerald', 'amber', 'coral'],
      ['coral', 'coral', 'coral', 'amber'],
      ['amber', 'magenta', 'emerald', 'cyan'],
      [],
      [],
    ]),
    freezeTubes([
      ['cyan', 'cyan', 'violet', 'coral'],
      ['amber', 'amber', 'amber', 'cyan'],
      ['emerald', 'emerald', 'emerald', 'cyan'],
      ['violet', 'violet', 'coral', 'coral'],
      ['emerald', 'amber', 'violet', 'coral'],
      [],
      [],
    ]),
  ]),
  // Nível 9 — Fixação e evolução (5 cores, 2 tubos auxiliares — 3 partidas)
  Object.freeze([
    freezeTubes([
      ['magenta', 'violet', 'magenta', 'cyan'],
      ['emerald', 'cyan', 'violet', 'emerald'],
      ['violet', 'cyan', 'coral', 'magenta'],
      ['emerald', 'magenta', 'emerald', 'violet'],
      ['coral', 'cyan', 'coral', 'coral'],
      [],
      [],
    ]),
    freezeTubes([
      ['magenta', 'coral', 'cyan', 'cyan'],
      ['amber', 'amber', 'amber', 'magenta'],
      ['violet', 'violet', 'magenta', 'violet'],
      ['violet', 'magenta', 'coral', 'amber'],
      ['coral', 'cyan', 'coral', 'cyan'],
      [],
      [],
    ]),
    freezeTubes([
      ['magenta', 'magenta', 'magenta', 'violet'],
      ['amber', 'amber', 'amber', 'violet'],
      ['emerald', 'emerald', 'emerald', 'coral'],
      ['coral', 'coral', 'magenta', 'violet'],
      ['coral', 'amber', 'emerald', 'violet'],
      [],
      [],
    ]),
  ]),
  // Nível 10 — Fixação e evolução (5 cores, 2 tubos auxiliares — 3 partidas)
  Object.freeze([
    freezeTubes([
      ['magenta', 'magenta', 'coral', 'amber'],
      ['emerald', 'emerald', 'coral', 'violet'],
      ['violet', 'coral', 'emerald', 'amber'],
      ['violet', 'magenta', 'amber', 'magenta'],
      ['amber', 'coral', 'violet', 'emerald'],
      [],
      [],
    ]),
    freezeTubes([
      ['magenta', 'magenta', 'magenta', 'emerald'],
      ['amber', 'amber', 'cyan', 'cyan'],
      ['emerald', 'emerald', 'amber', 'cyan'],
      ['violet', 'violet', 'violet', 'emerald'],
      ['magenta', 'violet', 'amber', 'cyan'],
      [],
      [],
    ]),
    freezeTubes([
      ['cyan', 'cyan', 'coral', 'violet'],
      ['emerald', 'emerald', 'magenta', 'violet'],
      ['violet', 'magenta', 'magenta', 'magenta'],
      ['coral', 'coral', 'coral', 'violet'],
      ['cyan', 'emerald', 'cyan', 'emerald'],
      [],
      [],
    ]),
  ]),
  // Nível 11 — Antepenúltimo (transição equilibrada)
  Object.freeze([
    freezeTubes([
      ['violet', 'coral', 'magenta', 'amber'],
      ['amber', 'cyan', 'cyan', 'emerald'],
      ['violet', 'magenta', 'emerald', 'cyan'],
      ['cyan', 'magenta', 'coral', 'amber'],
      ['amber', 'coral', 'emerald', 'violet'],
      ['emerald', 'magenta', 'coral', 'violet'],
      [],
      [],
    ]),
  ]),
  // Nível 12 — Pro (35 games gerados proceduralmente com seed determinística: 21 com 1 tubo livre, 40% Mystery)
  Object.freeze(
    Array.from({ length: 35 }, (_, stageIdx) => {
      const seed = (0x51b31200 + stageIdx * 101) >>> 0;
      const singleEmpty = stageIdx < 21; // Exatamente 21 games com 1 tubo livre
      const rng = createSeededRng(seed);
      const mystery = rng() < 0.4;
      const generated = generateStandardInfiniteLevel(seed, {
        numColors: 7,
        singleEmpty,
        mystery,
      });
      return freezeTubes(generated.tubes);
    })
  ),
]);

/**
 * Alias retrocompatível (v1.0) contendo a primeira partida de cada nível fixo (1–12).
 * @type {readonly LevelDefinition[]}
 */
export const LEVELS = Object.freeze(
  CAMPAIGN_STAGES.map((stages, idx) =>
    Object.freeze({
      id: idx + 1,
      tubes: stages[0],
    })
  )
);

/**
 * Progresso padrão quando não há dados salvos.
 * @type {PlayerProgress}
 */
export const DEFAULT_PROGRESS = Object.freeze({
  version: 2,
  levelIndex: 0,
  stageIndex: 0,
  seed: null,
  mode: 'standard',
  mystery: false,
  singleEmpty: false,
  soundEnabled: true,
  hapticsEnabled: true,
});

/**
 * Retorna a quantidade de níveis fixos antes do ciclo procedural infinito (12).
 * @returns {number}
 */
export function getFixedLevelCount() {
  return CAMPAIGN_STAGES.length;
}

/**
 * Retrocompatível: retorna a quantidade de níveis fixos cadastrados (12).
 * @returns {number}
 */
export function getLevelCount() {
  return CAMPAIGN_STAGES.length;
}

/**
 * Informa se um nível (1-based) pertence ao ciclo procedural infinito (`>= 13`).
 * @param {number} levelNumber
 * @returns {boolean}
 */
export function isInfiniteLevel(levelNumber) {
  return levelNumber > CAMPAIGN_STAGES.length;
}

/**
 * Retorna a quantidade de partidas (sub-fases) de um nível (1-based) (`BR-011`):
 * - Níveis 1 a 4: `2` partidas;
 * - Níveis 5 a 10: `3` partidas;
 * - Nível 11: `1` partida;
 * - Nível 12 (Pro): `35` partidas;
 * - Níveis 13+ (Expert / Ultra Infinito): `1` partida por semente.
 * @param {number} levelNumber
 * @returns {number}
 */
export function getStageCountForLevel(levelNumber) {
  if (!Number.isFinite(levelNumber) || levelNumber < 1) {
    return 1;
  }

  const normalized = Math.trunc(levelNumber);
  if (normalized <= 4) {
    return 2;
  }
  if (normalized <= 10) {
    return 3;
  }
  if (normalized === 12) {
    return 35;
  }
  return 1;
}

/**
 * Limita um índice de nível fixo ao intervalo `[0, LEVELS.length - 1]`.
 * @param {number} index
 * @returns {number}
 */
export function clampLevelIndex(index) {
  if (!Number.isFinite(index)) {
    return 0;
  }

  const normalized = Math.trunc(index);
  if (normalized < 0) {
    return 0;
  }
  if (normalized >= CAMPAIGN_STAGES.length) {
    return CAMPAIGN_STAGES.length - 1;
  }

  return normalized;
}

/**
 * Normaliza um índice de nível livre (`>= 0`, permitindo níveis infinitos `>= 12`).
 * @param {number} index
 * @returns {number}
 */
function normalizeLevelIndex(index) {
  if (!Number.isFinite(index) || index < 0) {
    return 0;
  }
  return Math.trunc(index);
}

/**
 * Normaliza o índice de sub-fase dentro do nível (`[0, stageCount - 1]`).
 * @param {number} levelNumber
 * @param {number} stageIndex
 * @returns {number}
 */
function normalizeStageIndex(levelNumber, stageIndex) {
  const max = getStageCountForLevel(levelNumber) - 1;
  if (!Number.isFinite(stageIndex) || stageIndex < 0) {
    return 0;
  }
  return Math.min(max, Math.trunc(stageIndex));
}

/**
 * Gera uma semente uint32 derivável quando não fornecida explicitamente.
 * @param {number} levelNumber
 * @returns {number}
 */
function createSeedForLevel(levelNumber) {
  const entropy = Math.floor(Math.random() * 0xffffffff);
  return (entropy ^ Math.imul(levelNumber + 1, 2654435761)) >>> 0;
}

/**
 * Sorteia deterministicamente modo e modificadores de uma partida infinita (`BR-012`):
 * - `20%` chance de **Nível Ultra** (`mystery: true`, `14+` tubos, `12+` cores);
 * - Nos `80%` padrão: `40%` chance de bolas ocultas e `40%` chance de `1` tubo livre.
 * @param {number} seed
 * @returns {InfiniteRoll}
 */
export function rollInfiniteModifiers(seed) {
  const normalizedSeed = seed >>> 0;
  const rng = createSeededRng(normalizedSeed);

  if (rng() < INFINITE_PROBABILITIES.ultraChance) {
    return Object.freeze({
      seed: normalizedSeed,
      mode: 'ultra',
      mystery: true,
      singleEmpty: false,
    });
  }

  const mystery = rng() < INFINITE_PROBABILITIES.mysteryChance;
  const singleEmpty = rng() < INFINITE_PROBABILITIES.singleEmptyChance;

  return Object.freeze({
    seed: normalizedSeed,
    mode: 'standard',
    mystery,
    singleEmpty,
  });
}

/**
 * Resolve o descritor jogável completo (tubos, máscaras e metadados) para o
 * progresso atual (`BR-011` a `BR-016`).
 * @param {PlayerProgress} progress
 * @returns {StageDescriptor}
 */
export function resolveStageDescriptor(progress) {
  const levelIndex = normalizeLevelIndex(progress.levelIndex);
  const levelNumber = levelIndex + 1;
  const stageCount = getStageCountForLevel(levelNumber);
  const stageIndex = normalizeStageIndex(levelNumber, progress.stageIndex);

  if (!isInfiniteLevel(levelNumber)) {
    const stages = CAMPAIGN_STAGES[levelIndex];
    const tubes = freezeTubes(stages[stageIndex]);
    const isProLevel = levelNumber === 12;
    const singleEmpty = tubes.filter((tube) => tube.length === 0).length === 1;

    // Para o Nível 12 (Pro), calculamos o estado de mystery e as máscaras a partir da seed determinística da sub-fase.
    let mystery = false;
    /** @type {number | null} */
    let seed = null;
    /** @type {readonly TubeHiddenMask[]} */
    let hiddenMasks = visibleMasksFor(tubes);
    if (isProLevel) {
      seed = (0x51b31200 + stageIndex * 101) >>> 0;
      const rng = createSeededRng(seed);
      mystery = rng() < 0.4;
      if (mystery) {
        hiddenMasks = Object.freeze(
          buildMysteryMasks(tubes, rng, true, 'standard')
        );
      }
    }

    return Object.freeze({
      levelIndex,
      levelNumber,
      stageIndex,
      stageCount,
      isProcedural: false,
      seed,
      mode: 'standard',
      mystery,
      singleEmpty,
      tubes,
      hiddenMasks,
    });
  }

  const effectiveSeed =
    typeof progress.seed === 'number' && Number.isFinite(progress.seed)
      ? progress.seed >>> 0
      : (Math.imul(levelNumber, 2654435761) ^ 0x9e3779b9) >>> 0;

  const generated =
    progress.mode === 'ultra'
      ? generateUltraLevel(effectiveSeed)
      : generateStandardInfiniteLevel(effectiveSeed, {
          mystery: progress.mystery,
          singleEmpty: progress.singleEmpty,
        });

  return Object.freeze({
    levelIndex,
    levelNumber,
    stageIndex: 0,
    stageCount: 1,
    isProcedural: true,
    seed: generated.seed,
    mode: generated.mode,
    mystery: generated.mystery,
    singleEmpty: generated.singleEmpty,
    tubes: generated.tubes,
    hiddenMasks: generated.hiddenMasks,
  });
}

/**
 * Calcula o próximo `PlayerProgress` respeitando sub-fases (1–4 × 2, 5–10 × 3)
 * e ativando geração procedural infinita após o Nível 12 (`BR-011`, `BR-012`).
 * @param {PlayerProgress} progress
 * @param {number} [nextSeed]
 * @returns {PlayerProgress}
 */
export function advanceProgress(progress, nextSeed) {
  const currentLevelIndex = normalizeLevelIndex(progress.levelIndex);
  const currentLevelNumber = currentLevelIndex + 1;
  const stageCount = getStageCountForLevel(currentLevelNumber);
  const currentStageIndex = normalizeStageIndex(
    currentLevelNumber,
    progress.stageIndex
  );

  // Avança sub-fase dentro do mesmo nível (Níveis 1–10).
  if (currentStageIndex + 1 < stageCount) {
    return Object.freeze({
      ...progress,
      version: 2,
      levelIndex: currentLevelIndex,
      stageIndex: currentStageIndex + 1,
      seed: null,
      mode: 'standard',
      mystery: false,
      singleEmpty: false,
    });
  }

  const nextLevelIndex = currentLevelIndex + 1;
  const nextLevelNumber = nextLevelIndex + 1;

  if (!isInfiniteLevel(nextLevelNumber)) {
    return Object.freeze({
      ...progress,
      version: 2,
      levelIndex: nextLevelIndex,
      stageIndex: 0,
      seed: null,
      mode: 'standard',
      mystery: false,
      singleEmpty: false,
    });
  }

  const chosenSeed =
    typeof nextSeed === 'number' && Number.isFinite(nextSeed)
      ? nextSeed >>> 0
      : createSeedForLevel(nextLevelNumber);
  const rolled = rollInfiniteModifiers(chosenSeed);

  return Object.freeze({
    ...progress,
    version: 2,
    levelIndex: nextLevelIndex,
    stageIndex: 0,
    seed: rolled.seed,
    mode: rolled.mode,
    mystery: rolled.mystery,
    singleEmpty: rolled.singleEmpty,
  });
}

/**
 * Retrocompatível (v1.0): retorna o próximo índice dentro dos 12 níveis fixos.
 * @param {number} currentIndex
 * @returns {number}
 */
export function getNextLevelIndex(currentIndex) {
  const safeIndex = clampLevelIndex(currentIndex);
  return (safeIndex + 1) % CAMPAIGN_STAGES.length;
}

/**
 * Retrocompatível (v1.0): obtém a primeira partida de um nível fixo (1–12).
 * @param {number} index
 * @returns {LevelDefinition}
 */
export function getLevel(index) {
  const level = LEVELS[clampLevelIndex(index)];
  return Object.freeze({
    id: level.id,
    tubes: freezeTubes(level.tubes),
  });
}

/**
 * Valida se uma definição de fase respeita capacidade, cores válidas e
 * contagem exata de 4 esferas por cor utilizada.
 * @param {LevelDefinition} level
 * @returns {boolean}
 */
export function isValidLevelDefinition(level) {
  if (!level || !Array.isArray(level.tubes) || level.tubes.length === 0) {
    return false;
  }

  /** @type {Map<BallColor, number>} */
  const counts = new Map();

  for (const tube of level.tubes) {
    if (tube.length !== 0 && tube.length !== TUBE_CAPACITY) {
      return false;
    }

    for (const ball of tube) {
      if (!isBallColor(ball)) {
        return false;
      }

      counts.set(ball, (counts.get(ball) ?? 0) + 1);
    }
  }

  if (counts.size === 0 || counts.size > BALL_COLORS.length) {
    return false;
  }

  for (const count of counts.values()) {
    if (count !== TUBE_CAPACITY) {
      return false;
    }
  }

  return true;
}

/**
 * Obtém `localStorage` de forma segura (sem acessar `window`).
 * @returns {Storage | null}
 */
function getStorage() {
  try {
    if (typeof globalThis === 'undefined' || !('localStorage' in globalThis)) {
      return null;
    }

    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/**
 * Normaliza um objeto arbitrário (v2 ou legado v1) em `PlayerProgress` seguro e imutável.
 * @param {unknown} raw
 * @returns {PlayerProgress}
 */
function normalizeProgress(raw) {
  if (typeof raw !== 'object' || raw === null) {
    return DEFAULT_PROGRESS;
  }

  const candidate = /** @type {Record<string, unknown>} */ (raw);
  const levelIndex =
    typeof candidate.levelIndex === 'number'
      ? normalizeLevelIndex(candidate.levelIndex)
      : DEFAULT_PROGRESS.levelIndex;
  const levelNumber = levelIndex + 1;
  const stageIndex =
    typeof candidate.stageIndex === 'number'
      ? normalizeStageIndex(levelNumber, candidate.stageIndex)
      : 0;
  const infinite = isInfiniteLevel(levelNumber);
  const seed =
    infinite && typeof candidate.seed === 'number' && Number.isFinite(candidate.seed)
      ? candidate.seed >>> 0
      : null;
  /** @type {GeneratedMode} */
  const mode =
    infinite && candidate.mode === 'ultra' ? 'ultra' : 'standard';
  const mystery =
    mode === 'ultra'
      ? true
      : infinite && typeof candidate.mystery === 'boolean'
        ? candidate.mystery
        : false;
  const singleEmpty =
    infinite && typeof candidate.singleEmpty === 'boolean'
      ? candidate.singleEmpty
      : false;
  const soundEnabled =
    typeof candidate.soundEnabled === 'boolean'
      ? candidate.soundEnabled
      : DEFAULT_PROGRESS.soundEnabled;
  const hapticsEnabled =
    typeof candidate.hapticsEnabled === 'boolean'
      ? candidate.hapticsEnabled
      : DEFAULT_PROGRESS.hapticsEnabled;

  return Object.freeze({
    version: 2,
    levelIndex,
    stageIndex,
    seed,
    mode,
    mystery,
    singleEmpty,
    soundEnabled,
    hapticsEnabled,
  });
}

/**
 * Indica se existe progresso previamente salvo no `localStorage` (`v2` ou legado `v1`).
 * @returns {boolean}
 */
export function hasSavedProgress() {
  const storage = getStorage();
  if (!storage) {
    return false;
  }

  try {
    return Boolean(
      storage.getItem(STORAGE_KEY) || storage.getItem(LEGACY_STORAGE_KEY_V1)
    );
  } catch {
    return false;
  }
}

/**
 * Cria um novo `PlayerProgress` para iniciar diretamente em um nível escolhido
 * pelo jogador, preservando preferências de áudio e háptico (`RF-015`, `BR-017`).
 * @param {PlayerProgress} current
 * @param {{ readonly levelNumber: number, readonly forceMode?: GeneratedMode, readonly seed?: number }} selection
 * @returns {PlayerProgress}
 */
export function createProgressForLevel(current, selection) {
  const levelNumber = Math.max(1, Math.trunc(selection.levelNumber));
  const levelIndex = levelNumber - 1;

  if (!isInfiniteLevel(levelNumber)) {
    return Object.freeze({
      ...current,
      version: 2,
      levelIndex,
      stageIndex: 0,
      seed: null,
      mode: 'standard',
      mystery: false,
      singleEmpty: false,
    });
  }

  const chosenSeed =
    typeof selection.seed === 'number' && Number.isFinite(selection.seed)
      ? selection.seed >>> 0
      : createSeedForLevel(levelNumber);

  if (selection.forceMode === 'ultra') {
    return Object.freeze({
      ...current,
      version: 2,
      levelIndex,
      stageIndex: 0,
      seed: chosenSeed,
      mode: 'ultra',
      mystery: true,
      singleEmpty: false,
    });
  }

  if (selection.forceMode === 'standard') {
    const rng = createSeededRng(chosenSeed);
    const mystery = rng() < INFINITE_PROBABILITIES.mysteryChance;
    const singleEmpty = rng() < INFINITE_PROBABILITIES.singleEmptyChance;
    return Object.freeze({
      ...current,
      version: 2,
      levelIndex,
      stageIndex: 0,
      seed: chosenSeed,
      mode: 'standard',
      mystery,
      singleEmpty,
    });
  }

  const rolled = rollInfiniteModifiers(chosenSeed);
  return Object.freeze({
    ...current,
    version: 2,
    levelIndex,
    stageIndex: 0,
    seed: rolled.seed,
    mode: rolled.mode,
    mystery: rolled.mystery,
    singleEmpty: rolled.singleEmpty,
  });
}

/**
 * Carrega progresso e preferências do `localStorage` (com migração automática de v1).
 * @returns {PlayerProgress}
 */
export function loadProgress() {
  const storage = getStorage();
  if (!storage) {
    return DEFAULT_PROGRESS;
  }

  try {
    const rawV2 = storage.getItem(STORAGE_KEY);
    if (rawV2) {
      return normalizeProgress(JSON.parse(rawV2));
    }

    const rawV1 = storage.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      return normalizeProgress(JSON.parse(rawV1));
    }

    return DEFAULT_PROGRESS;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

/**
 * Salva o progresso completo normalizado no `localStorage` (`RF-008`).
 * @param {PlayerProgress} progress
 * @returns {boolean}
 */
export function saveProgress(progress) {
  const storage = getStorage();
  if (!storage) {
    return false;
  }

  const normalized = normalizeProgress(progress);

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

/**
 * Atalho para carregar apenas o índice da fase atual.
 * @returns {number}
 */
export function loadCurrentLevelIndex() {
  return loadProgress().levelIndex;
}

/**
 * Atualiza e persiste o índice da fase atual preservando preferências.
 * @param {number} levelIndex
 * @returns {PlayerProgress}
 */
export function saveCurrentLevelIndex(levelIndex) {
  const current = loadProgress();
  const nextLevelIndex = normalizeLevelIndex(levelIndex);
  const next = normalizeProgress({
    ...current,
    levelIndex: nextLevelIndex,
    stageIndex: 0,
  });
  saveProgress(next);
  return next;
}

/**
 * Atualiza e persiste as preferências de som e/ou vibração.
 * @param {AudioPreferencesPatch} preferences
 * @returns {PlayerProgress}
 */
export function saveAudioPreferences(preferences) {
  const current = loadProgress();
  const next = Object.freeze({
    ...current,
    soundEnabled:
      typeof preferences.soundEnabled === 'boolean'
        ? preferences.soundEnabled
        : current.soundEnabled,
    hapticsEnabled:
      typeof preferences.hapticsEnabled === 'boolean'
        ? preferences.hapticsEnabled
        : current.hapticsEnabled,
  });
  saveProgress(next);
  return next;
}
