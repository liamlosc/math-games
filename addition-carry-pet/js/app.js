/* =====================================================
   js/app.js — 《100以內的進位加法》主控程式
   分步鷹架：進位 1 → 個位答案 → 十位答案 → 獲得餅乾餵寵物
   ===================================================== */

(function () {
  const STORAGE_KEY = "hk_carry_addition_pet_v1";

  const DEFAULT_STATE = {
    settings: {
      mode: "mixed", // 'twoPlusOne' | 'twoPlusTwo' | 'mixed'
      autoBlocks: false,
      muted: false,
    },
    pet: {
      stage: 0, // 0: 神秘蛋, 1: 寶寶期, 2: 成長期, 3: 成熟期(慶祝後領新蛋)
      petId: null,
      biscuits: 0, // 0..5
      eggPalette: 0,
      collection: {}, // { dino: 1, cat: 2, ... }
    },
    stats: {
      solved: 0,
      firstTrySolved: 0,
      helperUsed: 0,
      errCarry: 0,
      errOnes: 0,
      errTens: 0,
    },
  };

  let state = loadState();
  let currentProblem = null;
  let currentStep = "carry"; // 'carry' | 'ones' | 'tens' | 'feed'
  let problemHadError = false;
  let stepWrongCount = 0;
  let blocksVisible = false;
  let isTenBundled = false;
  let helperCountedForProblem = false;
  let isFeedingLocked = false;
  let pendingNewEggAfterModal = false;

  // DOM 參照
  const el = {
    modeBadge: document.getElementById("modeBadge"),
    galleryCountBadge: document.getElementById("galleryCountBadge"),
    openGalleryBtn: document.getElementById("openGalleryBtn"),
    muteBtn: document.getElementById("muteBtn"),
    muteIcon: document.getElementById("muteIcon"),
    teacherBtn: document.getElementById("teacherBtn"),
    holdToast: document.getElementById("holdToast"),

    stepBanner: document.getElementById("stepBanner"),
    stepPill: document.getElementById("stepPill"),
    stepText: document.getElementById("stepText"),

    tensColHighlight: document.getElementById("tensColHighlight"),
    onesColHighlight: document.getElementById("onesColHighlight"),
    carryBox: document.getElementById("carryBox"),
    carryVal: document.getElementById("carryVal"),
    topTens: document.getElementById("topTens"),
    topOnes: document.getElementById("topOnes"),
    bottomTens: document.getElementById("bottomTens"),
    bottomOnes: document.getElementById("bottomOnes"),
    ansTensBox: document.getElementById("ansTensBox"),
    ansTensVal: document.getElementById("ansTensVal"),
    ansOnesBox: document.getElementById("ansOnesBox"),
    ansOnesVal: document.getElementById("ansOnesVal"),

    feedbackMsg: document.getElementById("feedbackMsg"),
    toggleBlocksBtn: document.getElementById("toggleBlocksBtn"),
    toggleBlocksText: document.getElementById("toggleBlocksText"),
    blocksDrawer: document.getElementById("blocksDrawer"),
    blocksTitle: document.getElementById("blocksTitle"),
    bundleTenBtn: document.getElementById("bundleTenBtn"),
    blocksContent: document.getElementById("blocksContent"),

    keypadWrap: document.getElementById("keypadWrap"),
    numKeys: Array.from(document.querySelectorAll(".num-key")),
    rewardStage: document.getElementById("rewardStage"),
    rewardBiscuit: document.getElementById("rewardBiscuit"),

    petDropZone: document.getElementById("petDropZone"),
    petStageChip: document.getElementById("petStageChip"),
    petNameLabel: document.getElementById("petNameLabel"),
    petSpeech: document.getElementById("petSpeech"),
    petAvatarWrap: document.getElementById("petAvatarWrap"),
    petHearts: document.getElementById("petHearts"),
    progressTitle: document.getElementById("progressTitle"),
    progressFraction: document.getElementById("progressFraction"),
    biscuitSlots: Array.from(document.querySelectorAll(".biscuit-slot")),
    journeySteps: Array.from(document.querySelectorAll(".journey-step")),

    dragLayer: document.getElementById("dragLayer"),

    evolutionModal: document.getElementById("evolutionModal"),
    confettiBurst: document.getElementById("confettiBurst"),
    evoBadge: document.getElementById("evoBadge"),
    evoTitle: document.getElementById("evoTitle"),
    evoPetShowcase: document.getElementById("evoPetShowcase"),
    evoDesc: document.getElementById("evoDesc"),
    evoContinueBtn: document.getElementById("evoContinueBtn"),

    galleryModal: document.getElementById("galleryModal"),
    closeGalleryBtn: document.getElementById("closeGalleryBtn"),
    galleryGrid: document.getElementById("galleryGrid"),

    teacherModal: document.getElementById("teacherModal"),
    closeTeacherBtn: document.getElementById("closeTeacherBtn"),
    difficultyBtns: Array.from(document.querySelectorAll("#difficultyGroup .seg-btn")),
    autoBlocksToggle: document.getElementById("autoBlocksToggle"),
    statSolved: document.getElementById("statSolved"),
    statAccuracy: document.getElementById("statAccuracy"),
    statHelperUsed: document.getElementById("statHelperUsed"),
    statErrCarry: document.getElementById("statErrCarry"),
    statErrOnes: document.getElementById("statErrOnes"),
    statErrTens: document.getElementById("statErrTens"),
    resetStatsBtn: document.getElementById("resetStatsBtn"),
    resetPetBtn: document.getElementById("resetPetBtn"),
  };

  /* =====================================================
     存檔與讀檔
     ===================================================== */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneSafe(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) },
        pet: {
          ...DEFAULT_STATE.pet,
          ...(parsed.pet || {}),
          collection: { ...(parsed.pet?.collection || {}) },
        },
        stats: { ...DEFAULT_STATE.stats, ...(parsed.stats || {}) },
      };
    } catch {
      return structuredCloneSafe(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // 忽略無痕模式或受限環境存檔錯誤
    }
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /* =====================================================
     初始化與事件綁定
     ===================================================== */
  function init() {
    SoundFX.setMuted(state.settings.muted);
    updateMuteUI();
    updateModeUI();
    updateGalleryCount();
    renderPetPanel();
    bindEvents();
    startNewProblem();
  }

  function bindEvents() {
    // 螢幕大數字鍵盤
    el.numKeys.forEach((btn) => {
      btn.addEventListener("click", () => {
        const digit = Number(btn.dataset.digit);
        handleDigitInput(digit);
      });
    });

    // 電腦實體鍵盤支援
    document.addEventListener("keydown", (e) => {
      if (isAnyModalOpen()) {
        if (e.key === "Escape") {
          closeAllNonBlockingModals();
        } else if ((e.key === "Enter" || e.key === " ") && !el.evolutionModal.hidden) {
          e.preventDefault();
          el.evoContinueBtn.click();
        }
        return;
      }

      if (e.key >= "0" && e.key <= "9" && currentStep !== "feed") {
        e.preventDefault();
        handleDigitInput(Number(e.key));
      } else if ((e.key === "Enter" || e.key === " ") && currentStep === "feed" && !isFeedingLocked) {
        e.preventDefault();
        triggerClickFeedBiscuit();
      }
    });

    // 數粒幫手開關
    el.toggleBlocksBtn.addEventListener("click", () => {
      SoundFX.playTap();
      setBlocksVisible(!blocksVisible, true);
    });

    // 滿十捆成一條按鈕
    el.bundleTenBtn.addEventListener("click", () => {
      if (!isTenBundled) {
        bundleTenNow();
      }
    });

    // 靜音切換
    el.muteBtn.addEventListener("click", () => {
      state.settings.muted = !state.settings.muted;
      SoundFX.setMuted(state.settings.muted);
      updateMuteUI();
      saveState();
      if (!state.settings.muted) {
        SoundFX.playTap();
      }
    });

    // 寵物圖鑑彈窗
    el.openGalleryBtn.addEventListener("click", () => {
      SoundFX.playTap();
      renderGalleryModal();
      el.galleryModal.hidden = false;
    });

    el.closeGalleryBtn.addEventListener("click", () => {
      SoundFX.playTap();
      el.galleryModal.hidden = true;
    });

    el.galleryModal.addEventListener("click", (e) => {
      if (e.target === el.galleryModal) el.galleryModal.hidden = true;
    });

    // 進化慶祝繼續按鈕
    el.evoContinueBtn.addEventListener("click", () => {
      SoundFX.playTap();
      el.evolutionModal.hidden = true;
      if (pendingNewEggAfterModal) {
        pendingNewEggAfterModal = false;
        state.pet.stage = 0;
        state.pet.petId = null;
        state.pet.biscuits = 0;
        state.pet.eggPalette = (state.pet.eggPalette + 1) % 4;
        saveState();
      }
      renderPetPanel();
      isFeedingLocked = false;
      startNewProblem();
    });

    // 老師設定：長按 1 秒防誤觸開啟
    bindTeacherLongPress();

    el.closeTeacherBtn.addEventListener("click", () => {
      SoundFX.playTap();
      el.teacherModal.hidden = true;
    });

    el.teacherModal.addEventListener("click", (e) => {
      if (e.target === el.teacherModal) el.teacherModal.hidden = true;
    });

    // 老師設定內選項
    el.difficultyBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        SoundFX.playTap();
        const mode = btn.dataset.mode;
        if (state.settings.mode !== mode) {
          state.settings.mode = mode;
          saveState();
          updateModeUI();
          updateTeacherModalUI();
          if (currentStep !== "feed") {
            startNewProblem();
          }
        }
      });
    });

    el.autoBlocksToggle.addEventListener("change", () => {
      state.settings.autoBlocks = el.autoBlocksToggle.checked;
      saveState();
      if (currentStep !== "feed") {
        setBlocksVisible(state.settings.autoBlocks, false);
      }
    });

    el.resetStatsBtn.addEventListener("click", () => {
      SoundFX.playTap();
      state.stats = structuredCloneSafe(DEFAULT_STATE.stats);
      saveState();
      updateTeacherModalUI();
    });

    el.resetPetBtn.addEventListener("click", () => {
      SoundFX.playTap();
      const confirmed = window.confirm(
        "確定要重置目前的寵物蛋、寵物圖鑑與學習統計嗎？"
      );
      if (!confirmed) return;
      state.pet = structuredCloneSafe(DEFAULT_STATE.pet);
      state.stats = structuredCloneSafe(DEFAULT_STATE.stats);
      saveState();
      updateGalleryCount();
      renderPetPanel();
      updateTeacherModalUI();
      el.teacherModal.hidden = true;
      startNewProblem();
    });

    // 獎勵餅乾：同時支援點擊餵食與手指／滑鼠拖曳餵食
    bindBiscuitInteraction();
  }

  function bindTeacherLongPress() {
    let holdTimer = null;
    let holdTriggered = false;
    let toastTimer = null;

    const showToast = () => {
      el.holdToast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        el.holdToast.classList.remove("show");
      }, 2200);
    };

    const startHold = (e) => {
      e.preventDefault();
      holdTriggered = false;
      el.teacherBtn.classList.add("holding");
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        holdTriggered = true;
        el.teacherBtn.classList.remove("holding");
        SoundFX.playTap();
        updateTeacherModalUI();
        el.teacherModal.hidden = false;
      }, 1000);
    };

    const cancelHold = (wasRelease) => {
      clearTimeout(holdTimer);
      el.teacherBtn.classList.remove("holding");
      if (wasRelease && !holdTriggered) {
        showToast();
      }
    };

    el.teacherBtn.addEventListener("pointerdown", startHold);
    el.teacherBtn.addEventListener("pointerup", () => cancelHold(true));
    el.teacherBtn.addEventListener("pointerleave", () => cancelHold(false));
    el.teacherBtn.addEventListener("pointercancel", () => cancelHold(false));
  }

  function isAnyModalOpen() {
    return (
      !el.evolutionModal.hidden ||
      !el.galleryModal.hidden ||
      !el.teacherModal.hidden
    );
  }

  function closeAllNonBlockingModals() {
    el.galleryModal.hidden = true;
    el.teacherModal.hidden = true;
  }

  /* =====================================================
     出題與直式三步引導控制
     ===================================================== */
  function startNewProblem() {
    currentProblem = MathEngine.generate(state.settings.mode);
    currentStep = "carry";
    problemHadError = false;
    stepWrongCount = 0;
    isTenBundled = false;
    helperCountedForProblem = false;
    isFeedingLocked = false;

    // 填入直式題目數字
    el.topTens.textContent = String(currentProblem.aT);
    el.topOnes.textContent = String(currentProblem.aO);
    el.bottomTens.textContent = currentProblem.bT > 0 ? String(currentProblem.bT) : "";
    el.bottomOnes.textContent = String(currentProblem.bO);

    // 清空輸入格
    resetBox(el.carryBox, el.carryVal);
    resetBox(el.ansOnesBox, el.ansOnesVal);
    resetBox(el.ansTensBox, el.ansTensVal);

    // 恢復鍵盤、隱藏餅乾台
    el.keypadWrap.hidden = false;
    el.rewardStage.hidden = true;
    el.rewardBiscuit.classList.remove("is-dragging");
    el.petDropZone.classList.remove("drop-ready", "drop-hover");

    setFeedback("", "neutral");

    // 依老師設定決定是否預設展開數粒幫手
    setBlocksVisible(state.settings.autoBlocks, false);

    applyStepVisuals();
    renderPetSpeech();
  }

  function resetBox(boxEl, valEl) {
    valEl.textContent = "";
    boxEl.classList.remove("is-active", "filled", "shake", "remind-pulse");
  }

  function applyStepVisuals() {
    el.carryBox.classList.remove("is-active");
    el.ansOnesBox.classList.remove("is-active");
    el.ansTensBox.classList.remove("is-active");
    el.tensColHighlight.classList.remove("active");
    el.onesColHighlight.classList.remove("active");

    el.stepBanner.classList.remove("step-carry", "step-ones", "step-tens", "step-feed");

    if (currentStep === "carry") {
      el.stepBanner.classList.add("step-carry");
      el.stepPill.textContent = "第 1 步";
      el.stepText.textContent = `先算個位（${currentProblem.aO} ＋ ${currentProblem.bO}），滿十先把進位 1 寫在十位進位格！`;
      el.onesColHighlight.classList.add("active");
      el.carryBox.classList.add("is-active");
    } else if (currentStep === "ones") {
      el.stepBanner.classList.add("step-ones");
      el.stepPill.textContent = "第 2 步";
      el.stepText.textContent = `很好！${currentProblem.aO} ＋ ${currentProblem.bO} 滿十進 1，現在寫下個位剩下的數字！`;
      el.onesColHighlight.classList.add("active");
      el.ansOnesBox.classList.add("is-active");
    } else if (currentStep === "tens") {
      el.stepBanner.classList.add("step-tens");
      el.stepPill.textContent = "第 3 步";
      const tensHint =
        currentProblem.bT > 0
          ? `${currentProblem.aT} ＋ ${currentProblem.bT} ＋ 1`
          : `${currentProblem.aT} ＋ 1`;
      el.stepText.textContent = `最後算十位（${tensHint}），記得加上旁邊的進位 1 喔！`;
      el.tensColHighlight.classList.add("active");
      el.ansTensBox.classList.add("is-active");
    } else if (currentStep === "feed") {
      el.stepBanner.classList.add("step-feed");
      el.stepPill.textContent = "答對了！";
      el.stepText.textContent = `${currentProblem.a} ＋ ${currentProblem.b} ＝ ${currentProblem.sum}！快把香脆餅乾餵給寵物吃吧！`;
    }

    if (blocksVisible) {
      renderBlocksHelper();
    }
  }

  function handleDigitInput(digit) {
    if (!currentProblem || currentStep === "feed") return;

    const result = MathEngine.checkStep(currentProblem, currentStep, digit);
    const activeBox = getActiveBox();

    if (result.ok) {
      stepWrongCount = 0;
      if (currentStep === "carry") {
        el.carryVal.textContent = String(digit);
        el.carryBox.classList.add("filled");
        SoundFX.playStepOk();
        setFeedback(result.hint, "success");
        currentStep = "ones";
        applyStepVisuals();
      } else if (currentStep === "ones") {
        el.ansOnesVal.textContent = String(digit);
        el.ansOnesBox.classList.add("filled");
        SoundFX.playStepOk();
        setFeedback(result.hint, "success");
        currentStep = "tens";
        applyStepVisuals();
      } else if (currentStep === "tens") {
        el.ansTensVal.textContent = String(digit);
        el.ansTensBox.classList.add("filled");
        onProblemSolved();
      }
      return;
    }

    // 答錯：溫和回饋，不扣分
    problemHadError = true;
    stepWrongCount += 1;
    SoundFX.playGentleOops();

    // 記錄學習統計供老師查閱
    if (result.errorType === "carry") state.stats.errCarry += 1;
    else if (result.errorType === "ones") state.stats.errOnes += 1;
    else if (result.errorType === "forgotCarry") {
      state.stats.errTens += 1;
      // 特別亮閃進位格「1」提醒學生
      el.carryBox.classList.remove("remind-pulse");
      void el.carryBox.offsetWidth;
      el.carryBox.classList.add("remind-pulse");
    } else if (result.errorType === "tens") {
      state.stats.errTens += 1;
    }
    saveState();

    // 溫和晃動動畫
    if (activeBox) {
      activeBox.classList.remove("shake");
      void activeBox.offsetWidth;
      activeBox.classList.add("shake");
    }

    setFeedback(result.hint, "hint");

    // 連續答錯 2 次自動開啟數粒幫手並引導捆成十條
    if (stepWrongCount >= 2) {
      if (!blocksVisible) {
        setBlocksVisible(true, true);
      }
      if ((currentStep === "carry" || currentStep === "ones") && !isTenBundled) {
        setTimeout(() => {
          if (currentStep === "carry" || currentStep === "ones") {
            bundleTenNow();
          }
        }, 320);
      }
    }
  }

  function getActiveBox() {
    if (currentStep === "carry") return el.carryBox;
    if (currentStep === "ones") return el.ansOnesBox;
    if (currentStep === "tens") return el.ansTensBox;
    return null;
  }

  function setFeedback(text, type) {
    el.feedbackMsg.textContent = text;
    el.feedbackMsg.classList.remove("has-hint", "is-success");
    if (type === "hint" && text) el.feedbackMsg.classList.add("has-hint");
    if (type === "success" && text) el.feedbackMsg.classList.add("is-success");
  }

  function onProblemSolved() {
    currentStep = "feed";
    state.stats.solved += 1;
    if (!problemHadError) {
      state.stats.firstTrySolved += 1;
    }
    saveState();

    SoundFX.playProblemSolved();
    setFeedback(`🎉 算對啦！${currentProblem.a} ＋ ${currentProblem.b} ＝ ${currentProblem.sum}`, "success");

    // 收起數粒幫手，展示香脆餅乾獎勵台
    el.blocksDrawer.hidden = true;
    el.toggleBlocksBtn.setAttribute("aria-expanded", "false");
    el.keypadWrap.hidden = true;
    el.rewardStage.hidden = false;
    el.petDropZone.classList.add("drop-ready");

    applyStepVisuals();
    renderPetSpeech();
  }

  /* =====================================================
     數粒幫手（十格陣滿十捆成一條十條）
     ===================================================== */
  function setBlocksVisible(visible, countUsage) {
    blocksVisible = visible;
    el.blocksDrawer.hidden = !visible;
    el.toggleBlocksBtn.setAttribute("aria-expanded", String(visible));
    el.toggleBlocksText.textContent = visible ? "收起數粒" : "數粒幫手";

    if (visible) {
      if (countUsage && !helperCountedForProblem) {
        helperCountedForProblem = true;
        state.stats.helperUsed += 1;
        saveState();
      }
      renderBlocksHelper();
    }
  }

  function bundleTenNow() {
    isTenBundled = true;
    SoundFX.playBundleTen();
    renderBlocksHelper();
  }

  function renderBlocksHelper() {
    if (!currentProblem) return;

    // 步驟 1 或 2：顯示個位數粒與滿十打包成十條
    if (currentStep === "carry" || currentStep === "ones") {
      el.blocksTitle.textContent = `個位數粒：${currentProblem.aO} 粒 ＋ ${currentProblem.bO} 粒`;
      el.bundleTenBtn.hidden = false;
      el.bundleTenBtn.textContent = isTenBundled ? "✓ 已捆成 1 條十條！" : "✨ 滿十捆成一條";
      el.bundleTenBtn.classList.toggle("is-done", isTenBundled);

      const totalOnes = currentProblem.onesSum; // 10..18
      const firstFrameA = currentProblem.aO;
      const firstFrameB = 10 - firstFrameA;
      const remainB = totalOnes - 10; // 0..8

      let leftSectionHtml = "";
      if (!isTenBundled) {
        let tenCells = "";
        for (let i = 0; i < firstFrameA; i++) {
          tenCells += `<div class="unit-cube group-a"></div>`;
        }
        for (let i = 0; i < firstFrameB; i++) {
          tenCells += `<div class="unit-cube group-b"></div>`;
        }
        leftSectionHtml = `
          <div class="ten-frame-box">
            <div class="ten-frame-grid">${tenCells}</div>
            <div class="helper-caption tens-caption">這裡剛好滿 10 粒！</div>
          </div>
        `;
      } else {
        let segs = "";
        for (let i = 0; i < 10; i++) segs += `<div class="ten-rod-seg"></div>`;
        leftSectionHtml = `
          <div class="bundled-ten-rod">
            <div class="ten-rod-bar">${segs}</div>
            <div class="helper-caption tens-caption">1 條十條 → 十位進位格寫「1」</div>
          </div>
        `;
      }

      let remainCells = "";
      for (let i = 0; i < 10; i++) {
        if (i < remainB) {
          remainCells += `<div class="unit-cube group-b"></div>`;
        } else {
          remainCells += `<div class="unit-cube empty-slot"></div>`;
        }
      }

      const remainLabel =
        remainB === 0
          ? "個位剩下 0 粒 → 個位寫「0」"
          : `個位剩下 ${remainB} 粒 → 個位寫「${remainB}」`;

      el.blocksContent.innerHTML = `
        <div class="ones-helper-layout">
          ${leftSectionHtml}
          <div class="ten-frame-box">
            <div class="ten-frame-grid">${remainCells}</div>
            <div class="helper-caption ones-caption">${remainLabel}</div>
          </div>
        </div>
      `;
      return;
    }

    // 步驟 3：顯示十位的十條（進位 1 條 + 原有十條）
    if (currentStep === "tens") {
      el.blocksTitle.textContent = "十位十條幫手：數一數一共有幾多條「十條」？";
      el.bundleTenBtn.hidden = true;

      const makeRods = (count) =>
        Array.from({ length: count }, () => `<div class="vertical-rod"></div>`).join("");

      const bGroupHtml =
        currentProblem.bT > 0
          ? `
            <div class="rod-group">
              <div class="rod-sticks">${makeRods(currentProblem.bT)}</div>
              <div class="helper-caption">下方 ${currentProblem.bT} 條</div>
            </div>
          `
          : "";

      el.blocksContent.innerHTML = `
        <div class="tens-helper-layout">
          <div class="tens-rods-row">
            <div class="rod-group">
              <div class="rod-sticks">${makeRods(currentProblem.aT)}</div>
              <div class="helper-caption">上方 ${currentProblem.aT} 條</div>
            </div>
            ${bGroupHtml}
            <div class="rod-group is-carry">
              <div class="rod-sticks">${makeRods(1)}</div>
              <div class="helper-caption tens-caption">進位 1 條</div>
            </div>
          </div>
        </div>
      `;
    }
  }

  /* =====================================================
     點擊或拖曳餅乾餵食寵物互動
     ===================================================== */
  function bindBiscuitInteraction() {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let ghostEl = null;

    const isOverPetZone = (clientX, clientY) => {
      const rect = el.petDropZone.getBoundingClientRect();
      const pad = 28; // 寬容邊距方便觸控
      return (
        clientX >= rect.left - pad &&
        clientX <= rect.right + pad &&
        clientY >= rect.top - pad &&
        clientY <= rect.bottom + pad
      );
    };

    const createGhost = (x, y) => {
      const node = document.createElement("div");
      node.className = "flying-biscuit";
      node.innerHTML = el.rewardBiscuit.querySelector("svg").outerHTML;
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      el.dragLayer.appendChild(node);
      return node;
    };

    const cleanupDrag = () => {
      dragging = false;
      el.rewardBiscuit.classList.remove("is-dragging");
      el.petDropZone.classList.remove("drop-hover");
      if (ghostEl) {
        ghostEl.remove();
        ghostEl = null;
      }
    };

    el.rewardBiscuit.addEventListener("pointerdown", (e) => {
      if (currentStep !== "feed" || isFeedingLocked) return;
      e.preventDefault();
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      el.rewardBiscuit.setPointerCapture(e.pointerId);
    });

    el.rewardBiscuit.addEventListener("pointermove", (e) => {
      if (!dragging || isFeedingLocked) return;
      const dist = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (!moved && dist > 12) {
        moved = true;
        el.rewardBiscuit.classList.add("is-dragging");
        ghostEl = createGhost(e.clientX, e.clientY);
      }
      if (moved && ghostEl) {
        ghostEl.style.left = `${e.clientX}px`;
        ghostEl.style.top = `${e.clientY}px`;
        el.petDropZone.classList.toggle("drop-hover", isOverPetZone(e.clientX, e.clientY));
      }
    });

    const onEnd = (e) => {
      if (!dragging) return;
      const wasMoved = moved;
      const droppedOnPet = wasMoved && isOverPetZone(e.clientX, e.clientY);
      cleanupDrag();

      if (isFeedingLocked || currentStep !== "feed") return;

      if (!wasMoved) {
        // 點擊餅乾：自動飛向寵物餵食
        triggerClickFeedBiscuit();
      } else if (droppedOnPet) {
        // 拖曳成功放入寵物區
        completeFeeding();
      }
    };

    el.rewardBiscuit.addEventListener("pointerup", onEnd);
    el.rewardBiscuit.addEventListener("pointercancel", cleanupDrag);
  }

  function triggerClickFeedBiscuit() {
    if (isFeedingLocked || currentStep !== "feed") return;
    isFeedingLocked = true;

    const fromRect = el.rewardBiscuit.getBoundingClientRect();
    const toRect = el.petAvatarWrap.getBoundingClientRect();

    const startX = fromRect.left + fromRect.width / 2;
    const startY = fromRect.top + fromRect.height / 2;
    const endX = toRect.left + toRect.width / 2;
    const endY = toRect.top + toRect.height / 2;

    el.rewardBiscuit.classList.add("is-dragging");

    const flyer = document.createElement("div");
    flyer.className = "flying-biscuit";
    flyer.innerHTML = el.rewardBiscuit.querySelector("svg").outerHTML;
    flyer.style.left = `${startX}px`;
    flyer.style.top = `${startY}px`;
    el.dragLayer.appendChild(flyer);

    if (typeof flyer.animate === "function") {
      const anim = flyer.animate(
        [
          { left: `${startX}px`, top: `${startY}px`, transform: "translate(-50%, -50%) scale(1)" },
          {
            left: `${(startX + endX) / 2}px`,
            top: `${Math.min(startY, endY) - 65}px`,
            transform: "translate(-50%, -50%) scale(1.18) rotate(16deg)",
          },
          { left: `${endX}px`, top: `${endY}px`, transform: "translate(-50%, -50%) scale(0.45) rotate(32deg)" },
        ],
        { duration: 480, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
      );
      anim.onfinish = () => {
        flyer.remove();
        completeFeeding(true);
      };
    } else {
      flyer.remove();
      completeFeeding(true);
    }
  }

  function completeFeeding(alreadyLocked = false) {
    if (!alreadyLocked && isFeedingLocked) return;
    isFeedingLocked = true;

    el.rewardStage.hidden = true;
    el.petDropZone.classList.remove("drop-ready", "drop-hover");

    // 寵物吃餅乾動畫與音效
    state.pet.biscuits = Math.min(PetCatalog.BISCUITS_PER_STAGE, state.pet.biscuits + 1);
    saveState();

    SoundFX.playBiscuitCrunch();
    el.petAvatarWrap.classList.remove("is-eating");
    void el.petAvatarWrap.offsetWidth;
    el.petAvatarWrap.classList.add("is-eating");
    spawnHearts();

    // 立即更新蛋裂紋與進度格
    renderPetPanel();

    if (state.pet.stage === 0 && state.pet.biscuits >= 3 && state.pet.biscuits < 5) {
      setTimeout(() => SoundFX.playEggWiggle(), 420);
    }

    if (state.pet.biscuits >= PetCatalog.BISCUITS_PER_STAGE) {
      // 吃滿 5 塊餅乾！觸發孵化或成長進化！
      setTimeout(() => {
        triggerEvolution();
      }, 680);
    } else {
      // 尚未滿 5 塊：開心慶祝後自動進入下一題
      setTimeout(() => {
        isFeedingLocked = false;
        startNewProblem();
      }, 950);
    }
  }

  function spawnHearts() {
    const icons = ["💖", "✨", "🍪", "⭐"];
    for (let i = 0; i < 6; i++) {
      const span = document.createElement("span");
      span.className = "floating-heart";
      span.textContent = icons[i % icons.length];
      span.style.left = `${22 + Math.random() * 56}%`;
      span.style.top = `${35 + Math.random() * 25}%`;
      span.style.animationDelay = `${i * 0.08}s`;
      el.petHearts.appendChild(span);
      setTimeout(() => span.remove(), 1200);
    }
  }

  /* =====================================================
     孵化與四階段成長系統
     ===================================================== */
  function triggerEvolution() {
    SoundFX.playEvolution();

    if (state.pet.stage === 0) {
      // 盲盒破殼孵化揭曉！
      const chosenId = PetCatalog.pickBlindBoxPetId(state.pet.collection);
      state.pet.petId = chosenId;
      state.pet.stage = 1;
      state.pet.biscuits = 0;
      saveState();

      const pet = PetCatalog.getById(chosenId);
      showEvolutionModal({
        badge: "🥚 驚喜破殼孵化 ✨",
        title: `孵出了「${pet.name}」！`,
        desc: pet.hatchText,
        svg: pet.render(1),
        buttonText: "太開心啦！繼續餵餅乾！",
      });
    } else if (state.pet.stage === 1) {
      // 寶寶期 → 成長期
      state.pet.stage = 2;
      state.pet.biscuits = 0;
      saveState();

      const pet = PetCatalog.getById(state.pet.petId);
      showEvolutionModal({
        badge: "🌟 快樂成長升級 🌟",
        title: `「${pet.name}」長大了！`,
        desc: pet.growText,
        svg: pet.render(2),
        buttonText: "繼續收集餅乾！",
      });
    } else if (state.pet.stage === 2) {
      // 成長期 → 閃亮成熟期（滿級並收錄進圖鑑！）
      state.pet.stage = 3;
      state.pet.biscuits = 5;
      const petId = state.pet.petId;
      state.pet.collection[petId] = (state.pet.collection[petId] || 0) + 1;
      saveState();
      updateGalleryCount();

      const pet = PetCatalog.getById(petId);
      pendingNewEggAfterModal = true;

      showEvolutionModal({
        badge: "👑 閃亮成熟期達成 👑",
        title: `「${pet.name}」閃亮進化！`,
        desc: `${pet.matureText}（已永久收錄在你的「寵物圖鑑」裡！）`,
        svg: pet.render(3),
        buttonText: "收入圖鑑，領取下一顆神秘蛋 🥚",
      });
    }

    renderPetPanel();
  }

  function showEvolutionModal({ badge, title, desc, svg, buttonText }) {
    el.evoBadge.textContent = badge;
    el.evoTitle.textContent = title;
    el.evoDesc.textContent = desc;
    el.evoPetShowcase.innerHTML = svg;
    el.evoContinueBtn.textContent = buttonText;
    spawnConfetti();
    el.evolutionModal.hidden = false;
  }

  function spawnConfetti() {
    el.confettiBurst.innerHTML = "";
    const colors = ["#F59E0B", "#38BDF8", "#34D399", "#F472B6", "#A78BFA", "#FBBF24"];
    for (let i = 0; i < 28; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.top = `${-10 - Math.random() * 30}px`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      el.confettiBurst.appendChild(piece);
    }
  }

  /* =====================================================
     寵物面板、圖鑑與老師介面渲染
     ===================================================== */
  function renderPetPanel() {
    const { stage, petId, biscuits, eggPalette } = state.pet;
    const stageNum = Math.min(stage + 1, 4);
    el.petStageChip.textContent = `階段 ${stageNum}／4・${PetCatalog.STAGE_NAMES[stage]}`;

    if (stage === 0) {
      el.petNameLabel.textContent = "神秘盲盒蛋";
    } else {
      el.petNameLabel.textContent = PetCatalog.getById(petId).name;
    }

    el.petAvatarWrap.innerHTML = PetCatalog.renderCurrentPet(stage, petId, biscuits, eggPalette);
    el.petAvatarWrap.classList.toggle("is-wiggling", stage === 0 && biscuits >= 3);

    renderPetSpeech();

    // 5 格餅乾進度槽
    const remaining = Math.max(0, PetCatalog.BISCUITS_PER_STAGE - biscuits);
    if (stage === 0) {
      el.progressTitle.textContent =
        remaining === 0 ? "準備破殼孵化啦！" : `還差 ${remaining} 塊餅乾就會孵化！`;
    } else if (stage === 1) {
      el.progressTitle.textContent =
        remaining === 0 ? "準備長大變身啦！" : `還差 ${remaining} 塊餅乾就會長大！`;
    } else if (stage === 2) {
      el.progressTitle.textContent =
        remaining === 0 ? "準備閃亮進化啦！" : `還差 ${remaining} 塊餅乾達成熟期！`;
    } else {
      el.progressTitle.textContent = "已達閃亮成熟期！👑";
    }

    el.progressFraction.textContent = `${biscuits} / 5`;

    el.biscuitSlots.forEach((slot, idx) => {
      slot.classList.toggle("filled", idx < biscuits);
    });

    el.journeySteps.forEach((stepEl) => {
      const s = Number(stepEl.dataset.stage);
      stepEl.classList.toggle("is-current", s === stage);
      stepEl.classList.toggle("is-done", s < stage);
    });
  }

  function renderPetSpeech() {
    el.petSpeech.textContent = PetCatalog.getSpeech(
      state.pet.stage,
      state.pet.biscuits,
      currentStep === "feed"
    );
  }

  function updateGalleryCount() {
    const unlocked = PetCatalog.PET_LIST.filter((p) => state.pet.collection[p.id] > 0).length;
    el.galleryCountBadge.textContent = `${unlocked}/${PetCatalog.PET_LIST.length}`;
  }

  function renderGalleryModal() {
    el.galleryGrid.innerHTML = PetCatalog.PET_LIST.map((pet) => {
      const count = state.pet.collection[pet.id] || 0;
      const unlocked = count > 0;
      return `
        <div class="gallery-item ${unlocked ? "" : "is-locked"}">
          <div class="gallery-thumb">${pet.render(3)}</div>
          <div class="gallery-pet-name">${unlocked ? pet.name : "神秘未解鎖寵物"}</div>
          <div class="gallery-pet-meta">${unlocked ? `已養成 ${count} 次 👑` : "繼續孵蛋解鎖"}</div>
        </div>
      `;
    }).join("");
  }

  function updateMuteUI() {
    el.muteIcon.textContent = state.settings.muted ? "🔇" : "🔊";
    el.muteBtn.classList.toggle("is-muted", state.settings.muted);
    el.muteBtn.setAttribute("aria-label", state.settings.muted ? "目前靜音，點擊開啟音效" : "音效開啟中，點擊靜音");
  }

  function updateModeUI() {
    el.modeBadge.textContent = MathEngine.MODE_LABELS[state.settings.mode] || MathEngine.MODE_LABELS.mixed;
  }

  function updateTeacherModalUI() {
    el.difficultyBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.mode === state.settings.mode);
    });
    el.autoBlocksToggle.checked = Boolean(state.settings.autoBlocks);

    const { solved, firstTrySolved, helperUsed, errCarry, errOnes, errTens } = state.stats;
    el.statSolved.textContent = String(solved);
    el.statAccuracy.textContent = solved > 0 ? `${Math.round((firstTrySolved / solved) * 100)}%` : "--";
    el.statHelperUsed.textContent = String(helperUsed);
    el.statErrCarry.textContent = String(errCarry);
    el.statErrOnes.textContent = String(errOnes);
    el.statErrTens.textContent = String(errTens);
  }

  init();
})();
