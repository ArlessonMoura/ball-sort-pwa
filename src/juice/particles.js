// @ts-check

/**
 * @fileoverview Sistema leve de partículas brilhantes para conclusão de tubo
 * e vitória de fase (`RF-004`, `RF-005`, `RNF-001`).
 * Anima exclusivamente propriedades compostas por GPU (`transform`, `opacity`)
 * e remove todos os nós criados do DOM ao término da animação.
 */

/**
 * Opções para explosão de partículas em um ponto ou tubo.
 * @typedef {{
 *   readonly count?: number,
 *   readonly colors?: readonly string[],
 *   readonly minDistance?: number,
 *   readonly maxDistance?: number,
 *   readonly durationMs?: number,
 *   readonly gravityPx?: number,
 *   readonly spreadRad?: number,
 *   readonly baseAngleRad?: number,
 * }} BurstOptions
 */

/**
 * Opções para `burstAtTube`.
 * @typedef {BurstOptions & {
 *   readonly colorKey?: string | null,
 * }} TubeBurstOptions
 */

/**
 * Opções para `burstVictory`.
 * @typedef {{
 *   readonly countPerWave?: number,
 *   readonly durationMs?: number,
 * }} VictoryBurstOptions
 */

/**
 * Paleta dourada padrão para destaque de conclusão (RF-004).
 * @type {readonly string[]}
 */
export const GOLD_COLORS = Object.freeze([
  '#ffd166',
  '#ffe89e',
  '#fff7d6',
  '#ffb703',
]);

/**
 * Cores de destaque correspondentes às 14 esferas do domínio (`BALL_COLORS`).
 * @type {Readonly<Record<string, string>>}
 */
export const BALL_PARTICLE_COLORS = Object.freeze({
  cyan: '#00ffff',
  magenta: '#ff00ff',
  amber: '#ff6600',
  emerald: '#00ff00',
  violet: '#7f00ff',
  coral: '#ff007f',
  lime: '#808000',
  cobalt: '#0000ff',
  crimson: '#ff0000',
  teal: '#0080ff',
  rose: '#fabed4',
  lemon: '#ffd700',
  silver: '#ffffff',
  bronze: '#aaffc3',
});

/**
 * Paleta completa usada na celebração de vitória.
 * @type {readonly string[]}
 */
const VICTORY_COLORS = Object.freeze([
  ...GOLD_COLORS,
  ...Object.values(BALL_PARTICLE_COLORS),
]);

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
 * Retorna um número aleatório no intervalo `[min, max)`.
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

/**
 * Cria o contêiner efêmero fixo que evita reflow no tabuleiro e bloqueio de cliques.
 * @returns {HTMLDivElement}
 */
function createOverlayLayer() {
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.position = 'fixed';
  layer.style.inset = '0';
  layer.style.pointerEvents = 'none';
  layer.style.overflow = 'hidden';
  layer.style.zIndex = '100';
  return layer;
}

/**
 * Cria um único elemento de partícula posicionado na origem especificada.
 * @param {number} x
 * @param {number} y
 * @param {number} size
 * @param {string} color
 * @param {boolean} isDiamond
 * @returns {HTMLSpanElement}
 */
function createParticleElement(x, y, size, color, isDiamond) {
  const particle = document.createElement('span');
  particle.style.position = 'fixed';
  particle.style.left = `${x}px`;
  particle.style.top = `${y}px`;
  particle.style.width = `${size}px`;
  particle.style.height = `${size}px`;
  particle.style.marginLeft = `${-(size / 2)}px`;
  particle.style.marginTop = `${-(size / 2)}px`;
  particle.style.borderRadius = isDiamond ? '2px' : '50%';
  particle.style.backgroundColor = color;
  particle.style.boxShadow = `0 0 ${Math.round(size * 1.4)}px ${color}`;
  particle.style.pointerEvents = 'none';
  particle.style.willChange = 'transform, opacity';
  return particle;
}

/**
 * Dispara uma explosão leve de partículas brilhantes em uma coordenada `(x, y)`
 * da viewport e remove o contêiner e todos os nós ao término da animação.
 * @param {number} originX
 * @param {number} originY
 * @param {BurstOptions} [options]
 * @returns {Promise<void>}
 */
export async function burstAtPoint(originX, originY, options = {}) {
  if (
    prefersReducedMotion() ||
    typeof document === 'undefined' ||
    !document.body
  ) {
    return;
  }

  const viewportRef = Math.min(
    globalThis.innerWidth || 360,
    globalThis.innerHeight || 640
  );
  const count = options.count ?? 20;
  const colors =
    options.colors && options.colors.length > 0 ? options.colors : GOLD_COLORS;
  const minDistance = options.minDistance ?? viewportRef * 0.11;
  const maxDistance = options.maxDistance ?? viewportRef * 0.3;
  const baseDuration = options.durationMs ?? 720;
  const gravityPx = options.gravityPx ?? viewportRef * 0.24;
  const spreadRad = options.spreadRad ?? Math.PI * 1.25;
  const baseAngleRad = options.baseAngleRad ?? -Math.PI / 2;

  const layer = createOverlayLayer();
  document.body.appendChild(layer);

  /** @type {Promise<void>[]} */
  const animations = [];

  try {
    for (let i = 0; i < count; i += 1) {
      const size = randomBetween(viewportRef * 0.014, viewportRef * 0.026);
      const color = colors[i % colors.length];
      const isDiamond = i % 3 === 0;
      const particle = createParticleElement(originX, originY, size, color, isDiamond);
      layer.appendChild(particle);

      if (typeof particle.animate !== 'function') {
        continue;
      }

      const angle =
        baseAngleRad + randomBetween(-spreadRad / 2, spreadRad / 2);
      const distance = randomBetween(minDistance, maxDistance);
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance;
      const peakX = dx * 0.62;
      const peakY = dy * 0.72;
      const endY = dy + gravityPx * randomBetween(0.55, 1.1);
      const rotation = isDiamond
        ? randomBetween(90, 260)
        : randomBetween(0, 90);
      const duration = Math.round(baseDuration * randomBetween(0.78, 1.18));
      const delay = Math.round(randomBetween(0, 70));

      const animation = particle.animate(
        [
          {
            transform: `translate3d(0, 0, 0) scale(0.35) rotate(${isDiamond ? 45 : 0}deg)`,
            opacity: 0,
            offset: 0,
          },
          {
            transform: `translate3d(${peakX.toFixed(1)}px, ${peakY.toFixed(1)}px, 0) scale(1.15) rotate(${(rotation * 0.55).toFixed(0)}deg)`,
            opacity: 1,
            offset: 0.28,
          },
          {
            transform: `translate3d(${dx.toFixed(1)}px, ${endY.toFixed(1)}px, 0) scale(0.2) rotate(${rotation.toFixed(0)}deg)`,
            opacity: 0,
            offset: 1,
          },
        ],
        {
          duration,
          delay,
          easing: 'cubic-bezier(0.16, 0.84, 0.32, 1)',
          fill: 'forwards',
        }
      );

      animations.push(
        animation.finished.then(
          () => undefined,
          () => undefined
        )
      );
    }

    if (animations.length > 0) {
      await Promise.all(animations);
    }
  } finally {
    if (layer.parentNode) {
      layer.parentNode.removeChild(layer);
    }
  }
}

/**
 * Dispara explosão dourada (+ cor da esfera) exatamente no topo do tubo completado (RF-004).
 * @param {HTMLElement} tubeEl
 * @param {TubeBurstOptions} [options]
 * @returns {Promise<void>}
 */
export async function burstAtTube(tubeEl, options = {}) {
  const rect = tubeEl.getBoundingClientRect();
  const originX = rect.left + rect.width / 2;
  const originY = rect.top + rect.height * 0.14;
  const scaleRef = rect.width;

  const accent =
    options.colorKey && options.colorKey in BALL_PARTICLE_COLORS
      ? BALL_PARTICLE_COLORS[options.colorKey]
      : null;

  const colors =
    options.colors ??
    (accent ? [accent, ...GOLD_COLORS, accent] : GOLD_COLORS);

  await burstAtPoint(originX, originY, {
    count: options.count ?? 22,
    colors,
    minDistance: options.minDistance ?? scaleRef * 0.65,
    maxDistance: options.maxDistance ?? scaleRef * 1.9,
    durationMs: options.durationMs ?? 720,
    gravityPx: options.gravityPx ?? scaleRef * 1.6,
    spreadRad: options.spreadRad ?? Math.PI * 1.15,
    baseAngleRad: options.baseAngleRad ?? -Math.PI / 2,
  });
}

/**
 * Espera um pequeno intervalo em ms (usado para escalonar ondas de vitória).
 * @param {number} ms
 * @returns {Promise<void>}
 */
function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/**
 * Dispara ondas comemorativas de partículas na vitória da fase (RF-005).
 * @param {HTMLElement | null} [anchorEl=null]
 * @param {VictoryBurstOptions} [options]
 * @returns {Promise<void>}
 */
export async function burstVictory(anchorEl = null, options = {}) {
  if (
    prefersReducedMotion() ||
    typeof document === 'undefined' ||
    !document.body
  ) {
    return;
  }

  const rect = anchorEl
    ? anchorEl.getBoundingClientRect()
    : {
        left: 0,
        top: 0,
        width: globalThis.innerWidth || 360,
        height: globalThis.innerHeight || 640,
      };

  const countPerWave = options.countPerWave ?? 22;
  const durationMs = options.durationMs ?? 920;

  const waves = [
    {
      x: rect.left + rect.width * 0.5,
      y: rect.top + rect.height * 0.42,
      delayMs: 0,
    },
    {
      x: rect.left + rect.width * 0.24,
      y: rect.top + rect.height * 0.34,
      delayMs: 110,
    },
    {
      x: rect.left + rect.width * 0.76,
      y: rect.top + rect.height * 0.34,
      delayMs: 210,
    },
  ];

  const victoryScale = Math.min(rect.width, rect.height);

  await Promise.all(
    waves.map(async (wave) => {
      if (wave.delayMs > 0) {
        await wait(wave.delayMs);
      }

      await burstAtPoint(wave.x, wave.y, {
        count: countPerWave,
        colors: VICTORY_COLORS,
        minDistance: victoryScale * 0.16,
        maxDistance: victoryScale * 0.44,
        durationMs,
        gravityPx: victoryScale * 0.34,
        spreadRad: Math.PI * 1.9,
        baseAngleRad: -Math.PI / 2,
      });
    })
  );
}
