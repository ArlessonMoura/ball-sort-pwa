// @ts-check

/**
 * @fileoverview Motor de animações baseado na Web Animations API (WAAPI).
 * Restrito a propriedades compostas por GPU (`transform`, `opacity` — RNF-001).
 * Implementa a estratégia de slot fantasma da ADR-002 em `animateTransfer`.
 */

/**
 * Opções para `animateSelect`.
 * @typedef {{
 *   readonly liftPx?: number,
 *   readonly durationMs?: number,
 * }} SelectAnimationOptions
 */

/**
 * Opções para `animateDeselect`.
 * @typedef {{
 *   readonly durationMs?: number,
 * }} DeselectAnimationOptions
 */

/**
 * Opções para `animateTransfer`.
 * @typedef {{
 *   readonly durationMs?: number,
 *   readonly commitDom?: boolean,
 *   readonly clearancePx?: number,
 * }} TransferAnimationOptions
 */

/**
 * Opções para `animateInvalidShake`.
 * @typedef {{
 *   readonly amplitudePx?: number,
 *   readonly durationMs?: number,
 * }} ShakeAnimationOptions
 */

/**
 * Durações padrão (ms) ajustadas para resposta tátil e 60fps.
 * @type {Readonly<{
 *   select: number,
 *   deselect: number,
 *   transferMin: number,
 *   transferMax: number,
 *   shake: number,
 * }>}
 */
export const DEFAULT_DURATIONS = Object.freeze({
  select: 200,
  deselect: 210,
  transferMin: 440,
  transferMax: 620,
  shake: 260,
});

/**
 * Verifica se o dispositivo prefere movimento reduzido.
 * @returns {boolean}
 */
function prefersReducedMotion() {
  if (typeof globalThis.matchMedia !== 'function') {
    return false;
  }

  return globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Lê o valor computado de `--ball-lift` do elemento (fallback proporcional à altura).
 * @param {HTMLElement} ballEl
 * @returns {number}
 */
function resolveLiftDistance(ballEl) {
  if (typeof globalThis.getComputedStyle === 'function') {
    const raw = globalThis.getComputedStyle(ballEl).getPropertyValue('--ball-lift').trim();
    const parsed = Number.parseFloat(raw);
    if (Number.isFinite(parsed) && parsed > 0) {
      return parsed;
    }
  }

  const height = ballEl.getBoundingClientRect().height;
  return height > 0 ? height * 0.68 : 0;
}

/**
 * Cancela animações WAAPI ativas em um elemento sem gerar erros.
 * @param {HTMLElement} element
 */
function cancelActiveAnimations(element) {
  if (typeof element.getAnimations !== 'function') {
    return;
  }

  for (const animation of element.getAnimations()) {
    animation.cancel();
  }
}

/**
 * Executa uma animação WAAPI aguardando conclusão de forma segura contra `AbortError`.
 * @param {HTMLElement} element
 * @param {Keyframe[]} keyframes
 * @param {KeyframeAnimationOptions} options
 * @returns {Promise<void>}
 */
async function runAnimation(element, keyframes, options) {
  if (typeof element.animate !== 'function' || prefersReducedMotion()) {
    return;
  }

  const animation = element.animate(keyframes, options);
  try {
    await animation.finished;
  } catch {
    // Cancelamento intencional ou reinício de animação não deve propagar rejeição.
  }
}

/**
 * Calcula a posição Y atual (em px) aplicada via `transform` a partir de uma matriz CSS.
 * @param {HTMLElement} element
 * @returns {number}
 */
function readCurrentTranslateY(element) {
  if (typeof globalThis.getComputedStyle !== 'function') {
    return 0;
  }

  const transform = globalThis.getComputedStyle(element).transform;
  if (!transform || transform === 'none') {
    return 0;
  }

  if (typeof DOMMatrixReadOnly === 'function') {
    return new DOMMatrixReadOnly(transform).m42;
  }

  return 0;
}

/**
 * Eleva suavemente a esfera selecionada com leve estiramento vertical (RF-002).
 * Mantém a classe `.is-selected` ao final para sustentar o estado elevado.
 * @param {HTMLElement} ballEl
 * @param {SelectAnimationOptions} [options]
 * @returns {Promise<void>}
 */
export async function animateSelect(ballEl, options = {}) {
  const fromY = readCurrentTranslateY(ballEl);
  const liftPx = options.liftPx ?? resolveLiftDistance(ballEl);
  const targetY = -liftPx;
  const duration = options.durationMs ?? DEFAULT_DURATIONS.select;

  cancelActiveAnimations(ballEl);
  ballEl.classList.add('is-selected');

  const overshoot = liftPx * 0.12;

  await runAnimation(
    ballEl,
    [
      { transform: `translate3d(0, ${fromY}px, 0) scale(1, 1)` },
      { transform: `translate3d(0, ${targetY - overshoot}px, 0) scale(0.95, 1.07)`, offset: 0.65 },
      { transform: `translate3d(0, ${targetY}px, 0) scale(1, 1)` },
    ],
    {
      duration,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    }
  );
}

/**
 * Devolve a esfera selecionada à posição de repouso com compressão sutil (RF-002).
 * @param {HTMLElement} ballEl
 * @param {DeselectAnimationOptions} [options]
 * @returns {Promise<void>}
 */
export async function animateDeselect(ballEl, options = {}) {
  const fromY = readCurrentTranslateY(ballEl);
  const duration = options.durationMs ?? DEFAULT_DURATIONS.deselect;

  cancelActiveAnimations(ballEl);
  ballEl.classList.remove('is-selected');

  if (Math.abs(fromY) < 0.5) {
    return;
  }

  const ballHeight = ballEl.getBoundingClientRect().height;
  const microDip = ballHeight * 0.03;
  const microSquash = ballHeight * 0.05;

  await runAnimation(
    ballEl,
    [
      { transform: `translate3d(0, ${fromY}px, 0) scale(1, 1)` },
      { transform: `translate3d(0, ${microDip}px, 0) scale(0.95, 1.06)`, offset: 0.62 },
      { transform: `translate3d(0, ${microSquash}px, 0) scale(1.1, 0.89)`, offset: 0.82 },
      { transform: 'translate3d(0, 0, 0) scale(1, 1)' },
    ],
    {
      duration,
      easing: 'cubic-bezier(0.32, 0, 0.67, 0)',
    }
  );
}

/**
 * Gera os keyframes parabólicos e de *squash & stretch* para o voo entre tubos.
 * @param {number} startX
 * @param {number} startY
 * @param {number} liftExitY
 * @param {number} targetAboveY
 * @param {number} endX
 * @param {number} endY
 * @param {number} arcExtraPx
 * @returns {Keyframe[]}
 */
function buildTransferKeyframes(
  startX,
  startY,
  liftExitY,
  targetAboveY,
  endX,
  endY,
  arcExtraPx,
  ballHeight
) {
  const squashOffset = ballHeight * 0.045;
  const reboundOffset = ballHeight * 0.03;
  /** @type {Keyframe[]} */
  const keyframes = [
    {
      transform: `translate3d(${startX}px, ${startY}px, 0) scale(1, 1)`,
      offset: 0,
    },
    {
      transform: `translate3d(${startX}px, ${liftExitY}px, 0) scale(0.93, 1.09)`,
      offset: 0.2,
    },
  ];

  // Amostragem suave da parábola entre o topo de origem e o topo de destino.
  const arcSamples = 4;
  const startOffset = 0.2;
  const endOffset = 0.68;

  for (let i = 1; i <= arcSamples; i += 1) {
    const t = i / (arcSamples + 1);
    const x = startX + (endX - startX) * t;
    const baseArcY = liftExitY + (targetAboveY - liftExitY) * t;
    const parabola = 4 * t * (1 - t) * arcExtraPx;
    const y = baseArcY - parabola;
    const offset = Number((startOffset + (endOffset - startOffset) * t).toFixed(3));
    const stretchX = 1 + (0.04 * (1 - Math.abs(0.5 - t) * 2));
    const stretchY = 1 / stretchX;

    keyframes.push({
      transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${stretchX.toFixed(3)}, ${stretchY.toFixed(3)})`,
      offset,
    });
  }

  keyframes.push(
    {
      transform: `translate3d(${endX}px, ${targetAboveY}px, 0) scale(0.96, 1.06)`,
      offset: endOffset,
    },
    {
      transform: `translate3d(${endX}px, ${endY}px, 0) scale(0.9, 1.13)`,
      offset: 0.87,
    },
    {
      transform: `translate3d(${endX}px, ${endY + squashOffset}px, 0) scale(1.16, 0.84)`,
      offset: 0.93,
    },
    {
      transform: `translate3d(${endX}px, ${endY - reboundOffset}px, 0) scale(0.96, 1.05)`,
      offset: 0.97,
    },
    {
      transform: `translate3d(${endX}px, ${endY}px, 0) scale(1, 1)`,
      offset: 1,
    }
  );

  return keyframes;
}

/**
 * Transfere a esfera do topo de `fromTubeEl` para `toTubeEl` em arco parabólico
 * usando slot fantasma (`visibility: hidden`) para evitar saltos de layout (ADR-002, RF-003).
 *
 * @param {HTMLElement} ballEl
 * @param {HTMLElement} fromTubeEl
 * @param {HTMLElement} toTubeEl
 * @param {TransferAnimationOptions} [options]
 * @returns {Promise<void>}
 */
export async function animateTransfer(ballEl, fromTubeEl, toTubeEl, options = {}) {
  const commitDom = options.commitDom ?? true;
  const visualStartRect = ballEl.getBoundingClientRect();

  // Remove estado elevado para medir a caixa base real (transform: none).
  cancelActiveAnimations(ballEl);
  ballEl.classList.remove('is-selected');

  const baseRect = ballEl.getBoundingClientRect();
  const startX = visualStartRect.left - baseRect.left;
  const startY = visualStartRect.top - baseRect.top;

  // Insere o slot fantasma invisível no destino antes de calcular o delta.
  const placeholder = document.createElement('div');
  placeholder.className = 'ball is-placeholder';
  placeholder.setAttribute('aria-hidden', 'true');
  toTubeEl.appendChild(placeholder);

  const prevTubeZIndex = fromTubeEl.style.zIndex;

  try {
    const targetRect = placeholder.getBoundingClientRect();
    const fromRimY = fromTubeEl.getBoundingClientRect().top;
    const toRimY = toTubeEl.getBoundingClientRect().top;
    const ballHeight = baseRect.height || visualStartRect.height;

    const endX = targetRect.left - baseRect.left;
    const endY = targetRect.top - baseRect.top;
    const clearance = options.clearancePx ?? ballHeight * 0.45;

    const fromExitViewportY = fromRimY - ballHeight - clearance;
    const toEntryViewportY = toRimY - ballHeight - clearance;
    const liftExitY = Math.min(startY, fromExitViewportY - baseRect.top);
    const targetAboveY = Math.min(endY, toEntryViewportY - baseRect.top);

    const distance = Math.hypot(endX - startX, endY - startY);
    const arcExtraPx = Math.min(
      ballHeight * 1.1,
      Math.max(ballHeight * 0.32, distance * 0.14)
    );
    const duration =
      options.durationMs ??
      Math.round(
        Math.min(
          DEFAULT_DURATIONS.transferMax,
          Math.max(DEFAULT_DURATIONS.transferMin, 360 + distance * 0.65)
        )
      );

    // Garante que o tubo de origem sobreponha os irmãos durante o voo (stacking context).
    fromTubeEl.style.zIndex = '40';
    ballEl.classList.add('is-flying');

    const keyframes = buildTransferKeyframes(
      startX,
      startY,
      liftExitY,
      targetAboveY,
      endX,
      endY,
      arcExtraPx,
      ballHeight
    );

    await runAnimation(ballEl, keyframes, {
      duration,
      easing: 'linear',
    });
  } finally {
    ballEl.classList.remove('is-flying');
    fromTubeEl.style.zIndex = prevTubeZIndex;

    if (commitDom && placeholder.parentNode === toTubeEl) {
      toTubeEl.replaceChild(ballEl, placeholder);
    } else if (placeholder.parentNode) {
      placeholder.parentNode.removeChild(placeholder);
    }
  }
}

/**
 * Executa tremor horizontal sutil (GPU-only) para feedback de ação inválida.
 * @param {HTMLElement} element
 * @param {ShakeAnimationOptions} [options]
 * @returns {Promise<void>}
 */
export async function animateInvalidShake(element, options = {}) {
  const rectWidth = element.getBoundingClientRect().width;
  const amp = options.amplitudePx ?? Math.max(2, rectWidth * 0.12);
  const duration = options.durationMs ?? DEFAULT_DURATIONS.shake;

  cancelActiveAnimations(element);

  await runAnimation(
    element,
    [
      { transform: 'translate3d(0, 0, 0)', offset: 0 },
      { transform: `translate3d(${-amp}px, 0, 0)`, offset: 0.18 },
      { transform: `translate3d(${amp}px, 0, 0)`, offset: 0.36 },
      { transform: `translate3d(${-(amp * 0.65).toFixed(2)}px, 0, 0)`, offset: 0.56 },
      { transform: `translate3d(${(amp * 0.45).toFixed(2)}px, 0, 0)`, offset: 0.74 },
      { transform: `translate3d(${-(amp * 0.2).toFixed(2)}px, 0, 0)`, offset: 0.88 },
      { transform: 'translate3d(0, 0, 0)', offset: 1 },
    ],
    {
      duration,
      easing: 'ease-out',
    }
  );
}
