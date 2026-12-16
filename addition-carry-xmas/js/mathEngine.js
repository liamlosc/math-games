/* =====================================================
   js/mathEngine.js — 100以內進位加法出題引擎（聖誕篇）
   約束：固定專注「十位」與「個位」，必定進位且總和 ≤ 99
   分階：beginner（兩位+一位）、advanced（兩位+兩位）、mixed（混合）
   ===================================================== */

(function (global) {
  "use strict";

  const MODE_LABELS = {
    beginner: "初階：兩位數 ＋ 一位數（進位）",
    advanced: "進階：兩位數 ＋ 兩位數（進位）",
    mixed: "混合模式：初階與進階混合",
  };

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function buildProblem(a, b, type) {
    const aT = Math.floor(a / 10);
    const aO = a % 10;
    const bT = Math.floor(b / 10);
    const bO = b % 10;
    const onesSum = aO + bO;
    const carry = 1;
    const ansO = onesSum % 10;
    const ansT = aT + bT + carry;
    const sum = a + b;

    return {
      a,
      b,
      aT,
      aO,
      bT, // 初階為 0（直式第二行十位留空）
      bO,
      hasBottomTens: type === "advanced",
      onesSum,
      carry,
      ansO,
      ansT,
      sum,
      type,
      key: `${a}+${b}`,
    };
  }

  function createCandidate(type) {
    if (type === "beginner") {
      // 兩位數 + 一位數（必定進位，和 ≤ 99）
      // aT: 1..8, aO: 2..9, bO: (10 - aO)..9
      const aT = randInt(1, 8);
      const aO = randInt(2, 9);
      const minB = Math.max(1, 10 - aO);
      const bO = randInt(minB, 9);
      return buildProblem(aT * 10 + aO, bO, "beginner");
    }

    // 兩位數 + 兩位數（必定進位，和 ≤ 99）
    // aT + bT + 1 <= 9 => aT in 1..7, bT in 1..(8 - aT)
    const aT = randInt(1, 7);
    const bT = randInt(1, 8 - aT);
    const aO = randInt(2, 9);
    const minBO = Math.max(1, 10 - aO);
    const bO = randInt(minBO, 9);
    return buildProblem(aT * 10 + aO, bT * 10 + bO, "advanced");
  }

  function isValidProblem(p) {
    if (!p) return false;
    if (p.onesSum < 10 || p.onesSum > 18) return false;
    if (p.sum > 99 || p.ansT > 9) return false;
    if (p.bO < 1 || p.bO > 9) return false;
    if (p.hasBottomTens && (p.bT < 1 || p.bT + 1 > 9)) return false;
    return true;
  }

  function generateOne(type, usedKeys) {
    for (let attempt = 0; attempt < 50; attempt++) {
      const candidate = createCandidate(type);
      if (isValidProblem(candidate) && !usedKeys.has(candidate.key)) {
        usedKeys.add(candidate.key);
        return candidate;
      }
    }
    const fallback = createCandidate(type);
    usedKeys.add(fallback.key);
    return fallback;
  }

  function generateRound(mode, totalCount) {
    const count = totalCount === 10 ? 10 : 5;
    const usedKeys = new Set();
    const types = [];

    if (mode === "beginner") {
      for (let i = 0; i < count; i++) types.push("beginner");
    } else if (mode === "advanced") {
      for (let i = 0; i < count; i++) types.push("advanced");
    } else {
      // 混合模式：均勻分配初階與進階，第一題先出初階作暖身
      const beginnerCount = Math.ceil(count / 2);
      const advancedCount = count - beginnerCount;
      const rest = [];
      for (let i = 0; i < beginnerCount - 1; i++) rest.push("beginner");
      for (let i = 0; i < advancedCount; i++) rest.push("advanced");
      types.push("beginner", ...shuffle(rest));
    }

    return types.map((t) => generateOne(t, usedKeys));
  }

  global.XmasMathEngine = {
    MODE_LABELS,
    generateRound,
    buildProblem,
  };
})(window);
