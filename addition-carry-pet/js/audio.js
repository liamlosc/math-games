/* =====================================================
   js/audio.js — 純 Web Audio API 柔和互動音效模組
   無需外部音檔、完全離線可用、專為特殊學校課室設計
   ===================================================== */

(function (global) {
  let audioCtx = null;
  let isMuted = false;

  function ensureContext() {
    if (isMuted) return null;
    if (!audioCtx) {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, startOffset, duration, type = "sine", volume = 0.14) {
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseBurst(startOffset, duration, filterFreq = 1200, volume = 0.12) {
    const ctx = ensureContext();
    if (!ctx) return;

    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    const now = ctx.currentTime + startOffset;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
  }

  const SoundFX = {
    setMuted(muted) {
      isMuted = Boolean(muted);
    },

    isMuted() {
      return isMuted;
    },

    // 按鍵輕柔點擊
    playTap() {
      playTone(460, 0, 0.07, "sine", 0.08);
    },

    // 單一步驟答對（清脆柔和雙音）
    playStepOk() {
      playTone(523.25, 0, 0.14, "triangle", 0.13); // C5
      playTone(659.25, 0.07, 0.18, "triangle", 0.14); // E5
    },

    // 溫和重試提示音（低柔木琴音，絕不刺耳）
    playGentleOops() {
      playTone(300, 0, 0.11, "sine", 0.1);
      playTone(260, 0.09, 0.14, "sine", 0.09);
    },

    // 整題答對獲得餅乾
    playProblemSolved() {
      playTone(523.25, 0, 0.15, "triangle", 0.14); // C5
      playTone(659.25, 0.09, 0.15, "triangle", 0.14); // E5
      playTone(783.99, 0.18, 0.22, "triangle", 0.16); // G5
      playTone(1046.5, 0.28, 0.32, "sine", 0.14); // C6
    },

    // 數粒滿十捆成一條十條
    playBundleTen() {
      const notes = [440, 493.88, 554.37, 659.25, 783.99];
      notes.forEach((n, idx) => {
        playTone(n, idx * 0.045, 0.13, "sine", 0.11);
      });
    },

    // 寵物吃餅乾咔嚓咔嚓
    playBiscuitCrunch() {
      playNoiseBurst(0, 0.09, 1500, 0.15);
      playNoiseBurst(0.14, 0.09, 1750, 0.15);
      playTone(587.33, 0.26, 0.14, "sine", 0.12); // D5
      playTone(880, 0.34, 0.22, "triangle", 0.13); // A5
    },

    // 寵物蛋出現裂紋／期待搖晃
    playEggWiggle() {
      playNoiseBurst(0, 0.05, 2200, 0.1);
      playTone(440, 0.04, 0.09, "triangle", 0.1);
      playTone(554.37, 0.12, 0.12, "triangle", 0.1);
    },

    // 孵化／升級慶祝歡呼樂音
    playEvolution() {
      const melody = [
        { f: 523.25, t: 0, d: 0.14 },
        { f: 659.25, t: 0.11, d: 0.14 },
        { f: 783.99, t: 0.22, d: 0.14 },
        { f: 1046.5, t: 0.34, d: 0.26 },
        { f: 783.99, t: 0.56, d: 0.14 },
        { f: 1046.5, t: 0.68, d: 0.42 },
      ];
      melody.forEach((m) => {
        playTone(m.f, m.t, m.d, "triangle", 0.15);
        playTone(m.f * 0.5, m.t, m.d, "sine", 0.07);
      });
    },
  };

  global.SoundFX = SoundFX;
})(window);
