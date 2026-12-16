/* =====================================================
   js/app.js — 《100以內的加法遊戲（聖誕樹佈置篇）》主控制器
   完整四步驟教學狀態機：
   寫直式 -> 個位(畫圈/數手指 -> 順數 -> 寫進位1與個位)
          -> 十位(畫圈/數手指含進位1 -> 順數 -> 寫十位) -> 掛上聖誕掛飾
   ===================================================== */

(function (global) {
  "use strict";

  const STORAGE_KEY = "hk_sen_xmas_add_settings_v1";

  const PHASES = {
    WRITE_VERTICAL: "WRITE_VERTICAL",
    ONES_DRAW: "ONES_DRAW",
    ONES_COUNT: "ONES_COUNT",
    ONES_WRITE_CARRY: "ONES_WRITE_CARRY",
    ONES_WRITE_ANS: "ONES_WRITE_ANS",
    TENS_DRAW: "TENS_DRAW",
    TENS_COUNT: "TENS_COUNT",
    TENS_WRITE_ANS: "TENS_WRITE_ANS",
    QUESTION_DONE: "QUESTION_DONE",
  };

  const DEFAULT_SETTINGS = {
    mode: "beginner",
    questionCount: 5,
    tool: "circles",
    sfxEnabled: true,
  };

  let settings = loadSettings();
  let draftSettings = { ...settings };

  // 遊戲回合狀態
  let state = {
    problems: [],
    currentIndex: 0,
    unlockedOrnaments: 0,
    newlyAddedOrnament: -1,
    phase: PHASES.WRITE_VERTICAL,
    tool: settings.tool, // 'circles' | 'fingers'
    // 步驟 1 寫直式狀態
    verticalFilled: {
      topTens: false,
      topOnes: false,
      bottomTens: false,
      bottomOnes: false,
    },
    activeWriteSlot: null,
    // 步驟 2 & 3 畫圈圈／數手指與順數狀態（由學生自行畫出並確認數量，不預填虛線格）
    tokens: [],
    countedIndices: new Set(),
    countValues: new Map(),
    countTrail: [],
    // 步驟 4 答案填寫狀態
    carryFilled: false,
    ansOnesFilled: false,
    ansTensFilled: false,
    // 溫和防錯計數器（連錯 2 次高亮提示）
    wrongStreak: 0,
    transitionLock: false,
  };

  let phaseTimer = null;
  let toastTimer = null;

  // DOM 參照快取
  const dom = {};

  function $(id) {
    return document.getElementById(id);
  }

  function loadSettings() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      const parsed = JSON.parse(raw);
      return {
        mode: ["beginner", "advanced", "mixed"].includes(parsed.mode) ? parsed.mode : DEFAULT_SETTINGS.mode,
        questionCount: parsed.questionCount === 10 ? 10 : 5,
        tool: parsed.tool === "fingers" ? "fingers" : "circles",
        sfxEnabled: typeof parsed.sfxEnabled === "boolean" ? parsed.sfxEnabled : true,
      };
    } catch (e) {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {}
  }

  function currentProblem() {
    return state.problems[state.currentIndex];
  }

  function clearPhaseTimer() {
    if (phaseTimer) {
      clearTimeout(phaseTimer);
      phaseTimer = null;
    }
    state.transitionLock = false;
  }

  function shakeElement(el, flashWrong) {
    if (!el) return;
    el.classList.remove("is-shaking", "is-wrong-flash");
    void el.offsetWidth;
    el.classList.add("is-shaking");
    if (flashWrong) {
      el.classList.add("is-wrong-flash");
      setTimeout(() => {
        el.classList.remove("is-wrong-flash");
      }, 460);
    }
  }

  function setFeedback(text, kind) {
    dom.feedbackBar.textContent = text || "";
    dom.feedbackBar.classList.remove("is-nudge", "is-good");
    if (kind === "nudge") dom.feedbackBar.classList.add("is-nudge");
    if (kind === "good") dom.feedbackBar.classList.add("is-good");
  }

  function setPrompt(badgeText, promptHtml, theme) {
    dom.promptColumnBadge.textContent = badgeText;
    dom.promptText.innerHTML = promptHtml;
    dom.promptBanner.classList.remove("is-ones", "is-tens", "is-carry");
    if (theme === "ones") dom.promptBanner.classList.add("is-ones");
    if (theme === "tens") dom.promptBanner.classList.add("is-tens");
    if (theme === "carry") dom.promptBanner.classList.add("is-carry");
  }

  function showScreen(screenId) {
    [dom.screenStart, dom.screenGame, dom.screenComplete].forEach((sec) => {
      sec.hidden = sec.id !== screenId;
    });
  }

  /* ==================== 頂部四步驟條更新 ==================== */
  function updateStepper(activeStepNum) {
    const chips = [dom.stepChip1, dom.stepChip2, dom.stepChip3, dom.stepChip4];
    chips.forEach((chip, i) => {
      const stepNum = i + 1;
      chip.classList.remove("is-active", "is-done");
      if (stepNum < activeStepNum) {
        chip.classList.add("is-done");
      } else if (stepNum === activeStepNum) {
        chip.classList.add("is-active");
      }
    });
  }

  /* ==================== 橫式渲染（供學生對照填寫直式） ==================== */
  function renderHorizontalEquation() {
    const p = currentProblem();
    const isWritePhase = state.phase === PHASES.WRITE_VERTICAL;
    const isSolved = state.phase === PHASES.QUESTION_DONE;

    dom.horizontalEq.innerHTML = "";

    function makeTile(digit, slotName, placeClass) {
      const span = document.createElement("span");
      span.className = `h-digit-tile ${placeClass}`;
      span.textContent = String(digit);

      if (isWritePhase && state.verticalFilled[slotName]) {
        span.classList.add("is-used");
      }
      return span;
    }

    // 第一個數（兩位數）
    const groupA = document.createElement("span");
    groupA.className = "h-num-group";
    groupA.appendChild(makeTile(p.aT, "topTens", "is-tens"));
    groupA.appendChild(makeTile(p.aO, "topOnes", "is-ones"));
    dom.horizontalEq.appendChild(groupA);

    const plus = document.createElement("span");
    plus.className = "h-op";
    plus.textContent = "＋";
    dom.horizontalEq.appendChild(plus);

    // 第二個數（初階 1 位數／進階 2 位數）
    const groupB = document.createElement("span");
    groupB.className = "h-num-group";
    if (p.hasBottomTens) {
      groupB.appendChild(makeTile(p.bT, "bottomTens", "is-tens"));
    }
    groupB.appendChild(makeTile(p.bO, "bottomOnes", "is-ones"));
    dom.horizontalEq.appendChild(groupB);

    const eq = document.createElement("span");
    eq.className = "h-op";
    eq.textContent = "＝";
    dom.horizontalEq.appendChild(eq);

    const ansBox = document.createElement("span");
    ansBox.className = `h-ans-box ${isSolved ? "is-solved" : ""}`;
    ansBox.textContent = isSolved ? String(p.sum) : "？";
    dom.horizontalEq.appendChild(ansBox);
  }

  /* ==================== 直式格線渲染 ==================== */
  function renderVerticalCard() {
    const p = currentProblem();
    const ph = state.phase;

    // 欄位專注高光
    const showOnesSpot = [
      PHASES.ONES_DRAW,
      PHASES.ONES_COUNT,
      PHASES.ONES_WRITE_CARRY,
      PHASES.ONES_WRITE_ANS,
    ].includes(ph);
    const showTensSpot = [
      PHASES.TENS_DRAW,
      PHASES.TENS_COUNT,
      PHASES.TENS_WRITE_ANS,
    ].includes(ph);

    dom.onesSpotlight.classList.toggle("is-visible", showOnesSpot);
    dom.tensSpotlight.classList.toggle("is-visible", showTensSpot);

    // 清除各格狀態
    const allSlots = [
      dom.slotTopTens,
      dom.slotTopOnes,
      dom.slotBottomTens,
      dom.slotBottomOnes,
      dom.slotAnsTens,
      dom.slotAnsOnes,
    ];
    allSlots.forEach((el) => {
      el.classList.remove("is-active", "is-filled", "is-blank-locked", "is-correct", "is-keep-highlight");
    });
    dom.slotCarry.classList.remove("is-active", "is-filled", "is-hidden-stage");

    // 數值填寫狀態
    dom.valTopTens.textContent = state.verticalFilled.topTens ? String(p.aT) : "";
    dom.valTopOnes.textContent = state.verticalFilled.topOnes ? String(p.aO) : "";
    dom.valBottomTens.textContent =
      p.hasBottomTens && state.verticalFilled.bottomTens ? String(p.bT) : "";
    dom.valBottomOnes.textContent = state.verticalFilled.bottomOnes ? String(p.bO) : "";

    dom.valCarry.textContent = state.carryFilled ? "1" : "";
    dom.valAnsOnes.textContent = state.ansOnesFilled ? String(p.ansO) : "";
    dom.valAnsTens.textContent = state.ansTensFilled ? String(p.ansT) : "";

    if (state.verticalFilled.topTens) dom.slotTopTens.classList.add("is-filled");
    if (state.verticalFilled.topOnes) dom.slotTopOnes.classList.add("is-filled");
    if (p.hasBottomTens && state.verticalFilled.bottomTens) dom.slotBottomTens.classList.add("is-filled");
    if (state.verticalFilled.bottomOnes) dom.slotBottomOnes.classList.add("is-filled");

    // 步驟 1 時允許點擊直式格切換（含初階誤點十位格的位值教學提醒）
    const isWrite = ph === PHASES.WRITE_VERTICAL;
    dom.slotTopTens.disabled = !isWrite || state.verticalFilled.topTens;
    dom.slotTopOnes.disabled = !isWrite || state.verticalFilled.topOnes;
    dom.slotBottomTens.disabled = !isWrite || (p.hasBottomTens && state.verticalFilled.bottomTens);
    dom.slotBottomOnes.disabled = !isWrite || state.verticalFilled.bottomOnes;

    if (!isWrite && !p.hasBottomTens) {
      dom.slotBottomTens.classList.add("is-blank-locked");
    }

    if (isWrite) {
      const slotMap = {
        topTens: dom.slotTopTens,
        topOnes: dom.slotTopOnes,
        bottomTens: dom.slotBottomTens,
        bottomOnes: dom.slotBottomOnes,
      };
      if (slotMap[state.activeWriteSlot]) {
        slotMap[state.activeWriteSlot].classList.add("is-active");
      }
    }

    // 步驟 2/3 時高亮「心裡記住」的上方數字
    if (ph === PHASES.ONES_DRAW || ph === PHASES.ONES_COUNT) {
      dom.slotTopOnes.classList.add("is-keep-highlight");
    }
    if (ph === PHASES.TENS_DRAW || ph === PHASES.TENS_COUNT) {
      dom.slotTopTens.classList.add("is-keep-highlight");
    }

    // 進位格狀態
    if (state.carryFilled) {
      dom.slotCarry.classList.add("is-filled");
      dom.slotCarry.disabled = true;
    } else if (ph === PHASES.ONES_WRITE_CARRY) {
      dom.slotCarry.classList.add("is-active");
      dom.slotCarry.disabled = false;
    } else {
      dom.slotCarry.classList.add("is-hidden-stage");
      dom.slotCarry.disabled = true;
    }

    // 個位／十位答案格狀態
    if (state.ansOnesFilled) {
      dom.slotAnsOnes.classList.add("is-correct");
      dom.slotAnsOnes.disabled = true;
    } else if (ph === PHASES.ONES_WRITE_ANS) {
      dom.slotAnsOnes.classList.add("is-active");
      dom.slotAnsOnes.disabled = false;
    } else {
      dom.slotAnsOnes.disabled = true;
    }

    if (state.ansTensFilled) {
      dom.slotAnsTens.classList.add("is-correct");
      dom.slotAnsTens.disabled = true;
    } else if (ph === PHASES.TENS_WRITE_ANS) {
      dom.slotAnsTens.classList.add("is-active");
      dom.slotAnsTens.disabled = false;
    } else {
      dom.slotAnsTens.disabled = true;
    }
  }

  /* ==================== 鍵盤高亮提示更新 ==================== */
  function getExpectedKeypadDigit() {
    const p = currentProblem();
    switch (state.phase) {
      case PHASES.WRITE_VERTICAL: {
        if (state.activeWriteSlot === "topTens") return p.aT;
        if (state.activeWriteSlot === "topOnes") return p.aO;
        if (state.activeWriteSlot === "bottomTens") return p.bT;
        if (state.activeWriteSlot === "bottomOnes") return p.bO;
        return null;
      }
      case PHASES.ONES_WRITE_CARRY:
        return 1;
      case PHASES.ONES_WRITE_ANS:
        return p.ansO;
      case PHASES.TENS_WRITE_ANS:
        return p.ansT;
      default:
        return null;
    }
  }

  function updateKeypadHints() {
    const expected = getExpectedKeypadDigit();
    const shouldPulse = state.wrongStreak >= 2 && expected !== null;
    dom.keypadButtons.forEach((btn) => {
      const d = Number(btn.dataset.digit);
      btn.classList.toggle("is-hint-pulse", shouldPulse && d === expected);
    });
  }

  /* ==================== 輔助區（畫圈圈／數手指＋順數）渲染 ==================== */
  function getHelperConfig() {
    const p = currentProblem();
    const isOnes = state.phase === PHASES.ONES_DRAW || state.phase === PHASES.ONES_COUNT;
    const isDraw = state.phase === PHASES.ONES_DRAW || state.phase === PHASES.TENS_DRAW;
    const column = isOnes ? "ones" : "tens";
    const keepNum = isOnes ? p.aO : p.aT;
    const targetCount = isOnes ? p.bO : p.bT + 1;
    const hasCarryToken = !isOnes;

    return { column, isOnes, isDraw, keepNum, targetCount, hasCarryToken };
  }

  function findNextUncountedIndex(targetCount) {
    for (let i = 0; i < targetCount; i++) {
      if (!state.countedIndices.has(i)) return i;
    }
    return -1;
  }

  function renderHelperPanel() {
    const p = currentProblem();
    const cfg = getHelperConfig();
    const isFingers = state.tool === "fingers";

    // 工具切換標籤狀態
    dom.btnToolCircles.classList.toggle("is-active", !isFingers);
    dom.btnToolCircles.setAttribute("aria-selected", String(!isFingers));
    dom.btnToolFingers.classList.toggle("is-active", isFingers);
    dom.btnToolFingers.setAttribute("aria-selected", String(isFingers));

    // 心裡記住 + 下方數（＋紅色 1）清晰視覺算式條（不預先洩漏已畫／目標對照）
    if (cfg.isOnes) {
      dom.anchorStrip.innerHTML = `
        <div class="anchor-keep">
          <span class="anchor-label">心裡記住</span>
          <span class="anchor-num anchor-num--ones">${cfg.keepNum}</span>
        </div>
        <span class="anchor-plus" aria-hidden="true">＋</span>
        <div class="anchor-part">
          <span class="anchor-label">下方數</span>
          <span class="anchor-num anchor-num--ones">${cfg.targetCount}</span>
        </div>
      `;
    } else if (p.hasBottomTens) {
      dom.anchorStrip.innerHTML = `
        <div class="anchor-keep">
          <span class="anchor-label">心裡記住</span>
          <span class="anchor-num anchor-num--tens">${cfg.keepNum}</span>
        </div>
        <span class="anchor-plus" aria-hidden="true">＋</span>
        <div class="anchor-part">
          <span class="anchor-label">下方數</span>
          <span class="anchor-num anchor-num--tens">${p.bT}</span>
        </div>
        <span class="anchor-plus" aria-hidden="true">＋</span>
        <div class="anchor-part">
          <span class="anchor-num anchor-num--carry">1</span>
        </div>
      `;
    } else {
      dom.anchorStrip.innerHTML = `
        <div class="anchor-keep">
          <span class="anchor-label">心裡記住</span>
          <span class="anchor-num anchor-num--tens">${cfg.keepNum}</span>
        </div>
        <span class="anchor-plus" aria-hidden="true">＋</span>
        <div class="anchor-part">
          <span class="anchor-num anchor-num--carry">1</span>
        </div>
      `;
    }

    const nextCountIdx = findNextUncountedIndex(state.tokens.length);
    const stageConfig = {
      mode: cfg.isDraw ? "draw" : "count",
      tokens: state.tokens,
      countedIndices: state.countedIndices,
      countValues: state.countValues,
      nextCountIdx,
      hintNext: state.wrongStreak >= 2,
      onCircleTap: handleCountTokenTap,
      onRaiseOne: () => handleAddToken(cfg.isOnes ? "ones" : "tens"),
      onFingerCountTap: handleCountTokenTap,
    };

    if (isFingers) {
      global.XmasVisuals.renderFingersStage(dom.helperVisualStage, stageConfig);
    } else {
      global.XmasVisuals.renderCirclesStage(dom.helperVisualStage, stageConfig);
    }

    // 步驟 2 vs 步驟 3 底部控制列（個位與十位皆統一單一「畫一個圈／伸出一隻手指」按鈕）
    dom.drawControls.hidden = !cfg.isDraw;
    dom.countStrip.hidden = cfg.isDraw;

    if (cfg.isDraw) {
      dom.btnAddToken.classList.remove("is-ones", "is-hint-pulse");
      if (cfg.isOnes) {
        dom.btnAddToken.classList.add("is-ones");
      }
      dom.btnAddToken.textContent = isFingers ? "🖐️ 伸出一隻手指" : "➕ 畫一個圈";

      const isAtMax = state.tokens.length >= 10;
      dom.btnAddToken.disabled = isAtMax;
      dom.btnRemoveToken.textContent = isFingers ? "↩️ 收回一隻" : "↩️ 擦去一個";
      dom.btnRemoveToken.disabled = state.tokens.length <= 0;
      dom.btnConfirmDraw.textContent = isFingers ? "✓ 伸好了，開始順數 ➜" : "✓ 畫好了，開始順數 ➜";
    } else {
      // 渲染順數數字軌跡
      dom.countTrail.innerHTML = "";
      state.countTrail.forEach((num, idx) => {
        const pill = document.createElement("span");
        pill.className = "trail-pill";
        if (idx === 0) pill.classList.add("is-base");
        if (idx > 0 && idx === state.countTrail.length - 1) pill.classList.add("is-latest");
        pill.textContent = String(num);
        dom.countTrail.appendChild(pill);
      });
    }
  }

  /* ==================== 兩色拆解提示卡（步驟 4） ==================== */
  function renderSumSplitCard() {
    const p = currentProblem();
    const ph = state.phase;

    if (ph === PHASES.ONES_WRITE_CARRY || ph === PHASES.ONES_WRITE_ANS) {
      dom.sumSplitCard.hidden = false;
      dom.sumSplitEq.innerHTML = `
        <span>${p.aO} ＋ ${p.bO} ＝</span>
        <span class="split-digit split-digit--carry">1</span>
        <span class="split-digit split-digit--ones">${p.ansO}</span>
      `;
      dom.sumSplitHint.textContent =
        ph === PHASES.ONES_WRITE_CARRY
          ? "先將紅色進位「1」填落十位右下角紅框！"
          : `再將黃色「${p.ansO}」填落個位答案格！`;
    } else if (ph === PHASES.TENS_WRITE_ANS) {
      dom.sumSplitCard.hidden = false;
      const exprHtml = p.hasBottomTens
        ? `<span>${p.aT} ＋ ${p.bT} ＋</span><span class="split-carry-one">1</span><span>＝</span>`
        : `<span>${p.aT} ＋</span><span class="split-carry-one">1</span><span>＝</span>`;
      dom.sumSplitEq.innerHTML = `
        ${exprHtml}
        <span class="split-digit split-digit--tens">${p.ansT}</span>
      `;
      dom.sumSplitHint.textContent = `把綠色「${p.ansT}」填落十位答案格！`;
    } else {
      dom.sumSplitCard.hidden = true;
    }
  }

  /* ==================== 右側聖誕樹獎勵區渲染 ==================== */
  function renderTreePanel() {
    const total = settings.questionCount;
    const ornaments = global.XmasVisuals.getOrnamentsList(total);
    const unlocked = state.unlockedOrnaments;
    const isAllLit = unlocked >= total;

    dom.treeCountPill.textContent = `${unlocked} / ${total}`;
    global.XmasVisuals.renderChristmasTree(
      dom.gameTreeStage,
      unlocked,
      total,
      state.newlyAddedOrnament,
      isAllLit
    );

    if (unlocked < total) {
      const nextItem = ornaments[unlocked];
      dom.nextOrnamentBox.hidden = false;
      dom.nextOrnamentName.textContent = `${nextItem.emoji} ${nextItem.name}`;
    } else {
      dom.nextOrnamentBox.hidden = true;
    }

    dom.ornamentTray.innerHTML = "";
    ornaments.forEach((item, idx) => {
      const chip = document.createElement("span");
      chip.className = `tray-chip ${idx < unlocked ? "is-earned" : ""}`;
      chip.title = item.name;
      chip.textContent = item.emoji;
      dom.ornamentTray.appendChild(chip);
    });
  }

  /* ==================== 主畫面整合刷新 ==================== */
  function renderCurrentPhaseUI() {
    const ph = state.phase;

    // 切換右側子面板
    const isKeypadPhase = [
      PHASES.WRITE_VERTICAL,
      PHASES.ONES_WRITE_CARRY,
      PHASES.ONES_WRITE_ANS,
      PHASES.TENS_WRITE_ANS,
    ].includes(ph);
    const isHelperPhase = [
      PHASES.ONES_DRAW,
      PHASES.ONES_COUNT,
      PHASES.TENS_DRAW,
      PHASES.TENS_COUNT,
    ].includes(ph);
    const isDonePhase = ph === PHASES.QUESTION_DONE;

    dom.panelKeypad.hidden = !isKeypadPhase;
    dom.panelHelper.hidden = !isHelperPhase;
    dom.panelQuestionDone.hidden = !isDonePhase;

    // 更新四步驟條
    if (ph === PHASES.WRITE_VERTICAL) updateStepper(1);
    else if (ph === PHASES.ONES_DRAW || ph === PHASES.TENS_DRAW) updateStepper(2);
    else if (ph === PHASES.ONES_COUNT || ph === PHASES.TENS_COUNT) updateStepper(3);
    else updateStepper(4);

    renderHorizontalEquation();
    renderVerticalCard();

    if (isKeypadPhase) {
      renderSumSplitCard();
      updateKeypadHints();
    } else if (isHelperPhase) {
      renderHelperPanel();
    }
  }

  /* ==================== 狀態轉換流程 ==================== */
  function startRound() {
    clearPhaseTimer();
    global.XmasVisuals.clearSnowfall(dom.snowLayer);

    state.problems = global.XmasMathEngine.generateRound(settings.mode, settings.questionCount);
    state.currentIndex = 0;
    state.unlockedOrnaments = 0;
    state.newlyAddedOrnament = -1;
    state.tool = settings.tool;

    dom.hudModeTag.textContent = global.XmasMathEngine.MODE_LABELS[settings.mode];
    showScreen("screen-game");
    loadQuestion(0);
  }

  function loadQuestion(idx) {
    clearPhaseTimer();
    state.currentIndex = idx;
    state.newlyAddedOrnament = -1;
    state.verticalFilled = {
      topTens: false,
      topOnes: false,
      bottomTens: false,
      bottomOnes: false,
    };
    state.activeWriteSlot = null;
    state.tokens = [];
    state.countedIndices = new Set();
    state.countValues = new Map();
    state.countTrail = [];
    state.carryFilled = false;
    state.ansOnesFilled = false;
    state.ansTensFilled = false;
    state.wrongStreak = 0;
    state.phase = PHASES.WRITE_VERTICAL;

    dom.questionCounter.textContent = `第 ${idx + 1} / ${settings.questionCount} 題`;
    setFeedback("請自己點選直式裡的空格，再用下方數字鍵盤填入數字！", "");
    renderTreePanel();
    renderCurrentPhaseUI();

    const p = currentProblem();
    setPrompt(
      "步驟 1：寫直式",
      `看著橫式 ${p.a} ＋ ${p.b}，請點選直式方格再按數字填入！`,
      "default"
    );
  }

  function nextUnfilledWriteSlot() {
    const p = currentProblem();
    const order = p.hasBottomTens
      ? ["topTens", "topOnes", "bottomTens", "bottomOnes"]
      : ["topTens", "topOnes", "bottomOnes"];
    return order.find((slot) => !state.verticalFilled[slot]) || null;
  }

  function announceWriteSlotPrompt(slotName) {
    if (slotName === "topTens") {
      setPrompt("步驟 1：寫直式", "已點選第一行「十位」格，看著橫式按數字輸入！", "tens");
    } else if (slotName === "topOnes") {
      setPrompt("步驟 1：寫直式", "已點選第一行「個位」格，看著橫式按數字輸入！", "ones");
    } else if (slotName === "bottomTens") {
      setPrompt("步驟 1：寫直式", "已點選第二行「十位」格，看著橫式按數字輸入！", "tens");
    } else if (slotName === "bottomOnes") {
      setPrompt("步驟 1：寫直式", "已點選第二行「個位」格，看著橫式按數字輸入！", "ones");
    }
  }

  function enterOnesDraw() {
    const p = currentProblem();
    state.phase = PHASES.ONES_DRAW;
    state.tokens = [];
    state.countedIndices = new Set();
    state.countValues = new Map();
    state.countTrail = [p.aO];
    state.wrongStreak = 0;
    setFeedback("", "");
    renderCurrentPhaseUI();

    const actionWord = state.tool === "fingers" ? `伸出 ${p.bO} 隻手指` : `畫 ${p.bO} 個圈`;
    setPrompt(
      "步驟 2（個位）：畫圈圈／數手指",
      `先算個位！心裡記住「${p.aO}」，幫下面「${p.bO}」${actionWord}！`,
      "ones"
    );
  }

  function enterOnesCount() {
    const p = currentProblem();
    state.phase = PHASES.ONES_COUNT;
    state.countedIndices = new Set();
    state.countValues = new Map();
    state.countTrail = [p.aO];
    state.wrongStreak = 0;
    setFeedback("逐個點擊剛才畫好的圈圈或手指，自己大聲順數下去！", "good");
    renderCurrentPhaseUI();

    const itemWord = state.tool === "fingers" ? "手指" : "圈圈";
    setPrompt(
      "步驟 3（個位）：順數",
      `心裡記住「${p.aO}」，逐個點擊${itemWord}，自己順數落去！`,
      "ones"
    );
  }

  function enterOnesWriteCarry() {
    const p = currentProblem();
    state.phase = PHASES.ONES_WRITE_CARRY;
    state.wrongStreak = 0;
    setFeedback("", "");
    renderCurrentPhaseUI();

    setPrompt(
      "步驟 4（個位寫答案）：進位 1",
      `${p.aO} ＋ ${p.bO} ＝ ${p.onesSum}！滿十要進位，先把紅色「1」填在十位右下角紅框！`,
      "carry"
    );
  }

  function enterOnesWriteAns() {
    const p = currentProblem();
    state.phase = PHASES.ONES_WRITE_ANS;
    state.wrongStreak = 0;
    setFeedback("進位 1 寫好了！再寫黃色個位答案。", "good");
    renderCurrentPhaseUI();

    setPrompt(
      "步驟 4（個位寫答案）：寫個位",
      `再把黃色「${p.ansO}」填進個位答案格！`,
      "ones"
    );
  }

  function enterTensDraw() {
    const p = currentProblem();
    state.phase = PHASES.TENS_DRAW;
    state.tokens = [];
    state.countedIndices = new Set();
    state.countValues = new Map();
    state.countTrail = [p.aT];
    state.wrongStreak = 0;
    setFeedback("記得要把紅色的「1」也畫出來喔！", "");
    renderCurrentPhaseUI();

    if (p.hasBottomTens) {
      setPrompt(
        "步驟 2（十位）：畫圈圈／數手指",
        `輪到十位！心裡記住「${p.aT}」，加下方「${p.bT}」和紅色「<span class="text-carry-red">1</span>」！`,
        "tens"
      );
    } else {
      setPrompt(
        "步驟 2（十位）：畫圈圈／數手指",
        `輪到十位！心裡記住「${p.aT}」，再加紅色「<span class="text-carry-red">1</span>」！`,
        "tens"
      );
    }
  }

  function enterTensCount() {
    const p = currentProblem();
    state.phase = PHASES.TENS_COUNT;
    state.countedIndices = new Set();
    state.countValues = new Map();
    state.countTrail = [p.aT];
    state.wrongStreak = 0;
    setFeedback("逐個點擊自己大聲順數，把紅色的「1」也數進去！", "good");
    renderCurrentPhaseUI();

    setPrompt(
      "步驟 3（十位）：順數",
      `心裡記住十位「${p.aT}」，逐個點擊自己順數（包括紅色 <span class="text-carry-red">1</span>）！`,
      "tens"
    );
  }

  function enterTensWriteAns() {
    const p = currentProblem();
    state.phase = PHASES.TENS_WRITE_ANS;
    state.wrongStreak = 0;
    setFeedback("", "");
    renderCurrentPhaseUI();

    setPrompt(
      "步驟 4（十位寫答案）：寫十位",
      `十位順數完是「${p.ansT}」，把「${p.ansT}」填進十位答案格！`,
      "tens"
    );
  }

  function enterQuestionDone() {
    const p = currentProblem();
    const total = settings.questionCount;
    const ornaments = global.XmasVisuals.getOrnamentsList(total);
    const earned = ornaments[state.unlockedOrnaments];

    state.phase = PHASES.QUESTION_DONE;
    state.newlyAddedOrnament = state.unlockedOrnaments;
    state.unlockedOrnaments += 1;
    state.wrongStreak = 0;

    dom.doneOrnamentEmoji.textContent = earned ? earned.emoji : "⭐";
    dom.doneTitle.textContent = `好叻呀！${p.a} ＋ ${p.b} ＝ ${p.sum}`;
    dom.doneDesc.textContent = earned
      ? `你獲得了「${earned.name}」，已經掛上聖誕樹啦！`
      : "你完成這題進位加法啦！";

    const isLast = state.currentIndex >= total - 1;
    dom.btnNextQuestion.textContent = isLast ? "🎄 點亮整棵聖誕樹！" : "下一題 ➜";

    setFeedback("完成四步驟！你做得非常棒！", "good");
    renderTreePanel();
    renderCurrentPhaseUI();

    global.XmasAudio.playQuestionComplete();
    global.XmasVisuals.triggerSnowfall(dom.snowLayer, 2600);

    setPrompt(
      "🎉 本題完成",
      `${p.a} ＋ ${p.b} ＝ ${p.sum}！獲得「${earned ? earned.name : "聖誕掛飾"}」！`,
      "tens"
    );
  }

  function enterRoundComplete() {
    clearPhaseTimer();
    const total = settings.questionCount;
    const ornaments = global.XmasVisuals.getOrnamentsList(total);

    showScreen("screen-complete");
    global.XmasVisuals.renderChristmasTree(dom.completeTreeStage, total, total, total - 1, true);
    dom.completeSummary.textContent = `你用「寫直式 → 畫圈圈／數手指 → 順數 → 寫答案」完成了 ${total} 題 100 以內的進位加法，成功點亮整棵聖誕樹！`;

    dom.completeBadges.innerHTML = "";
    ornaments.forEach((item) => {
      const span = document.createElement("span");
      span.className = "earned-pill";
      span.textContent = `${item.emoji} ${item.name}`;
      dom.completeBadges.appendChild(span);
    });

    global.XmasAudio.playXmasFinish();
    global.XmasVisuals.triggerSnowfall(dom.snowLayer, 5500);
  }

  /* ==================== 互動事件處理 ==================== */
  function handleVerticalSlotClick(slotName) {
    if (state.phase !== PHASES.WRITE_VERTICAL || state.transitionLock) return;
    global.XmasAudio.unlock();
    const p = currentProblem();

    // 初階特別教學防錯：學生嘗試點擊第二行十位格時輕晃並給予溫和位值提醒
    if (slotName === "bottomTens" && !p.hasBottomTens) {
      global.XmasAudio.playGentleNudge();
      shakeElement(dom.slotBottomTens, true);
      const msg = `${p.bO} 係個位數，十位格要留空，請點選右邊黃色個位格！`;
      setFeedback(msg, "nudge");
      return;
    }

    if (state.verticalFilled[slotName]) return;
    global.XmasAudio.playTap();
    state.activeWriteSlot = slotName;
    state.wrongStreak = 0;
    setFeedback("請按下方數字鍵盤輸入這個方格的數字！", "");
    renderCurrentPhaseUI();
    announceWriteSlotPrompt(slotName);
  }

  function getSlotElByName(slotName) {
    switch (slotName) {
      case "topTens": return dom.slotTopTens;
      case "topOnes": return dom.slotTopOnes;
      case "bottomTens": return dom.slotBottomTens;
      case "bottomOnes": return dom.slotBottomOnes;
      default: return null;
    }
  }

  function handleKeypadDigit(digit) {
    if (state.transitionLock) return;
    global.XmasAudio.unlock();
    const p = currentProblem();

    if (state.phase === PHASES.WRITE_VERTICAL) {
      if (!state.activeWriteSlot) {
        global.XmasAudio.playGentleNudge();
        shakeElement(dom.verticalCard);
        setFeedback("請先點選直式裡你想填的方格，再按數字！", "nudge");
        return;
      }

      const expected = getExpectedKeypadDigit();
      if (digit === expected) {
        state.verticalFilled[state.activeWriteSlot] = true;
        state.activeWriteSlot = null;
        state.wrongStreak = 0;
        global.XmasAudio.playTap();

        const remainingSlot = nextUnfilledWriteSlot();
        if (remainingSlot) {
          setFeedback("填對了！請點選下一個直式方格繼續填入。", "good");
          renderCurrentPhaseUI();
          setPrompt(
            "步驟 1：寫直式",
            "填對了！請繼續點選下一個直式方格，再按數字填入！",
            "default"
          );
        } else {
          // 步驟 1 全部完成
          state.transitionLock = true;
          renderCurrentPhaseUI();
          global.XmasAudio.playStepDone();
          setFeedback("直式寫好啦！先從「個位」開始計！", "good");
          phaseTimer = setTimeout(() => {
            state.transitionLock = false;
            enterOnesDraw();
          }, 580);
        }
      } else {
        state.wrongStreak += 1;
        global.XmasAudio.playGentleNudge();
        shakeElement(getSlotElByName(state.activeWriteSlot), true);
        const hintMsg =
          state.wrongStreak >= 2
            ? `這個數字不對喔，試試看閃亮亮的「${expected}」！`
            : "這個數字不對喔，再看看橫式，想一想再填！";
        setFeedback(hintMsg, "nudge");
        updateKeypadHints();
      }
      return;
    }

    if (state.phase === PHASES.ONES_WRITE_CARRY) {
      if (digit === 1) {
        state.carryFilled = true;
        state.wrongStreak = 0;
        global.XmasAudio.playStepDone();
        renderCurrentPhaseUI();
        state.transitionLock = true;
        phaseTimer = setTimeout(() => {
          state.transitionLock = false;
          enterOnesWriteAns();
        }, 380);
      } else {
        state.wrongStreak += 1;
        global.XmasAudio.playGentleNudge();
        shakeElement(dom.slotCarry, true);
        setFeedback("滿十進一，十位右下角紅框要填「1」喔！", "nudge");
        updateKeypadHints();
      }
      return;
    }

    if (state.phase === PHASES.ONES_WRITE_ANS) {
      if (digit === p.ansO) {
        state.ansOnesFilled = true;
        state.wrongStreak = 0;
        global.XmasAudio.playStepDone();
        setFeedback(`個位答案「${p.ansO}」寫好了！接下來算十位！`, "good");
        renderCurrentPhaseUI();
        state.transitionLock = true;
        phaseTimer = setTimeout(() => {
          state.transitionLock = false;
          enterTensDraw();
        }, 650);
      } else {
        state.wrongStreak += 1;
        global.XmasAudio.playGentleNudge();
        shakeElement(dom.slotAnsOnes, true);
        setFeedback(`看看上面黃色數字，個位答案格要填「${p.ansO}」喔！`, "nudge");
        updateKeypadHints();
      }
      return;
    }

    if (state.phase === PHASES.TENS_WRITE_ANS) {
      if (digit === p.ansT) {
        state.ansTensFilled = true;
        state.wrongStreak = 0;
        renderCurrentPhaseUI();
        state.transitionLock = true;
        phaseTimer = setTimeout(() => {
          state.transitionLock = false;
          enterQuestionDone();
        }, 420);
      } else {
        state.wrongStreak += 1;
        global.XmasAudio.playGentleNudge();
        shakeElement(dom.slotAnsTens, true);
        setFeedback(`十位順數結果是「${p.ansT}」，別忘了加上紅色的 1 喔！`, "nudge");
        updateKeypadHints();
      }
    }
  }

  function handleAddToken(kind) {
    if (state.transitionLock) return;
    if (state.phase !== PHASES.ONES_DRAW && state.phase !== PHASES.TENS_DRAW) return;
    global.XmasAudio.unlock();

    if (state.tokens.length >= 10) {
      global.XmasAudio.playGentleNudge();
      shakeElement(dom.helperVisualStage);
      setFeedback("最多畫 10 個喔！如果畫太多可以按「擦去一個」。", "nudge");
      return;
    }

    const tokenKind = kind || (state.phase === PHASES.ONES_DRAW ? "ones" : "tens");
    state.tokens.push({ kind: tokenKind });
    global.XmasAudio.playDraw(state.tokens.length);
    setFeedback("", "");
    renderHelperPanel();
  }

  function handleRemoveToken() {
    if (state.transitionLock) return;
    if (state.phase !== PHASES.ONES_DRAW && state.phase !== PHASES.TENS_DRAW) return;
    if (state.tokens.length <= 0) return;

    global.XmasAudio.unlock();
    state.tokens.pop();
    global.XmasAudio.playErase();
    setFeedback("", "");
    renderHelperPanel();
  }

  function handleConfirmDraw() {
    if (state.transitionLock) return;
    if (state.phase !== PHASES.ONES_DRAW && state.phase !== PHASES.TENS_DRAW) return;
    global.XmasAudio.unlock();

    const p = currentProblem();
    const isFingers = state.tool === "fingers";
    const unit = isFingers ? "隻" : "個";
    const verb = isFingers ? "伸出" : "畫";
    const undoLabel = isFingers ? "收回一隻" : "擦去一個";

    if (state.phase === PHASES.ONES_DRAW) {
      const count = state.tokens.length;
      if (count === p.bO) {
        state.wrongStreak = 0;
        global.XmasAudio.playStepDone();
        setFeedback("數量剛剛好！現在開始順數！", "good");
        enterOnesCount();
        return;
      }

      state.wrongStreak += 1;
      global.XmasAudio.playGentleNudge();
      shakeElement(dom.helperVisualStage);
      if (count === 0) {
        setFeedback(`還沒有${verb}喔！看看個位下面數字「${p.bO}」，先${verb}出來吧！`, "nudge");
      } else if (count < p.bO) {
        setFeedback(`你${verb}了 ${count} ${unit}，還不夠喔！再數一數下方數字「${p.bO}」吧！`, "nudge");
      } else {
        setFeedback(`你${verb}了 ${count} ${unit}，太多了！按「${undoLabel}」減少幾個吧！`, "nudge");
      }
      return;
    }

    // 十位檢查：總數需等於 下方十位數（p.bT）＋ 紅色 1
    const count = state.tokens.length;
    const expectedTensTokens = p.bT + 1;

    if (count === expectedTensTokens) {
      state.wrongStreak = 0;
      global.XmasAudio.playStepDone();
      setFeedback("數量剛剛好！現在開始順數！", "good");
      enterTensCount();
      return;
    }

    state.wrongStreak += 1;
    global.XmasAudio.playGentleNudge();
    shakeElement(dom.helperVisualStage);

    if (count === 0) {
      setFeedback(`還沒有${verb}喔！記得把下方數字和紅色的 1 都${verb}出來！`, "nudge");
    } else if (p.hasBottomTens && count === p.bT) {
      setFeedback(`你${verb}了 ${count} ${unit}，別忘了還要多${verb} 1 ${unit}加上紅色的 1 喔！`, "nudge");
    } else if (count < expectedTensTokens) {
      setFeedback(`你${verb}了 ${count} ${unit}，還不夠喔！再數一數下方數字加上紅色的 1！`, "nudge");
    } else {
      setFeedback(`你${verb}了 ${count} ${unit}，太多了！按「${undoLabel}」減少幾個吧！`, "nudge");
    }
  }

  function handleCountTokenTap(idx) {
    if (state.transitionLock) return;
    if (state.phase !== PHASES.ONES_COUNT && state.phase !== PHASES.TENS_COUNT) return;
    if (state.countedIndices.has(idx)) return;

    global.XmasAudio.unlock();
    const cfg = getHelperConfig();
    const stepNum = state.countedIndices.size + 1;
    const countedValue = cfg.keepNum + stepNum;

    state.countedIndices.add(idx);
    state.countValues.set(idx, countedValue);
    state.countTrail.push(countedValue);

    global.XmasAudio.playCountTick(stepNum);
    renderHelperPanel();

    if (state.countedIndices.size >= state.tokens.length) {
      state.transitionLock = true;
      setFeedback(`順數到 ${countedValue} 啦！準備寫答案！`, "good");
      phaseTimer = setTimeout(() => {
        state.transitionLock = false;
        if (state.phase === PHASES.ONES_COUNT) {
          enterOnesWriteCarry();
        } else {
          enterTensWriteAns();
        }
      }, 780);
    }
  }

  function switchTool(newTool) {
    if (newTool !== "circles" && newTool !== "fingers") return;
    global.XmasAudio.unlock();
    global.XmasAudio.playTap();
    state.tool = newTool;
    if (
      state.phase === PHASES.ONES_DRAW ||
      state.phase === PHASES.ONES_COUNT ||
      state.phase === PHASES.TENS_DRAW ||
      state.phase === PHASES.TENS_COUNT
    ) {
      renderHelperPanel();
    }
  }

  /* ==================== 音效按鈕與長按老師設定 ==================== */
  function syncAudioButtons() {
    dom.sfxIcon.textContent = settings.sfxEnabled ? "🔔" : "🔕";
    dom.btnToggleSfx.classList.toggle("is-off", !settings.sfxEnabled);
  }

  function showHoldToast() {
    dom.holdToast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.holdToast.classList.remove("is-visible");
    }, 2100);
  }

  function bindTeacherLongPress() {
    const HOLD_MS = 1000;
    const CIRCUMFERENCE = 120;
    let pressing = false;
    let startTime = 0;
    let rafId = null;

    function resetRing() {
      pressing = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      dom.teacherHoldProgress.style.strokeDashoffset = String(CIRCUMFERENCE);
    }

    function tick(now) {
      if (!pressing) return;
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / HOLD_MS);
      dom.teacherHoldProgress.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - ratio));
      if (ratio >= 1) {
        resetRing();
        openSettingsModal();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    function startHold(ev) {
      ev.preventDefault();
      global.XmasAudio.unlock();
      pressing = true;
      startTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    function endHold() {
      if (!pressing) return;
      const elapsed = performance.now() - startTime;
      resetRing();
      if (elapsed < HOLD_MS) {
        showHoldToast();
      }
    }

    dom.btnTeacherSettings.addEventListener("pointerdown", startHold);
    dom.btnTeacherSettings.addEventListener("pointerup", endHold);
    dom.btnTeacherSettings.addEventListener("pointerleave", resetRing);
    dom.btnTeacherSettings.addEventListener("pointercancel", resetRing);
  }

  function syncSettingsModalUI() {
    dom.settingModeGroup.querySelectorAll(".setting-opt").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.value === draftSettings.mode);
    });
    dom.settingCountGroup.querySelectorAll(".setting-opt").forEach((btn) => {
      btn.classList.toggle("is-selected", Number(btn.dataset.value) === draftSettings.questionCount);
    });
    dom.settingToolGroup.querySelectorAll(".setting-opt").forEach((btn) => {
      btn.classList.toggle("is-selected", btn.dataset.value === draftSettings.tool);
    });
    dom.chkSettingSfx.checked = draftSettings.sfxEnabled;
  }

  function openSettingsModal() {
    draftSettings = { ...settings };
    syncSettingsModalUI();
    dom.modalSettings.hidden = false;
    global.XmasAudio.playTap();
  }

  function closeSettingsModal() {
    dom.modalSettings.hidden = true;
  }

  function syncStartModePills() {
    dom.startModePills.querySelectorAll(".mode-pill").forEach((pill) => {
      const selected = pill.dataset.mode === settings.mode;
      pill.classList.toggle("is-selected", selected);
      pill.setAttribute("aria-checked", String(selected));
    });
  }

  /* ==================== 初始化綁定 ==================== */
  function cacheDom() {
    dom.snowLayer = $("snowLayer");
    dom.screenStart = $("screen-start");
    dom.screenGame = $("screen-game");
    dom.screenComplete = $("screen-complete");

    dom.startTreePreview = $("startTreePreview");
    dom.startModePills = $("startModePills");
    dom.btnStartGame = $("btnStartGame");

    dom.btnBackHome = $("btnBackHome");
    dom.questionCounter = $("questionCounter");
    dom.hudModeTag = $("hudModeTag");
    dom.btnToggleSfx = $("btnToggleSfx");
    dom.sfxIcon = $("sfxIcon");
    dom.btnTeacherSettings = $("btnTeacherSettings");
    dom.teacherHoldProgress = $("teacherHoldProgress");
    dom.holdToast = $("holdToast");

    dom.stepChip1 = $("stepChip1");
    dom.stepChip2 = $("stepChip2");
    dom.stepChip3 = $("stepChip3");
    dom.stepChip4 = $("stepChip4");

    dom.promptBanner = $("promptBanner");
    dom.promptColumnBadge = $("promptColumnBadge");
    dom.promptText = $("promptText");
    dom.horizontalEq = $("horizontalEq");

    dom.verticalCard = $("verticalCard");
    dom.tensSpotlight = $("tensSpotlight");
    dom.onesSpotlight = $("onesSpotlight");
    dom.slotTopTens = $("slotTopTens");
    dom.slotTopOnes = $("slotTopOnes");
    dom.slotBottomTens = $("slotBottomTens");
    dom.slotBottomOnes = $("slotBottomOnes");
    dom.slotCarry = $("slotCarry");
    dom.slotAnsTens = $("slotAnsTens");
    dom.slotAnsOnes = $("slotAnsOnes");

    dom.valTopTens = $("valTopTens");
    dom.valTopOnes = $("valTopOnes");
    dom.valBottomTens = $("valBottomTens");
    dom.valBottomOnes = $("valBottomOnes");
    dom.valCarry = $("valCarry");
    dom.valAnsTens = $("valAnsTens");
    dom.valAnsOnes = $("valAnsOnes");

    dom.panelKeypad = $("panelKeypad");
    dom.sumSplitCard = $("sumSplitCard");
    dom.sumSplitEq = $("sumSplitEq");
    dom.sumSplitHint = $("sumSplitHint");
    dom.keypadButtons = Array.from(document.querySelectorAll("#keypadGrid .num-key"));

    dom.panelHelper = $("panelHelper");
    dom.anchorStrip = $("anchorStrip");
    dom.btnToolCircles = $("btnToolCircles");
    dom.btnToolFingers = $("btnToolFingers");
    dom.helperVisualStage = $("helperVisualStage");
    dom.drawControls = $("drawControls");
    dom.btnAddToken = $("btnAddToken");
    dom.btnRemoveToken = $("btnRemoveToken");
    dom.btnConfirmDraw = $("btnConfirmDraw");
    dom.countStrip = $("countStrip");
    dom.countTrail = $("countTrail");

    dom.panelQuestionDone = $("panelQuestionDone");
    dom.doneOrnamentEmoji = $("doneOrnamentEmoji");
    dom.doneTitle = $("doneTitle");
    dom.doneDesc = $("doneDesc");
    dom.btnNextQuestion = $("btnNextQuestion");

    dom.feedbackBar = $("feedbackBar");

    dom.treeCountPill = $("treeCountPill");
    dom.gameTreeStage = $("gameTreeStage");
    dom.nextOrnamentBox = $("nextOrnamentBox");
    dom.nextOrnamentName = $("nextOrnamentName");
    dom.ornamentTray = $("ornamentTray");

    dom.completeTreeStage = $("completeTreeStage");
    dom.completeSummary = $("completeSummary");
    dom.completeBadges = $("completeBadges");
    dom.btnPlayAgain = $("btnPlayAgain");
    dom.btnCompleteHome = $("btnCompleteHome");

    dom.modalSettings = $("modalSettings");
    dom.btnCloseSettings = $("btnCloseSettings");
    dom.btnCancelSettings = $("btnCancelSettings");
    dom.btnApplySettings = $("btnApplySettings");
    dom.settingModeGroup = $("settingModeGroup");
    dom.settingCountGroup = $("settingCountGroup");
    dom.settingToolGroup = $("settingToolGroup");
    dom.chkSettingSfx = $("chkSettingSfx");
  }

  function bindEvents() {
    // 首頁難度選擇
    dom.startModePills.querySelectorAll(".mode-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        global.XmasAudio.unlock();
        global.XmasAudio.playTap();
        settings.mode = pill.dataset.mode;
        saveSettings();
        syncStartModePills();
      });
    });

    dom.btnStartGame.addEventListener("click", () => {
      global.XmasAudio.unlock();
      global.XmasAudio.playStepDone();
      startRound();
    });

    dom.btnBackHome.addEventListener("click", () => {
      clearPhaseTimer();
      global.XmasVisuals.clearSnowfall(dom.snowLayer);
      syncStartModePills();
      showScreen("screen-start");
    });

    // 頂部音效開關
    dom.btnToggleSfx.addEventListener("click", () => {
      global.XmasAudio.unlock();
      settings.sfxEnabled = !settings.sfxEnabled;
      global.XmasAudio.setSfxEnabled(settings.sfxEnabled);
      saveSettings();
      syncAudioButtons();
      if (settings.sfxEnabled) global.XmasAudio.playTap();
    });

    bindTeacherLongPress();

    // 直式格子點擊（步驟 1）
    dom.slotTopTens.addEventListener("click", () => handleVerticalSlotClick("topTens"));
    dom.slotTopOnes.addEventListener("click", () => handleVerticalSlotClick("topOnes"));
    dom.slotBottomTens.addEventListener("click", () => handleVerticalSlotClick("bottomTens"));
    dom.slotBottomOnes.addEventListener("click", () => handleVerticalSlotClick("bottomOnes"));

    // 數字鍵盤
    dom.keypadButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        handleKeypadDigit(Number(btn.dataset.digit));
      });
    });

    // 實體鍵盤支援（白板／桌機操作便利）
    global.addEventListener("keydown", (ev) => {
      if (dom.screenGame.hidden || !dom.modalSettings.hidden) return;
      if (ev.key >= "0" && ev.key <= "9") {
        if (!dom.panelKeypad.hidden) {
          handleKeypadDigit(Number(ev.key));
        }
      } else if (ev.key === "Enter" && state.phase === PHASES.QUESTION_DONE) {
        dom.btnNextQuestion.click();
      }
    });

    // 畫圈圈／數手指工具切換與操作
    dom.btnToolCircles.addEventListener("click", () => switchTool("circles"));
    dom.btnToolFingers.addEventListener("click", () => switchTool("fingers"));
    dom.btnAddToken.addEventListener("click", () => {
      handleAddToken(state.phase === PHASES.ONES_DRAW ? "ones" : "tens");
    });
    dom.btnRemoveToken.addEventListener("click", handleRemoveToken);
    dom.btnConfirmDraw.addEventListener("click", handleConfirmDraw);

    // 下一題／點亮聖誕樹
    dom.btnNextQuestion.addEventListener("click", () => {
      global.XmasAudio.unlock();
      global.XmasAudio.playTap();
      if (state.currentIndex >= settings.questionCount - 1) {
        enterRoundComplete();
      } else {
        loadQuestion(state.currentIndex + 1);
      }
    });

    // 完成畫面按鈕
    dom.btnPlayAgain.addEventListener("click", () => {
      global.XmasAudio.unlock();
      global.XmasAudio.playStepDone();
      startRound();
    });

    dom.btnCompleteHome.addEventListener("click", () => {
      global.XmasVisuals.clearSnowfall(dom.snowLayer);
      syncStartModePills();
      showScreen("screen-start");
    });

    // 老師設定彈窗
    dom.settingModeGroup.querySelectorAll(".setting-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        draftSettings.mode = btn.dataset.value;
        syncSettingsModalUI();
      });
    });

    dom.settingCountGroup.querySelectorAll(".setting-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        draftSettings.questionCount = Number(btn.dataset.value);
        syncSettingsModalUI();
      });
    });

    dom.settingToolGroup.querySelectorAll(".setting-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        draftSettings.tool = btn.dataset.value;
        syncSettingsModalUI();
      });
    });

    dom.chkSettingSfx.addEventListener("change", () => {
      draftSettings.sfxEnabled = dom.chkSettingSfx.checked;
    });

    dom.btnCloseSettings.addEventListener("click", closeSettingsModal);
    dom.btnCancelSettings.addEventListener("click", closeSettingsModal);
    dom.modalSettings.addEventListener("click", (ev) => {
      if (ev.target === dom.modalSettings) closeSettingsModal();
    });

    dom.btnApplySettings.addEventListener("click", () => {
      settings = { ...draftSettings };
      saveSettings();
      global.XmasAudio.setSfxEnabled(settings.sfxEnabled);
      syncAudioButtons();
      syncStartModePills();
      closeSettingsModal();
      startRound();
    });
  }

  function init() {
    cacheDom();
    global.XmasAudio.init();
    global.XmasAudio.setSfxEnabled(settings.sfxEnabled);
    syncAudioButtons();
    syncStartModePills();

    // 首頁裝飾聖誕樹預覽（掛滿 5 款掛飾，營造節日感）
    global.XmasVisuals.renderChristmasTree(dom.startTreePreview, 5, 5, -1, true);

    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
