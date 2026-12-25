// @ts-check

/**
 * @fileoverview Orquestração principal do Ball Sort PWA.
 * Ponte exclusiva entre eventos DOM, motor lógico (`src/game/`) e
 * efeitos sensoriais (`src/juice/`).
 */

import './style.css';
import {
  canUndo,
  createInitialState,
  getLastMove,
  getTopBall,
  isTubeComplete,
  resetLevel,
  resolveTubeInteraction,
  setAnimating,
  undoMove,
} from './game/state.js';
import {
  getLevel,
  getLevelCount,
  getNextLevelIndex,
  loadProgress,
  saveAudioPreferences,
  saveCurrentLevelIndex,
} from './game/levels.js';
import {
  animateDeselect,
  animateInvalidShake,
  animateSelect,
  animateTransfer,
} from './juice/animator.js';
import {
  configureAudio,
  playDeselect,
  playInvalid,
  playLand,
  playSelect,
  playTubeComplete,
  playVictory,
  toggleSound,
  unlockAudio,
} from './juice/audio.js';
import { burstAtTube, burstVictory } from './juice/particles.js';

/**
 * @typedef {import('./game/state.js').BallColor} BallColor
 * @typedef {import('./game/state.js').GameState} GameState
 */

/**
 * Obtém um elemento obrigatório pelo ID com verificação em tempo de execução.
 * @template {HTMLElement} T
 * @param {string} id
 * @returns {T}
 */
function requireElement(id) {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Elemento obrigatório #${id} não encontrado no DOM.`);
  }
  return /** @type {T} */ (el);
}

/** @type {HTMLElement} */
const boardEl = requireElement('board');
/** @type {HTMLElement} */
const levelNumberEl = requireElement('level-number');
/** @type {HTMLButtonElement} */
const undoBtn = requireElement('btn-undo');
/** @type {HTMLButtonElement} */
const resetBtn = requireElement('btn-reset');
/** @type {HTMLButtonElement} */
const soundBtn = requireElement('btn-sound');
/** @type {HTMLElement} */
const victoryModalEl = requireElement('victory-modal');
/** @type {HTMLElement} */
const victorySubtitleEl = requireElement('victory-subtitle');
/** @type {HTMLButtonElement} */
const nextLevelBtn = requireElement('btn-next-level');

/** @type {GameState} */
let state = createInitialState(getLevel(0).tubes, 0);

/** @type {HTMLButtonElement[]} */
let tubeEls = [];

/** @type {ReturnType<typeof setTimeout> | null} */
let victoryTimerId = null;

/**
 * Cancela qualquer abertura pendente do modal de vitória.
 */
function clearVictoryTimer() {
  if (victoryTimerId !== null) {
    clearTimeout(victoryTimerId);
    victoryTimerId = null;
  }
}

/**
 * Retorna a esfera do topo dentro do tubo DOM.
 * @param {HTMLElement | null} tubeEl
 * @returns {HTMLElement | null}
 */
function getTopBallElement(tubeEl) {
  if (!tubeEl || !tubeEl.lastElementChild) {
    return null;
  }
  return /** @type {HTMLElement} */ (tubeEl.lastElementChild);
}

/**
 * Gera uma descrição acessível para leitores de tela.
 * @param {number} index
 * @returns {string}
 */
function buildTubeAriaLabel(index) {
  const tube = state.tubes[index];
  const number = index + 1;

  if (!tube || tube.length === 0) {
    return `Tubo ${number}: vazio`;
  }

  if (isTubeComplete(tube)) {
    return `Tubo ${number}: completo com 4 esferas ${tube[0]}`;
  }

  const top = getTopBall(tube);
  return `Tubo ${number}: ${tube.length} esferas, topo ${top}`;
}

/**
 * Atualiza classes visuais e atributos ARIA de um único tubo.
 * @param {number} index
 */
function syncTubeVisualState(index) {
  const tubeEl = tubeEls[index];
  const tube = state.tubes[index];
  if (!tubeEl || !tube) {
    return;
  }

  const selected = state.selectedTube === index;
  const complete = isTubeComplete(tube);

  tubeEl.classList.toggle('is-selected', selected);
  tubeEl.classList.toggle('is-complete', complete);
  tubeEl.setAttribute('aria-selected', selected ? 'true' : 'false');
  tubeEl.setAttribute('aria-label', buildTubeAriaLabel(index));
}

/**
 * Atualiza os controles do HUD conforme o estado atual (RF-006).
 */
function syncHud() {
  levelNumberEl.textContent = String(state.levelIndex + 1);
  undoBtn.disabled = !canUndo(state);
}

/**
 * Atualiza o estado visual/acessível do botão de som.
 * @param {boolean} enabled
 */
function syncSoundButton(enabled) {
  soundBtn.setAttribute('aria-pressed', enabled ? 'false' : 'true');
  soundBtn.setAttribute('aria-label', enabled ? 'Silenciar som' : 'Ativar som');
}

/**
 * Cria um elemento DOM de esfera estilizada.
 * @param {BallColor} color
 * @returns {HTMLSpanElement}
 */
function createBallElement(color) {
  const ballEl = document.createElement('span');
  ballEl.className = `ball ball--${color}`;
  ballEl.dataset.color = color;
  ballEl.setAttribute('aria-hidden', 'true');
  return ballEl;
}

/**
 * Renderiza todos os tubos e esferas da fase atual (RF-001).
 */
function renderBoard() {
  const fragment = document.createDocumentFragment();
  tubeEls = [];

  for (let i = 0; i < state.tubes.length; i += 1) {
    const tube = state.tubes[i];
    const tubeEl = document.createElement('button');
    tubeEl.type = 'button';
    tubeEl.className = 'tube';
    tubeEl.dataset.tubeIndex = String(i);

    for (let j = 0; j < tube.length; j += 1) {
      tubeEl.appendChild(createBallElement(tube[j]));
    }

    tubeEls.push(tubeEl);
    fragment.appendChild(tubeEl);
  }

  boardEl.replaceChildren(fragment);

  for (let i = 0; i < tubeEls.length; i += 1) {
    syncTubeVisualState(i);
    if (state.selectedTube === i) {
      getTopBallElement(tubeEls[i])?.classList.add('is-selected');
    }
  }

  syncHud();
}

/**
 * Exibe o modal de vitória com transição GPU suave (RF-005).
 */
function openVictoryModal() {
  const isFinalLevel = state.levelIndex >= getLevelCount() - 1;
  victorySubtitleEl.textContent = isFinalLevel
    ? 'Você completou todas as fases disponíveis!'
    : `Nível ${state.levelIndex + 1} concluído com sucesso.`;
  nextLevelBtn.textContent = isFinalLevel ? 'Jogar novamente' : 'Próximo nível';

  victoryModalEl.hidden = false;
  victoryModalEl.setAttribute('aria-hidden', 'false');

  // Garante reflow inicial antes de aplicar .is-open para ativar transição.
  requestAnimationFrame(() => {
    victoryModalEl.classList.add('is-open');
    nextLevelBtn.focus({ preventScroll: true });
  });
}

/**
 * Fecha imediatamente o modal de vitória.
 */
function closeVictoryModal() {
  clearVictoryTimer();
  victoryModalEl.classList.remove('is-open');
  victoryModalEl.setAttribute('aria-hidden', 'true');
  victoryModalEl.hidden = true;
}

/**
 * Carrega e renderiza uma fase pelo índice do catálogo.
 * @param {number} levelIndex
 * @param {{ readonly persist?: boolean }} [options]
 */
function loadLevel(levelIndex, options = {}) {
  closeVictoryModal();
  const level = getLevel(levelIndex);
  const safeIndex = level.id - 1;

  state = createInitialState(level.tubes, safeIndex);
  if (options.persist) {
    saveCurrentLevelIndex(safeIndex);
  }

  renderBoard();
}

/**
 * Processa o toque em um tubo coordenando lógica pura e animações (BR-002 a BR-010).
 * @param {number} tubeIndex
 */
async function handleTubeTap(tubeIndex) {
  unlockAudio();

  const result = resolveTubeInteraction(state, tubeIndex);
  if (result.type === 'ignored') {
    return;
  }

  state = setAnimating(result.state, true);
  syncHud();

  try {
    if (result.type === 'select') {
      const tubeEl = tubeEls[result.tubeIndex];
      const topBall = getTopBallElement(tubeEl);
      syncTubeVisualState(result.tubeIndex);
      playSelect();
      if (topBall) {
        await animateSelect(topBall);
      }
      return;
    }

    if (result.type === 'deselect') {
      const tubeEl = tubeEls[result.tubeIndex];
      const topBall = getTopBallElement(tubeEl);
      syncTubeVisualState(result.tubeIndex);
      playDeselect();
      if (topBall) {
        await animateDeselect(topBall);
      }
      return;
    }

    if (result.type === 'redirect') {
      const fromTubeEl = tubeEls[result.from];
      const toTubeEl = tubeEls[result.to];
      const fromTopBall = getTopBallElement(fromTubeEl);

      // Remove destaque visual do tubo de origem antes de retornar sua esfera.
      fromTubeEl?.classList.remove('is-selected');
      fromTubeEl?.setAttribute('aria-selected', 'false');
      playInvalid();

      /** @type {Promise<void>[]} */
      const feedback = [];
      if (fromTopBall) {
        feedback.push(animateDeselect(fromTopBall));
      }
      if (toTubeEl) {
        feedback.push(animateInvalidShake(toTubeEl));
      }
      await Promise.all(feedback);

      syncTubeVisualState(result.from);

      if (result.nextSelectedTube !== null) {
        const nextTubeEl = tubeEls[result.nextSelectedTube];
        const nextTopBall = getTopBallElement(nextTubeEl);
        syncTubeVisualState(result.nextSelectedTube);
        if (nextTopBall) {
          await animateSelect(nextTopBall);
        }
      }
      return;
    }

    // result.type === 'move'
    const fromTubeEl = tubeEls[result.from];
    const toTubeEl = tubeEls[result.to];
    const movingBall = getTopBallElement(fromTubeEl);

    // Desmarca seleção no tubo de origem mantendo geometria estável durante a medição.
    fromTubeEl?.classList.remove('is-selected');
    fromTubeEl?.setAttribute('aria-selected', 'false');

    if (movingBall && fromTubeEl && toTubeEl) {
      await animateTransfer(movingBall, fromTubeEl, toTubeEl);
    } else {
      renderBoard();
    }

    playLand();
    syncTubeVisualState(result.from);
    syncTubeVisualState(result.to);

    if (result.completedTube !== null && toTubeEl) {
      playTubeComplete();
      void burstAtTube(toTubeEl, { colorKey: result.color });
    }

    if (result.isWon) {
      // Salva avanço imediatamente para preservar progresso mesmo ao fechar no modal (RF-008).
      saveCurrentLevelIndex(getNextLevelIndex(state.levelIndex));
      playVictory();
      void burstVictory(boardEl);

      clearVictoryTimer();
      victoryTimerId = setTimeout(() => {
        victoryTimerId = null;
        if (state.isWon) {
          openVictoryModal();
        }
      }, 280);
    }
  } finally {
    state = setAnimating(state, false);
    syncHud();
  }
}

/**
 * Reverte a última jogada com animação reversa (BR-008, RF-006).
 */
async function handleUndo() {
  unlockAudio();

  if (!canUndo(state)) {
    return;
  }

  const lastMove = getLastMove(state);
  if (!lastMove) {
    return;
  }

  // Se havia seleção ativa, devolve visualmente antes de desfazer o movimento.
  const prevSelected = state.selectedTube;
  if (prevSelected !== null) {
    const prevTubeEl = tubeEls[prevSelected];
    prevTubeEl?.classList.remove('is-selected');
    prevTubeEl?.setAttribute('aria-selected', 'false');
    getTopBallElement(prevTubeEl)?.classList.remove('is-selected');
  }

  closeVictoryModal();

  const nextState = undoMove(state);
  state = setAnimating(nextState, true);
  syncHud();

  try {
    const fromTubeEl = tubeEls[lastMove.to];
    const toTubeEl = tubeEls[lastMove.from];
    const ballEl = getTopBallElement(fromTubeEl);

    playDeselect();
    if (ballEl && fromTubeEl && toTubeEl) {
      await animateTransfer(ballEl, fromTubeEl, toTubeEl);
    } else {
      renderBoard();
    }

    playLand();
    syncTubeVisualState(lastMove.to);
    syncTubeVisualState(lastMove.from);
  } finally {
    state = setAnimating(state, false);
    syncHud();
  }
}

/**
 * Restaura a fase atual ao estado inicial (BR-009, RF-007).
 */
function handleReset() {
  unlockAudio();

  if (state.isAnimating) {
    return;
  }

  closeVictoryModal();
  state = resetLevel(state);
  playDeselect();
  renderBoard();
}

/**
 * Alterna o estado de som e persiste a preferência (RF-008, RF-009).
 */
function handleToggleSound() {
  const enabled = toggleSound();
  saveAudioPreferences({ soundEnabled: enabled });
  syncSoundButton(enabled);

  if (enabled) {
    unlockAudio();
    playSelect();
  }
}

/**
 * Avança para a próxima fase (ou reinicia o ciclo após a última).
 */
function handleNextLevel() {
  unlockAudio();
  playSelect();
  loadLevel(getNextLevelIndex(state.levelIndex), { persist: true });
}

/**
 * Inicializa preferências, fase persistida e listeners de interação.
 */
function init() {
  const progress = loadProgress();
  configureAudio({
    soundEnabled: progress.soundEnabled,
    hapticsEnabled: progress.hapticsEnabled,
  });
  syncSoundButton(progress.soundEnabled);

  loadLevel(progress.levelIndex, { persist: false });

  boardEl.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const tubeEl = target.closest('.tube');
    if (!(tubeEl instanceof HTMLElement)) {
      return;
    }

    const rawIndex = tubeEl.dataset.tubeIndex;
    const index = rawIndex !== undefined ? Number.parseInt(rawIndex, 10) : Number.NaN;
    if (Number.isNaN(index)) {
      return;
    }

    void handleTubeTap(index);
  });

  undoBtn.addEventListener('click', () => {
    void handleUndo();
  });

  resetBtn.addEventListener('click', handleReset);
  soundBtn.addEventListener('click', handleToggleSound);
  nextLevelBtn.addEventListener('click', handleNextLevel);

  // Desbloqueio preventivo no primeiro gesto (melhor resposta no Android).
  document.addEventListener('pointerdown', () => unlockAudio(), {
    once: true,
    passive: true,
  });
}

init();
