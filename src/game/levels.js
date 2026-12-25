// @ts-check

/**
 * @fileoverview Catálogo de fases com dificuldade progressiva e persistência
 * de progresso/preferências no `localStorage` (RF-008).
 * Sem acesso a DOM, `document` ou `window`.
 */

import { BALL_COLORS, TUBE_CAPACITY, isBallColor } from './state.js';

/**
 * @typedef {import('./state.js').BallColor} BallColor
 * @typedef {import('./state.js').Tube} Tube
 */

/**
 * Definição imutável de uma fase do jogo.
 * @typedef {{
 *   readonly id: number,
 *   readonly tubes: readonly Tube[],
 * }} LevelDefinition
 */

/**
 * Progresso e preferências persistidas localmente (RF-008).
 * @typedef {{
 *   readonly levelIndex: number,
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
 * Chave versionada no `localStorage`.
 * @type {string}
 */
export const STORAGE_KEY = 'ball-sort-pwa:progress:v1';

/**
 * Congela uma definição de fase (tubos e lista de tubos).
 * @param {number} id
 * @param {readonly (readonly BallColor[])[]} tubes
 * @returns {LevelDefinition}
 */
function defineLevel(id, tubes) {
  return Object.freeze({
    id,
    tubes: Object.freeze(tubes.map((tube) => Object.freeze([...tube]))),
  });
}

/**
 * Catálogo inicial com 12 fases progressivas (2 a 6 cores).
 * Todas as fases respeitam `TUBE_CAPACITY = 4`, possuem exatamente 4 esferas
 * de cada cor utilizada e foram verificadas como solucionáveis.
 * @type {readonly LevelDefinition[]}
 */
export const LEVELS = Object.freeze([
  // Fase 1 — 2 cores, 1 tubo auxiliar (introdução imediata)
  defineLevel(1, [
    ['cyan', 'cyan', 'magenta', 'magenta'],
    ['magenta', 'magenta', 'cyan', 'cyan'],
    [],
  ]),
  // Fase 2 — 2 cores alternadas, 1 tubo auxiliar
  defineLevel(2, [
    ['amber', 'emerald', 'amber', 'emerald'],
    ['amber', 'emerald', 'emerald', 'amber'],
    [],
  ]),
  // Fase 3 — 3 cores, 2 tubos auxiliares
  defineLevel(3, [
    ['amber', 'magenta', 'magenta', 'cyan'],
    ['magenta', 'cyan', 'amber', 'cyan'],
    ['magenta', 'cyan', 'amber', 'amber'],
    [],
    [],
  ]),
  // Fase 4 — 3 cores alternadas, 2 tubos auxiliares
  defineLevel(4, [
    ['emerald', 'violet', 'emerald', 'violet'],
    ['coral', 'violet', 'coral', 'emerald'],
    ['coral', 'emerald', 'coral', 'violet'],
    [],
    [],
  ]),
  // Fase 5 — 4 cores, 2 tubos auxiliares
  defineLevel(5, [
    ['magenta', 'emerald', 'amber', 'emerald'],
    ['cyan', 'emerald', 'amber', 'amber'],
    ['cyan', 'magenta', 'magenta', 'amber'],
    ['cyan', 'magenta', 'emerald', 'cyan'],
    [],
    [],
  ]),
  // Fase 6 — 4 cores com inversões, 2 tubos auxiliares
  defineLevel(6, [
    ['cyan', 'cyan', 'coral', 'violet'],
    ['amber', 'coral', 'amber', 'violet'],
    ['amber', 'violet', 'cyan', 'amber'],
    ['cyan', 'coral', 'violet', 'coral'],
    [],
    [],
  ]),
  // Fase 7 — 4 cores, 2 tubos auxiliares
  defineLevel(7, [
    ['violet', 'emerald', 'emerald', 'emerald'],
    ['magenta', 'violet', 'violet', 'emerald'],
    ['coral', 'violet', 'magenta', 'magenta'],
    ['coral', 'coral', 'coral', 'magenta'],
    [],
    [],
  ]),
  // Fase 8 — 5 cores, 2 tubos auxiliares
  defineLevel(8, [
    ['amber', 'cyan', 'emerald', 'amber'],
    ['cyan', 'magenta', 'emerald', 'violet'],
    ['magenta', 'amber', 'amber', 'emerald'],
    ['violet', 'cyan', 'magenta', 'cyan'],
    ['magenta', 'violet', 'violet', 'emerald'],
    [],
    [],
  ]),
  // Fase 9 — 5 cores, 2 tubos auxiliares
  defineLevel(9, [
    ['magenta', 'violet', 'magenta', 'cyan'],
    ['emerald', 'cyan', 'violet', 'emerald'],
    ['violet', 'cyan', 'coral', 'magenta'],
    ['emerald', 'magenta', 'emerald', 'violet'],
    ['coral', 'cyan', 'coral', 'coral'],
    [],
    [],
  ]),
  // Fase 10 — 5 cores, 2 tubos auxiliares
  defineLevel(10, [
    ['magenta', 'magenta', 'coral', 'amber'],
    ['emerald', 'emerald', 'coral', 'violet'],
    ['violet', 'coral', 'emerald', 'amber'],
    ['violet', 'magenta', 'amber', 'magenta'],
    ['amber', 'coral', 'violet', 'emerald'],
    [],
    [],
  ]),
  // Fase 11 — 6 cores, 2 tubos auxiliares
  defineLevel(11, [
    ['violet', 'coral', 'magenta', 'amber'],
    ['amber', 'cyan', 'cyan', 'emerald'],
    ['violet', 'magenta', 'emerald', 'cyan'],
    ['cyan', 'magenta', 'coral', 'amber'],
    ['amber', 'coral', 'emerald', 'violet'],
    ['emerald', 'magenta', 'coral', 'violet'],
    [],
    [],
  ]),
  // Fase 12 — 6 cores, 2 tubos auxiliares
  defineLevel(12, [
    ['amber', 'magenta', 'violet', 'magenta'],
    ['emerald', 'cyan', 'coral', 'cyan'],
    ['emerald', 'amber', 'magenta', 'violet'],
    ['emerald', 'cyan', 'violet', 'magenta'],
    ['coral', 'amber', 'cyan', 'coral'],
    ['coral', 'emerald', 'amber', 'violet'],
    [],
    [],
  ]),
]);

/**
 * Progresso padrão quando não há dados salvos.
 * @type {PlayerProgress}
 */
export const DEFAULT_PROGRESS = Object.freeze({
  levelIndex: 0,
  soundEnabled: true,
  hapticsEnabled: true,
});

/**
 * Retorna a quantidade total de fases cadastradas.
 * @returns {number}
 */
export function getLevelCount() {
  return LEVELS.length;
}

/**
 * Limita um índice de fase ao intervalo válido `[0, LEVELS.length - 1]`.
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
  if (normalized >= LEVELS.length) {
    return LEVELS.length - 1;
  }

  return normalized;
}

/**
 * Retorna o próximo índice de fase (reinicia em `0` após a última fase).
 * @param {number} currentIndex
 * @returns {number}
 */
export function getNextLevelIndex(currentIndex) {
  const safeIndex = clampLevelIndex(currentIndex);
  return (safeIndex + 1) % LEVELS.length;
}

/**
 * Obtém uma cópia imutável da fase correspondente ao índice informado.
 * Índices fora do intervalo são ajustados com segurança via `clampLevelIndex`.
 * @param {number} index
 * @returns {LevelDefinition}
 */
export function getLevel(index) {
  const level = LEVELS[clampLevelIndex(index)];
  return defineLevel(level.id, level.tubes);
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
 * Obtém `localStorage` de forma segura (sem acessar `window` nem falhar em
 * ambientes restritos ou sem suporte).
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
 * Normaliza um objeto arbitrário em um `PlayerProgress` seguro e imutável.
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
      ? clampLevelIndex(candidate.levelIndex)
      : DEFAULT_PROGRESS.levelIndex;
  const soundEnabled =
    typeof candidate.soundEnabled === 'boolean'
      ? candidate.soundEnabled
      : DEFAULT_PROGRESS.soundEnabled;
  const hapticsEnabled =
    typeof candidate.hapticsEnabled === 'boolean'
      ? candidate.hapticsEnabled
      : DEFAULT_PROGRESS.hapticsEnabled;

  return Object.freeze({
    levelIndex,
    soundEnabled,
    hapticsEnabled,
  });
}

/**
 * Carrega progresso e preferências do `localStorage` (RF-008).
 * Retorna `DEFAULT_PROGRESS` se indisponível ou corrompido.
 * @returns {PlayerProgress}
 */
export function loadProgress() {
  const storage = getStorage();
  if (!storage) {
    return DEFAULT_PROGRESS;
  }

  try {
    const serialized = storage.getItem(STORAGE_KEY);
    if (!serialized) {
      return DEFAULT_PROGRESS;
    }

    return normalizeProgress(JSON.parse(serialized));
  } catch {
    return DEFAULT_PROGRESS;
  }
}

/**
 * Salva o progresso completo normalizado no `localStorage` (RF-008).
 * @param {PlayerProgress} progress
 * @returns {boolean} `true` quando gravado com sucesso.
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
 * Atualiza e persiste o índice da fase atual preservando as demais preferências.
 * @param {number} levelIndex
 * @returns {PlayerProgress}
 */
export function saveCurrentLevelIndex(levelIndex) {
  const current = loadProgress();
  const next = Object.freeze({
    ...current,
    levelIndex: clampLevelIndex(levelIndex),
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
