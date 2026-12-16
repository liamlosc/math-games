/* =====================================================
   js/audio.js — 溫和聖誕音效模組（Web Audio API）
   專為香港特殊學校學生設計：不設 AI 語音代讀，鼓勵學生自己朗聲點數，
   僅保留溫和互動音效與聖誕祝賀旋律，完全離線可用
   ===================================================== */

(function (global) {
  "use strict";

  let audioCtx = null;
  let sfxEnabled = true;

  function ensureAudioCtx() {
    const AudioContextClass = global.AudioContext || global.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, startOffset, duration, type, gainPeak) {
    if (!sfxEnabled) return;
    const ctx = ensureAudioCtx();
    if (!ctx) return;

    const now = ctx.currentTime + (startOffset || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak || 0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const XmasAudio = {
    init() {},

    unlock() {
      ensureAudioCtx();
    },

    setSfxEnabled(enabled) {
      sfxEnabled = Boolean(enabled);
    },

    isSfxEnabled() {
      return sfxEnabled;
    },

    playTap() {
      playTone(520, 0, 0.08, "triangle", 0.11);
    },

    playDraw(countIndex) {
      const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77];
      const freq = scale[(Math.max(1, countIndex) - 1) % scale.length];
      playTone(freq, 0, 0.13, "sine", 0.14);
    },

    playErase() {
      playTone(340, 0, 0.09, "triangle", 0.09);
    },

    playCountTick(stepIndex) {
      const scale = [440, 493.88, 523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
      const freq = scale[(Math.max(1, stepIndex) - 1) % scale.length];
      playTone(freq, 0, 0.16, "triangle", 0.13);
      playTone(freq * 1.5, 0.03, 0.12, "sine", 0.06);
    },

    playStepDone() {
      playTone(523.25, 0, 0.15, "triangle", 0.14);
      playTone(659.25, 0.1, 0.22, "triangle", 0.15);
    },

    playGentleNudge() {
      // 溫和木琴提示音，不刺耳、無懲罰感
      playTone(330, 0, 0.13, "sine", 0.11);
      playTone(293.66, 0.11, 0.16, "sine", 0.1);
    },

    playQuestionComplete() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        playTone(f, idx * 0.085, 0.28, "triangle", 0.14);
      });
    },

    playXmasFinish() {
      // 柔和版《Jingle Bells》短樂句慶祝點亮聖誕樹
      const melody = [
        [659.25, 0.0, 0.16],
        [659.25, 0.18, 0.16],
        [659.25, 0.36, 0.32],
        [659.25, 0.72, 0.16],
        [659.25, 0.9, 0.16],
        [659.25, 1.08, 0.32],
        [659.25, 1.44, 0.16],
        [783.99, 1.62, 0.16],
        [523.25, 1.8, 0.22],
        [587.33, 2.04, 0.14],
        [659.25, 2.2, 0.55],
      ];
      melody.forEach(([freq, t, dur]) => {
        playTone(freq, t, dur, "triangle", 0.14);
      });
    },
  };

  global.XmasAudio = XmasAudio;
})(window);
