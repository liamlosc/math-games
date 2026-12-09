/* =====================================================
   js/mathEngine.js — 香港小一至小三進位加法出題與診斷引擎
   約束：固定專注「十位」與「個位」，必定進位且和 ≤ 99
   ===================================================== */

(function (global) {
  const recentKeys = [];
  const MAX_HISTORY = 10;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickType(mode) {
    if (mode === "twoPlusOne") return "twoPlusOne";
    if (mode === "twoPlusTwo") return "twoPlusTwo";
    // 混合模式：45% 兩位+一位，55% 兩位+兩位
    return Math.random() < 0.45 ? "twoPlusOne" : "twoPlusTwo";
  }

  function createCandidate(type) {
    if (type === "twoPlusOne") {
      // a = 11..89 (aT in 1..8, aO in 1..9), b = 1..9, aO + b >= 10, sum <= 99
      const aT = randInt(1, 8);
      const aO = randInt(2, 9);
      const minB = Math.max(1, 10 - aO);
      const bO = randInt(minB, 9);
      const a = aT * 10 + aO;
      const b = bO;
      return buildProblem(a, b, "twoPlusOne");
    }

    // twoPlusTwo: aT in 1..7, bT in 1..(8 - aT), aO + bO >= 10 => sum <= 99
    const aT = randInt(1, 7);
    const bT = randInt(1, 8 - aT);
    const aO = randInt(2, 9);
    const minBO = Math.max(1, 10 - aO);
    const bO = randInt(minBO, 9);
    const a = aT * 10 + aO;
    const b = bT * 10 + bO;
    return buildProblem(a, b, "twoPlusTwo");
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
      bT,
      bO,
      onesSum,
      carry,
      ansO,
      ansT,
      sum,
      type,
      key: `${a}+${b}`,
    };
  }

  const MathEngine = {
    MODE_LABELS: {
      twoPlusOne: "基礎模式：兩位數 ＋ 一位數（和 ≤ 99）",
      twoPlusTwo: "進階模式：兩位數 ＋ 兩位數（和 ≤ 99）",
      mixed: "混合練習：兩位數與一位數（和 ≤ 99）",
    },

    generate(mode = "mixed") {
      let problem = null;
      for (let attempt = 0; attempt < 30; attempt++) {
        const type = pickType(mode);
        const candidate = createCandidate(type);
        if (
          candidate.onesSum >= 10 &&
          candidate.sum <= 99 &&
          candidate.ansT <= 9 &&
          !recentKeys.includes(candidate.key)
        ) {
          problem = candidate;
          break;
        }
      }

      if (!problem) {
        problem = createCandidate(pickType(mode));
      }

      recentKeys.push(problem.key);
      if (recentKeys.length > MAX_HISTORY) {
        recentKeys.shift();
      }
      return problem;
    },

    /**
     * 依三步引導流程驗證學生輸入：
     * step = 'carry' -> 'ones' -> 'tens'
     */
    checkStep(problem, step, digit) {
      if (step === "carry") {
        if (digit === 1) {
          return {
            ok: true,
            hint: `做得好！${problem.aO} ＋ ${problem.bO} 滿十進 1，現在寫下個位剩下的數字！`,
          };
        }
        if (digit === problem.ansO) {
          return {
            ok: false,
            errorType: "carry",
            hint: `我們先寫進位「1」在十位進位格，下一步再寫個位的 ${problem.ansO} 呀！`,
          };
        }
        return {
          ok: false,
          errorType: "carry",
          hint: `${problem.aO} 加 ${problem.bO} 滿十了，十位進位格要寫「1」喔！`,
        };
      }

      if (step === "ones") {
        if (digit === problem.ansO) {
          return {
            ok: true,
            hint: `很棒！${problem.aO} ＋ ${problem.bO} ＝ ${problem.onesSum}！最後把十位加起來吧！`,
          };
        }
        return {
          ok: false,
          errorType: "ones",
          hint: `再數數看：${problem.aO} 加 ${problem.bO} 滿十後，個位還剩下幾多呢？`,
        };
      }

      if (step === "tens") {
        if (digit === problem.ansT) {
          return {
            ok: true,
            hint: `完全正確！${problem.a} ＋ ${problem.b} ＝ ${problem.sum}！`,
          };
        }
        // 常見特殊教育迷思概念：忘記加上十位進位的 1
        if (digit === problem.aT + problem.bT) {
          return {
            ok: false,
            errorType: "forgotCarry",
            hint: "很接近啦！記得要加上十位旁邊的進位「1」呀！",
          };
        }
        const tensExpr =
          problem.bT > 0
            ? `${problem.aT} ＋ ${problem.bT} ＋ 1`
            : `${problem.aT} ＋ 1`;
        return {
          ok: false,
          errorType: "tens",
          hint: `慢慢算喔：十位一共有 ${tensExpr}，再試一次！`,
        };
      }

      return { ok: false, errorType: "unknown", hint: "" };
    },
  };

  global.MathEngine = MathEngine;
})(window);
