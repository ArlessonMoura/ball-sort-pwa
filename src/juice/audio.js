// @ts-check

/**
 * @fileoverview Sintetizador procedural via Web Audio API e feedback háptico
 * via Vibration API (`ADR-003`, `RF-004`, `RF-009`, `RNF-005`).
 * Zero assets de áudio binários; inicialização lazy após primeiro gesto do usuário.
 */

/**
 * Configuração parcial de áudio e háptico compatível com `PlayerProgress`.
 * @typedef {{
 *   readonly soundEnabled?: boolean,
 *   readonly hapticsEnabled?: boolean,
 * }} AudioConfig
 */

/**
 * Especificação de uma nota/tom procedural.
 * @typedef {{
 *   readonly type: OscillatorType,
 *   readonly startFreq: number,
 *   readonly endFreq?: number,
 *   readonly startOffset?: number,
 *   readonly duration: number,
 *   readonly gain: number,
 *   readonly attack?: number,
 * }} ToneSpec
 */

/** @type {number} */
const MIN_GAIN = 0.0001;

/** @type {AudioContext | null} */
let audioCtx = null;

/** @type {boolean} */
let soundEnabled = true;

/** @type {boolean} */
let hapticsEnabled = true;

/**
 * Padrões táteis (ms) para `navigator.vibrate`.
 * @type {Readonly<{
 *   select: number,
 *   deselect: number,
 *   land: number,
 *   invalid: readonly number[],
 *   tubeComplete: readonly number[],
 *   victory: readonly number[],
 * }>}
 */
export const HAPTIC_PATTERNS = Object.freeze({
  select: 10,
  deselect: 8,
  land: 14,
  invalid: Object.freeze([18, 30, 18]),
  tubeComplete: Object.freeze([16, 28, 26]),
  victory: Object.freeze([20, 40, 20, 40, 45]),
});

/**
 * Resolve o construtor `AudioContext` disponível no ambiente (inclui fallback WebKit).
 * @returns {(typeof AudioContext) | null}
 */
function getAudioContextConstructor() {
  const scope = /** @type {Record<string, unknown>} */ (globalThis);
  const ctor = scope.AudioContext ?? scope.webkitAudioContext;
  return typeof ctor === 'function' ? /** @type {typeof AudioContext} */ (ctor) : null;
}

/**
 * Cria ou retoma o `AudioContext` sob demanda.
 * @returns {AudioContext | null}
 */
function ensureAudioContext() {
  if (!soundEnabled) {
    return null;
  }

  try {
    if (!audioCtx) {
      const AudioCtor = getAudioContextConstructor();
      if (!AudioCtor) {
        return null;
      }
      audioCtx = new AudioCtor();
    }

    if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
      void audioCtx.resume().catch(() => {
        // Bloqueio de autoplay será superado no próximo gesto do usuário.
      });
    }

    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Agenda um único tom com envelope suave para evitar cliques/pops.
 * @param {AudioContext} ctx
 * @param {ToneSpec} spec
 */
function scheduleTone(ctx, spec) {
  const now = ctx.currentTime;
  const startTime = now + (spec.startOffset ?? 0);
  const attack = Math.min(spec.attack ?? 0.01, spec.duration * 0.45);
  const endTime = startTime + spec.duration;

  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();

  oscillator.type = spec.type;
  oscillator.frequency.setValueAtTime(spec.startFreq, startTime);

  if (spec.endFreq !== undefined && spec.endFreq !== spec.startFreq) {
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(20, spec.endFreq),
      endTime
    );
  }

  gainNode.gain.setValueAtTime(MIN_GAIN, startTime);
  gainNode.gain.linearRampToValueAtTime(spec.gain, startTime + attack);
  gainNode.gain.exponentialRampToValueAtTime(MIN_GAIN, endTime);

  oscillator.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start(startTime);
  oscillator.stop(endTime + 0.01);
}

/**
 * Dispara uma sequência de tons se o som estiver habilitado e disponível.
 * @param {readonly ToneSpec[]} tones
 */
function playTones(tones) {
  const ctx = ensureAudioContext();
  if (!ctx) {
    return;
  }

  try {
    for (const tone of tones) {
      scheduleTone(ctx, tone);
    }
  } catch {
    // Falha silenciosa para nunca interromper o fluxo de jogo.
  }
}

/**
 * Aciona vibração segura no dispositivo respeitando `hapticsEnabled`.
 * @param {number | readonly number[]} pattern
 */
export function vibrate(pattern) {
  if (!hapticsEnabled) {
    return;
  }

  try {
    const nav = globalThis.navigator;
    if (!nav || typeof nav.vibrate !== 'function') {
      return;
    }

    nav.vibrate(Array.isArray(pattern) ? [...pattern] : /** @type {number} */ (pattern));
  } catch {
    // Ignora navegadores/ambientes que bloqueiam a Vibration API.
  }
}

/**
 * Aplica preferências iniciais ou atualizadas de som e vibração.
 * @param {AudioConfig} config
 */
export function configureAudio(config) {
  if (typeof config.soundEnabled === 'boolean') {
    soundEnabled = config.soundEnabled;
  }
  if (typeof config.hapticsEnabled === 'boolean') {
    hapticsEnabled = config.hapticsEnabled;
  }
}

/**
 * Habilita ou silencia os efeitos sonoros.
 * @param {boolean} enabled
 */
export function setSoundEnabled(enabled) {
  soundEnabled = Boolean(enabled);
}

/**
 * Informa se o som está ativo.
 * @returns {boolean}
 */
export function isSoundEnabled() {
  return soundEnabled;
}

/**
 * Alterna o estado de som e retorna o novo valor.
 * @returns {boolean}
 */
export function toggleSound() {
  soundEnabled = !soundEnabled;
  return soundEnabled;
}

/**
 * Habilita ou desabilita o feedback háptico.
 * @param {boolean} enabled
 */
export function setHapticsEnabled(enabled) {
  hapticsEnabled = Boolean(enabled);
}

/**
 * Informa se o feedback háptico está ativo.
 * @returns {boolean}
 */
export function isHapticsEnabled() {
  return hapticsEnabled;
}

/**
 * Inicializa/desbloqueia o `AudioContext` no primeiro toque do usuário.
 * @returns {boolean} `true` se o contexto de áudio estiver disponível.
 */
export function unlockAudio() {
  return ensureAudioContext() !== null;
}

/**
 * Som suave de "plop" ascendente ao selecionar uma esfera (RF-009).
 */
export function playSelect() {
  playTones([
    {
      type: 'sine',
      startFreq: 320,
      endFreq: 540,
      duration: 0.085,
      gain: 0.14,
      attack: 0.008,
    },
  ]);
  vibrate(HAPTIC_PATTERNS.select);
}

/**
 * Som suave descendente ao devolver a esfera à posição de repouso (RF-009).
 */
export function playDeselect() {
  playTones([
    {
      type: 'sine',
      startFreq: 420,
      endFreq: 250,
      duration: 0.08,
      gain: 0.11,
      attack: 0.008,
    },
  ]);
  vibrate(HAPTIC_PATTERNS.deselect);
}

/**
 * Som tátil de pouso (esfera assentando no tubo de vidro) (RF-009).
 */
export function playLand() {
  playTones([
    {
      type: 'sine',
      startFreq: 215,
      endFreq: 95,
      duration: 0.11,
      gain: 0.18,
      attack: 0.006,
    },
    {
      type: 'triangle',
      startFreq: 640,
      endFreq: 520,
      duration: 0.06,
      gain: 0.045,
      attack: 0.004,
    },
  ]);
  vibrate(HAPTIC_PATTERNS.land);
}

/**
 * Som grave e suave para tentativa de jogada inválida.
 */
export function playInvalid() {
  playTones([
    {
      type: 'triangle',
      startFreq: 195,
      endFreq: 155,
      duration: 0.095,
      gain: 0.11,
      attack: 0.008,
    },
    {
      type: 'triangle',
      startFreq: 165,
      endFreq: 130,
      startOffset: 0.09,
      duration: 0.11,
      gain: 0.09,
      attack: 0.008,
    },
  ]);
  vibrate(HAPTIC_PATTERNS.invalid);
}

/**
 * Arpejo brilhante ao completar 4 esferas iguais em um tubo (RF-004, RF-009).
 */
export function playTubeComplete() {
  playTones([
    { type: 'sine', startFreq: 523.25, duration: 0.22, gain: 0.12, attack: 0.01 },
    {
      type: 'sine',
      startFreq: 659.25,
      startOffset: 0.065,
      duration: 0.24,
      gain: 0.13,
      attack: 0.01,
    },
    {
      type: 'triangle',
      startFreq: 783.99,
      startOffset: 0.13,
      duration: 0.34,
      gain: 0.12,
      attack: 0.01,
    },
  ]);
  vibrate(HAPTIC_PATTERNS.tubeComplete);
}

/**
 * Acorde arpejado comemorativo ao vencer a fase (RF-005, RF-009).
 */
export function playVictory() {
  playTones([
    { type: 'sine', startFreq: 523.25, duration: 0.32, gain: 0.12, attack: 0.012 },
    {
      type: 'sine',
      startFreq: 659.25,
      startOffset: 0.075,
      duration: 0.36,
      gain: 0.12,
      attack: 0.012,
    },
    {
      type: 'sine',
      startFreq: 783.99,
      startOffset: 0.15,
      duration: 0.4,
      gain: 0.12,
      attack: 0.012,
    },
    {
      type: 'triangle',
      startFreq: 987.77,
      startOffset: 0.225,
      duration: 0.46,
      gain: 0.09,
      attack: 0.012,
    },
    {
      type: 'sine',
      startFreq: 1046.5,
      startOffset: 0.3,
      duration: 0.58,
      gain: 0.14,
      attack: 0.015,
    },
  ]);
  vibrate(HAPTIC_PATTERNS.victory);
}
