// @ts-check

/**
 * @fileoverview Orquestração principal do Ball Sort PWA v2.0.
 * Ponte exclusiva entre eventos DOM, motor lógico (`src/game/`) e
 * efeitos sensoriais (`src/juice/`).
 */

import './style.css';
import {
  canUndo,
  createInitialState,
  getLastMove,
  getTopBall,
  isBallHidden,
  isTubeComplete,
  resetLevel,
  resolveTubeInteraction,
  setAnimating,
  undoMove,
} from './game/state.js';
import {
  advanceProgress,
  createProgressForLevel,
  hasSavedProgress,
  loadProgress,
  resolveStageDescriptor,
  saveAudioPreferences,
  saveProgress,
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
 * @typedef {import('./game/levels.js').PlayerProgress} PlayerProgress
 * @typedef {import('./game/levels.js').StageDescriptor} StageDescriptor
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

/** @type {HTMLButtonElement} */
const levelPickerBtn = requireElement('btn-level-picker');
/** @type {HTMLElement} */
const startModalEl = requireElement('start-modal');
/** @type {HTMLButtonElement} */
const continueBtn = requireElement('btn-continue');
/** @type {HTMLElement} */
const boardEl = requireElement('board');
/** @type {HTMLElement} */
const levelNumberEl = requireElement('level-number');
/** @type {HTMLElement} */
const levelStageEl = requireElement('level-stage');
/** @type {HTMLElement} */
const badgeUltraEl = requireElement('badge-ultra');
/** @type {HTMLElement} */
const badgeMysteryEl = requireElement('badge-mystery');
/** @type {HTMLElement} */
const badgeSingleEmptyEl = requireElement('badge-single-empty');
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

/** @type {PlayerProgress} */
let currentProgress = loadProgress();

/** @type {StageDescriptor} */
let currentDescriptor = resolveStageDescriptor(currentProgress);

/** @type {GameState} */
let state = createInitialState(
  currentDescriptor.tubes,
  currentDescriptor.levelIndex,
  currentDescriptor.hiddenMasks
);

/** @type {HTMLElement} */
const boardStageEl = /** @type {HTMLElement} */ (
  document.querySelector('.board-stage') ?? boardEl
);
/** @type {HTMLButtonElement[]} */
let tubeEls = [];

/** @type {number} */
let currentCols = 0;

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
 * Cria um elemento DOM de esfera estilizada (respeitando BR-013 / RNF-007 para esferas ocultas).
 * @param {BallColor} color
 * @param {boolean} [isHidden=false]
 * @returns {HTMLSpanElement}
 */
function createBallElement(color, isHidden = false) {
  const ballEl = document.createElement('span');
  if (isHidden) {
    ballEl.className = 'ball is-hidden';
  } else {
    ballEl.className = `ball ball--${color}`;
    ballEl.dataset.color = color;
  }
  ballEl.setAttribute('aria-hidden', 'true');
  return ballEl;
}

/**
 * Atualiza o aspecto visual de uma esfera existente (oculta vs revelada).
 * @param {HTMLElement} ballEl
 * @param {BallColor} color
 * @param {boolean} isHidden
 */
function syncBallElement(ballEl, color, isHidden) {
  if (isHidden) {
    ballEl.className = 'ball is-hidden';
    delete ballEl.dataset.color;
  } else {
    ballEl.className = `ball ball--${color}`;
    ballEl.dataset.color = color;
  }
}

/**
 * Gera uma descrição acessível para leitores de tela sem vazar cores ocultas (BR-013, RNF-007).
 * @param {number} index
 * @returns {string}
 */
function buildTubeAriaLabel(index) {
  const tube = state.tubes[index];
  const number = index + 1;

  if (!tube || tube.length === 0) {
    return `Tubo ${number}: vazio`;
  }

  if (isTubeComplete(tube, state.hiddenMasks[index])) {
    return `Tubo ${number}: completo com 4 esferas ${tube[0]}`;
  }

  const top = getTopBall(tube);
  return `Tubo ${number}: ${tube.length} esferas, topo ${top}`;
}

/**
 * Atualiza classes visuais, visibilidade das esferas e atributos ARIA de um único tubo.
 * @param {number} index
 */
function syncTubeVisualState(index) {
  const tubeEl = tubeEls[index];
  const tube = state.tubes[index];
  if (!tubeEl || !tube) {
    return;
  }

  const selected = state.selectedTube === index;
  const complete = isTubeComplete(tube, state.hiddenMasks[index]);

  tubeEl.classList.toggle('is-selected', selected);
  tubeEl.classList.toggle('is-complete', complete);
  tubeEl.setAttribute('aria-selected', selected ? 'true' : 'false');
  tubeEl.setAttribute('aria-label', buildTubeAriaLabel(index));

  const ballEls = tubeEl.querySelectorAll('.ball:not(.is-placeholder)');
  for (let j = 0; j < ballEls.length && j < tube.length; j += 1) {
    const ballEl = /** @type {HTMLElement} */ (ballEls[j]);
    const color = tube[j];
    const hidden = isBallHidden(state, index, j);
    syncBallElement(ballEl, color, hidden);
  }
}

/**
 * Atualiza os controles do HUD e os badges do nível atual (RF-006, RF-010, RF-013).
 */
function syncHud() {
  if (currentDescriptor.levelNumber === 12) {
    levelNumberEl.textContent = 'Pro';
  } else if (currentDescriptor.mode === 'ultra') {
    levelNumberEl.textContent = 'Ultra';
  } else if (currentDescriptor.levelNumber >= 13) {
    levelNumberEl.textContent = 'Expert';
  } else {
    levelNumberEl.textContent = String(currentDescriptor.levelNumber);
  }

  if (currentDescriptor.stageCount > 1) {
    levelStageEl.hidden = false;
    levelStageEl.textContent = `${currentDescriptor.stageIndex + 1}/${currentDescriptor.stageCount}`;
  } else {
    levelStageEl.hidden = true;
  }

  badgeUltraEl.hidden = currentDescriptor.mode !== 'ultra';
  badgeMysteryEl.hidden = !currentDescriptor.mystery;
  badgeSingleEmptyEl.hidden = !currentDescriptor.singleEmpty;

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
 * Reorganiza os elementos `.tube` existentes em fileiras explícitas `.board-row`
 * com `flex-wrap: nowrap`, tornando matematicamente impossível qualquer quebra
 * indesejada por arredondamento subpixel do navegador.
 * @param {number} cols
 */
function layoutTubeRows(cols) {
  if (tubeEls.length === 0) {
    boardEl.replaceChildren();
    currentCols = 0;
    return;
  }

  const safeCols = Math.max(1, Math.min(tubeEls.length, cols));
  if (
    safeCols === currentCols &&
    boardEl.firstElementChild?.classList.contains('board-row')
  ) {
    return;
  }

  currentCols = safeCols;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < tubeEls.length; i += safeCols) {
    const rowEl = document.createElement('div');
    rowEl.className = 'board-row';
    const end = Math.min(tubeEls.length, i + safeCols);
    for (let j = i; j < end; j += 1) {
      rowEl.appendChild(tubeEls[j]);
    }
    fragment.appendChild(rowEl);
  }
  boardEl.replaceChildren(fragment);
}

/**
 * Ajusta proporcionalmente o tabuleiro inteiro (esferas, tubos, bordas, gaps e
 * folga de elevação) para caber exatamente na área útil da `.board-stage` em
 * qualquer viewport (`320×460` até desktop). Todas as medidas internas derivam
 * como frações exatas de `--ball-size` e cada fileira é agrupada em `.board-row`
 * (`flex-wrap: nowrap`) para eliminar quebras por arredondamento subpixel.
 */
function fitBoardToStage() {
  const tubeCount = state.tubes.length;
  if (tubeCount === 0) {
    return;
  }

  const stageRect = boardStageEl.getBoundingClientRect();
  const stageW = stageRect.width;
  const stageH = stageRect.height;
  if (stageW <= 0 || stageH <= 0) {
    return;
  }

  // Frações puras (100% proporcionais a `ball` — zero medidas fixas de layout).
  const padXRatio = 0.12;
  const padTopRatio = 0.18;
  const padBottomRatio = 0.14;
  const ballGapRatio = 0.09;
  const borderRatio = 0.04;
  const maxBorderAllowance = 2; // pior caso do clamp(1.25px, 0.04*ball, 2px) em CSS
  const lipOffsetRatio = 0.07; // 7% para cada lado
  const liftRatio = 0.68;
  const rowGapExtraRatio = 0.12;
  const tubeWRatio = 1 + padXRatio * 2;
  const tubeHRatio = 4 + ballGapRatio * 3 + padTopRatio + padBottomRatio;
  const lipTotalRatio = lipOffsetRatio * 2;

  const usableH = stageH * 0.96; // folga inferior proporcional (4%)
  const usableW = stageW * 0.98; // folga lateral proporcional (2%)
  const maxBallCap = Math.min(stageW * 0.15, stageH * 0.14);

  /**
   * @type {{
   *   rows: number,
   *   cols: number,
   *   waste: number,
   *   ball: number,
   *   colGapRatio: number,
   *   ballLift: number,
   * } | null}
   */
  let best = null;

  for (let rows = 1; rows <= Math.min(4, tubeCount); rows += 1) {
    const cols = Math.ceil(tubeCount / rows);
    if (cols > 6 && tubeCount >= 13 && rows < 3) {
      continue;
    }

    const colGapRatio = cols >= 6 ? 0.18 : 0.24;
    const rowGapRatio = liftRatio * 0.85 + rowGapExtraRatio;

    const widthFactor = cols * tubeWRatio + (cols - 1) * colGapRatio + lipTotalRatio;
    const heightFactor = liftRatio + rows * tubeHRatio + (rows - 1) * rowGapRatio;

    // Desconta pior caso de borda (2px) para garantir zero estouro em qualquer DPR.
    const widthAvail = usableW - cols * maxBorderAllowance * 2;
    const heightAvail = usableH - rows * maxBorderAllowance;
    if (widthAvail <= 0 || heightAvail <= 0) {
      continue;
    }

    const rawBall = Math.min(widthAvail / widthFactor, heightAvail / heightFactor, maxBallCap);
    const ball = Math.floor(rawBall * 10) / 10;
    if (ball <= 0) {
      continue;
    }

    const ballLift = ball * liftRatio;
    const waste = rows * cols - tubeCount;

    // Prioriza maior tamanho de esfera; em empate (~2%), prefere menos fileiras (mais horizontal) e menos sobra.
    const isBetter =
      !best ||
      ball > best.ball * 1.02 ||
      (Math.abs(ball - best.ball) <= best.ball * 0.02 &&
        (rows < best.rows || (rows === best.rows && waste < best.waste)));

    if (isBetter) {
      best = {
        rows,
        cols,
        waste,
        ball,
        colGapRatio,
        ballLift,
      };
    }
  }

  if (!best) {
    return;
  }

  // Aplica apenas variáveis base; tubo, borda, gaps e reflexo derivam em CSS via calc().
  const targetStyle = boardEl.style;
  const borderW = Math.min(maxBorderAllowance, Math.max(1.25, best.ball * borderRatio));
  boardStageEl.style.setProperty('--ball-lift', `${best.ballLift}px`);
  targetStyle.setProperty('--ball-size', `${best.ball}px`);
  targetStyle.setProperty('--ball-lift', `${best.ballLift}px`);
  targetStyle.setProperty('--tube-border-w', `${borderW.toFixed(2)}px`);
  targetStyle.setProperty(
    '--board-col-gap',
    `calc(var(--ball-size) * ${best.colGapRatio})`
  );

  // Agrupa tubos nas fileiras exatas escolhidas — nunca quebra em subpixel.
  layoutTubeRows(best.cols);
}

/**
 * Renderiza todos os tubos e esferas da partida atual aplicando densidade adaptativa (RF-001, RNF-003).
 */
function renderBoard() {
  tubeEls = [];
  currentCols = 0;

  // Ajusta densidade do tabuleiro conforme contagem de tubos (ADR-006)
  const tubeCount = state.tubes.length;
  let density = 'standard';
  if (tubeCount >= 13) {
    density = 'ultra';
  } else if (tubeCount >= 9) {
    density = 'compact';
  }
  boardEl.dataset.density = density;

  for (let i = 0; i < state.tubes.length; i += 1) {
    const tube = state.tubes[i];
    const tubeEl = document.createElement('button');
    tubeEl.type = 'button';
    tubeEl.className = 'tube';
    tubeEl.dataset.tubeIndex = String(i);

    for (let j = 0; j < tube.length; j += 1) {
      const hidden = isBallHidden(state, i, j);
      tubeEl.appendChild(createBallElement(tube[j], hidden));
    }

    tubeEls.push(tubeEl);
  }

  // Insere inicialmente em fileiras (fitBoardToStage reagrupa exatamente após medir).
  const initialCols = tubeCount >= 13 ? 5 : tubeCount >= 6 ? Math.ceil(tubeCount / 2) : tubeCount;
  layoutTubeRows(initialCols);

  for (let i = 0; i < tubeEls.length; i += 1) {
    syncTubeVisualState(i);
    if (state.selectedTube === i) {
      getTopBallElement(tubeEls[i])?.classList.add('is-selected');
    }
  }

  syncHud();
  fitBoardToStage();
}

/**
 * Exibe o modal de vitória com descrições adaptadas ao modo/estágio (RF-005, RF-013).
 */
function openVictoryModal() {
  if (currentDescriptor.mode === 'ultra') {
    victorySubtitleEl.textContent = 'Incrível! Você superou um Nível Ultra!';
    nextLevelBtn.textContent = 'Próximo nível';
  } else if (
    currentDescriptor.stageCount > 1 &&
    currentDescriptor.stageIndex + 1 < currentDescriptor.stageCount
  ) {
    const name = currentDescriptor.levelNumber === 12 ? 'Pro' : `Nível ${currentDescriptor.levelNumber}`;
    victorySubtitleEl.textContent = `Partida ${currentDescriptor.stageIndex + 1} de ${currentDescriptor.stageCount} do ${name} concluída!`;
    nextLevelBtn.textContent = 'Próxima partida';
  } else {
    const name = currentDescriptor.levelNumber === 12 ? 'Pro' : currentDescriptor.levelNumber >= 13 ? 'Expert' : `Nível ${currentDescriptor.levelNumber}`;
    victorySubtitleEl.textContent = `${name} concluído com sucesso.`;
    nextLevelBtn.textContent = 'Próximo nível';
  }

  victoryModalEl.hidden = false;
  victoryModalEl.setAttribute('aria-hidden', 'false');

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
 * Carrega e inicializa uma partida/nível a partir do progresso (RF-008, RF-010, RF-011).
 * @param {PlayerProgress} progress
 */
function loadStage(progress) {
  closeVictoryModal();
  currentProgress = progress;
  currentDescriptor = resolveStageDescriptor(currentProgress);

  state = createInitialState(
    currentDescriptor.tubes,
    currentDescriptor.levelIndex,
    currentDescriptor.hiddenMasks
  );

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
      // Salva o avanço da partida/nível imediatamente na vitória (RF-008).
      const nextProgress = advanceProgress(currentProgress);
      saveProgress(nextProgress);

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
 * Reverte a última jogada com animação reversa (BR-008, BR-013, RF-006).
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
  currentProgress = saveAudioPreferences({ soundEnabled: enabled });
  syncSoundButton(enabled);

  if (enabled) {
    unlockAudio();
    playSelect();
  }
}

/**
 * Avança para a próxima partida/nível (RF-008, RF-010, RF-011).
 */
function handleNextLevel() {
  unlockAudio();
  playSelect();
  const nextProgress = state.isWon
    ? loadProgress()
    : advanceProgress(currentProgress);
  saveProgress(nextProgress);
  loadStage(nextProgress);
}

/**
 * Formata o rótulo legível do nível/estágio atual para exibição no seletor.
 * @param {StageDescriptor} descriptor
 * @returns {string}
 */
function formatDescriptorLabel(descriptor) {
  if (descriptor.levelNumber === 12) {
    return `Pro (${descriptor.stageIndex + 1}/${descriptor.stageCount})`;
  }
  if (descriptor.mode === 'ultra') {
    return 'Ultra';
  }
  if (descriptor.levelNumber >= 13) {
    return 'Expert';
  }
  if (descriptor.stageCount > 1) {
    return `Nível ${descriptor.levelNumber} (${descriptor.stageIndex + 1}/${descriptor.stageCount})`;
  }
  return `Nível ${descriptor.levelNumber}`;
}

/**
 * Abre o seletor de nível inicial (na abertura do app ou via botão do HUD).
 * @param {{ readonly showContinue?: boolean }} [options]
 */
function openStartModal(options = {}) {
  closeVictoryModal();
  const showContinue = Boolean(options.showContinue);

  if (showContinue) {
    continueBtn.hidden = false;
    continueBtn.textContent = `Continuar · ${formatDescriptorLabel(currentDescriptor)}`;
  } else {
    continueBtn.hidden = true;
  }

  const chips = startModalEl.querySelectorAll('.level-chip');
  for (const node of chips) {
    if (!(node instanceof HTMLElement)) {
      continue;
    }
    const lvl = Number.parseInt(node.dataset.level ?? '', 10);
    const chipMode = node.dataset.mode;
    const isCurrent =
      showContinue &&
      ((lvl === 13 && currentDescriptor.levelNumber >= 13 && chipMode === currentDescriptor.mode) ||
        (lvl < 13 && lvl === currentDescriptor.levelNumber));
    node.classList.toggle('is-current', isCurrent);
    node.setAttribute('aria-current', isCurrent ? 'true' : 'false');
  }

  startModalEl.hidden = false;
  startModalEl.setAttribute('aria-hidden', 'false');

  requestAnimationFrame(() => {
    startModalEl.classList.add('is-open');
    if (showContinue) {
      continueBtn.focus({ preventScroll: true });
    }
  });
}

/**
 * Fecha imediatamente o seletor de nível inicial.
 */
function closeStartModal() {
  startModalEl.classList.remove('is-open');
  startModalEl.setAttribute('aria-hidden', 'true');
  startModalEl.hidden = true;
}

/**
 * Inicia o jogo a partir do nível selecionado no modal (`RF-015`, `BR-017`).
 * @param {number} levelNumber
 * @param {'standard' | 'ultra' | undefined} forceMode
 */
function handleSelectStartingLevel(levelNumber, forceMode) {
  unlockAudio();
  playSelect();
  const nextProgress = createProgressForLevel(currentProgress, {
    levelNumber,
    forceMode,
  });
  saveProgress(nextProgress);
  closeStartModal();
  loadStage(nextProgress);
}

/**
 * Fecha o modal inicial retomando exatamente o progresso atual.
 */
function handleContinueGame() {
  unlockAudio();
  playSelect();
  closeStartModal();
}

/**
 * Inicializa preferências, fase persistida, seletor de nível inicial e listeners.
 */
function init() {
  const hasSaved = hasSavedProgress();
  currentProgress = loadProgress();
  configureAudio({
    soundEnabled: currentProgress.soundEnabled,
    hapticsEnabled: currentProgress.hapticsEnabled,
  });
  syncSoundButton(currentProgress.soundEnabled);

  loadStage(currentProgress);
  openStartModal({ showContinue: hasSaved });

  levelPickerBtn.addEventListener('click', () => {
    if (state.isAnimating) {
      return;
    }
    unlockAudio();
    playSelect();
    openStartModal({ showContinue: true });
  });

  continueBtn.addEventListener('click', handleContinueGame);

  startModalEl.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const chip = target.closest('.level-chip');
    if (!(chip instanceof HTMLElement)) {
      return;
    }

    const levelNumber = Number.parseInt(chip.dataset.level ?? '', 10);
    if (Number.isNaN(levelNumber)) {
      return;
    }

    const rawMode = chip.dataset.mode;
    const forceMode =
      rawMode === 'ultra' || rawMode === 'standard' ? rawMode : undefined;
    handleSelectStartingLevel(levelNumber, forceMode);
  });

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

  // Mantém o tabuleiro ajustado à viewport em rotações e redimensionamentos (RNF-008).
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(() => {
      fitBoardToStage();
    });
    observer.observe(boardStageEl);
  }
  window.addEventListener('resize', fitBoardToStage, { passive: true });
  window.addEventListener('orientationchange', fitBoardToStage, { passive: true });
}

init();
