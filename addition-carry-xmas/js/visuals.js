/* =====================================================
   js/visuals.js — 原創 SVG 視覺模組
   1. 聖誕樹與 5／10 款聖誕掛飾
   2. 「畫圈圈」五格編排互動區（個位黃／十位綠／進位紅）
   3. 「數手指」原創清晰卡通雙手（10 指獨立豎起與順數標號）
   4. 溫和雪花慶祝動畫
   ===================================================== */

(function (global) {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  // 完整 10 款掛飾定義（5 題模式取指定 5 款，最後一款固定為金色樹頂星）
  const ALL_ORNAMENTS = [
    { id: "bauble", name: "聖誕紅波波", emoji: "🔴", x: 112, y: 205 },
    { id: "snowflake", name: "閃亮雪花", emoji: "❄️", x: 170, y: 196 },
    { id: "gingerbread", name: "薑餅人", emoji: "🍪", x: 96, y: 162 },
    { id: "bell", name: "聖誕鈴鐺", emoji: "🔔", x: 164, y: 152 },
    { id: "candycane", name: "糖果枴杖", emoji: "🍬", x: 122, y: 126 },
    { id: "stocking", name: "聖誕紅襪仔", emoji: "🧦", x: 74, y: 214 },
    { id: "reindeer", name: "可愛馴鹿", emoji: "🦌", x: 198, y: 215 },
    { id: "snowman", name: "小雪人", emoji: "⛄", x: 148, y: 106 },
    { id: "gift", name: "小禮物", emoji: "🎁", x: 138, y: 178 },
    { id: "star", name: "金色樹頂星", emoji: "⭐", x: 135, y: 36, isTopStar: true },
  ];

  // 5 題模式的精選 5 款掛飾位置（分布更均衡）
  const FIVE_ORNAMENTS = [
    { id: "gingerbread", name: "薑餅人", emoji: "🍪", x: 94, y: 198 },
    { id: "bell", name: "聖誕鈴鐺", emoji: "🔔", x: 174, y: 192 },
    { id: "candycane", name: "糖果枴杖", emoji: "🍬", x: 112, y: 138 },
    { id: "gift", name: "小禮物", emoji: "🎁", x: 162, y: 142 },
    { id: "star", name: "金色樹頂星", emoji: "⭐", x: 135, y: 36, isTopStar: true },
  ];

  function getOrnamentsList(totalQuestions) {
    return totalQuestions === 10 ? ALL_ORNAMENTS : FIVE_ORNAMENTS;
  }

  function svgEl(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        node.setAttribute(k, String(attrs[k]));
      });
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function drawOrnamentIcon(parent, ornamentId, sizeScale) {
    const g = svgEl("g", { transform: `scale(${sizeScale || 1})` }, parent);

    switch (ornamentId) {
      case "star": {
        svgEl("path", {
          d: "M0 -22 L6 -7 L22 -6 L10 4 L14 20 L0 11 L-14 20 L-10 4 L-22 -6 L-6 -7 Z",
          fill: "#fde047",
          stroke: "#b45309",
          "stroke-width": 2.4,
          "stroke-linejoin": "round",
        }, g);
        svgEl("circle", { cx: -4, cy: -1, r: 1.8, fill: "#78350f" }, g);
        svgEl("circle", { cx: 4, cy: -1, r: 1.8, fill: "#78350f" }, g);
        svgEl("path", {
          d: "M-3.5 4 Q0 7 3.5 4",
          fill: "none",
          stroke: "#78350f",
          "stroke-width": 1.8,
          "stroke-linecap": "round",
        }, g);
        break;
      }
      case "gingerbread": {
        svgEl("circle", { cx: 0, cy: -8, r: 7.5, fill: "#c67d3b", stroke: "#7c3f12", "stroke-width": 2 }, g);
        svgEl("rect", { x: -7, y: -1, width: 14, height: 14, rx: 5, fill: "#c67d3b", stroke: "#7c3f12", "stroke-width": 2 }, g);
        svgEl("rect", { x: -13, y: 1, width: 26, height: 5.5, rx: 3, fill: "#c67d3b", stroke: "#7c3f12", "stroke-width": 1.8 }, g);
        svgEl("circle", { cx: -2.6, cy: -9, r: 1.2, fill: "#ffffff" }, g);
        svgEl("circle", { cx: 2.6, cy: -9, r: 1.2, fill: "#ffffff" }, g);
        svgEl("circle", { cx: 0, cy: 4, r: 1.6, fill: "#ef4444" }, g);
        svgEl("circle", { cx: 0, cy: 9, r: 1.6, fill: "#22c55e" }, g);
        break;
      }
      case "bell": {
        svgEl("path", {
          d: "M0 -13 C-8 -13 -11 -5 -12 5 L-14 9 L14 9 L12 5 C11 -5 8 -13 0 -13 Z",
          fill: "#fbbf24",
          stroke: "#92400e",
          "stroke-width": 2.2,
          "stroke-linejoin": "round",
        }, g);
        svgEl("circle", { cx: 0, cy: 11, r: 3.5, fill: "#d97706", stroke: "#92400e", "stroke-width": 1.8 }, g);
        svgEl("path", { d: "M-6 -12 L0 -15 L6 -12 L0 -9 Z", fill: "#ef4444" }, g);
        break;
      }
      case "candycane": {
        svgEl("path", {
          d: "M5 12 L5 -5 C5 -12 -6 -12 -6 -5",
          fill: "none",
          stroke: "#ffffff",
          "stroke-width": 7,
          "stroke-linecap": "round",
        }, g);
        svgEl("path", {
          d: "M5 12 L5 -5 C5 -12 -6 -12 -6 -5",
          fill: "none",
          stroke: "#dc2626",
          "stroke-width": 4.5,
          "stroke-dasharray": "4 4",
          "stroke-linecap": "round",
        }, g);
        break;
      }
      case "gift": {
        svgEl("rect", { x: -12, y: -9, width: 24, height: 21, rx: 4, fill: "#ef4444", stroke: "#7f1d1d", "stroke-width": 2 }, g);
        svgEl("rect", { x: -2.5, y: -9, width: 5, height: 21, fill: "#fde047" }, g);
        svgEl("rect", { x: -12, y: -1, width: 24, height: 4.5, fill: "#fde047" }, g);
        svgEl("circle", { cx: -4, cy: -11, r: 3.2, fill: "#fde047", stroke: "#b45309", "stroke-width": 1.4 }, g);
        svgEl("circle", { cx: 4, cy: -11, r: 3.2, fill: "#fde047", stroke: "#b45309", "stroke-width": 1.4 }, g);
        break;
      }
      case "bauble": {
        svgEl("rect", { x: -3.5, y: -15, width: 7, height: 4, rx: 1, fill: "#fbbf24" }, g);
        svgEl("circle", { cx: 0, cy: 0, r: 12, fill: "#ef4444", stroke: "#991b1b", "stroke-width": 2 }, g);
        svgEl("path", { d: "M-11 0 Q0 5 11 0", fill: "none", stroke: "#fde047", "stroke-width": 2.4 }, g);
        svgEl("circle", { cx: -4, cy: -4, r: 2.5, fill: "#fecaca", opacity: 0.75 }, g);
        break;
      }
      case "snowflake": {
        svgEl("circle", { cx: 0, cy: 0, r: 13, fill: "#e0f2fe", stroke: "#0284c7", "stroke-width": 1.8 }, g);
        const lines = [
          [-9, 0, 9, 0],
          [0, -9, 0, 9],
          [-6.5, -6.5, 6.5, 6.5],
          [-6.5, 6.5, 6.5, -6.5],
        ];
        lines.forEach(([x1, y1, x2, y2]) => {
          svgEl("line", { x1, y1, x2, y2, stroke: "#0369a1", "stroke-width": 2.4, "stroke-linecap": "round" }, g);
        });
        break;
      }
      case "stocking": {
        svgEl("path", {
          d: "M-4 -12 H7 V4 C7 10 2 13 -5 13 C-10 13 -12 9 -9 5 L-4 2 Z",
          fill: "#ef4444",
          stroke: "#7f1d1d",
          "stroke-width": 2,
          "stroke-linejoin": "round",
        }, g);
        svgEl("rect", { x: -6, y: -14, width: 15, height: 5.5, rx: 2.5, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 1.4 }, g);
        break;
      }
      case "reindeer": {
        svgEl("path", { d: "M-6 -9 L-10 -16 M-8 -13 L-4 -14 M6 -9 L10 -16 M8 -13 L4 -14", stroke: "#78350f", "stroke-width": 2.2, "stroke-linecap": "round" }, g);
        svgEl("circle", { cx: 0, cy: 0, r: 11, fill: "#b45309", stroke: "#78350f", "stroke-width": 2 }, g);
        svgEl("circle", { cx: -3.5, cy: -2, r: 1.6, fill: "#1e293b" }, g);
        svgEl("circle", { cx: 3.5, cy: -2, r: 1.6, fill: "#1e293b" }, g);
        svgEl("circle", { cx: 0, cy: 3, r: 3.2, fill: "#ef4444" }, g);
        break;
      }
      case "snowman":
      default: {
        svgEl("circle", { cx: 0, cy: 5, r: 9, fill: "#ffffff", stroke: "#64748b", "stroke-width": 1.8 }, g);
        svgEl("circle", { cx: 0, cy: -6, r: 6.5, fill: "#ffffff", stroke: "#64748b", "stroke-width": 1.8 }, g);
        svgEl("rect", { x: -6, y: -15, width: 12, height: 4.5, rx: 1.5, fill: "#1e293b" }, g);
        svgEl("polygon", { points: "0,-6 6,-4.5 0,-3", fill: "#f97316" }, g);
        svgEl("rect", { x: -6.5, y: -1, width: 13, height: 3, rx: 1.5, fill: "#ef4444" }, g);
        break;
      }
    }

    return g;
  }

  /* ==================== 1. 聖誕樹渲染 ==================== */
  function renderChristmasTree(container, unlockedCount, totalQuestions, newlyAddedIndex, isAllLit) {
    if (!container) return;
    container.innerHTML = "";

    const ornaments = getOrnamentsList(totalQuestions);
    const svg = svgEl("svg", {
      viewBox: "0 0 270 295",
      class: `xmas-tree-svg ${isAllLit ? "is-all-lit" : ""}`,
      role: "img",
      "aria-label": `聖誕樹佈置進度：已掛上 ${unlockedCount} 個，共 ${totalQuestions} 個掛飾`,
    });

    // 溫暖光暈背景（全亮時閃耀）
    svgEl("circle", {
      cx: 135,
      cy: 145,
      r: 112,
      fill: isAllLit ? "#fef08a" : "#e0f2fe",
      opacity: isAllLit ? "0.42" : "0.35",
      class: "tree-aura",
    }, svg);

    // 地面雪丘
    svgEl("ellipse", { cx: 135, cy: 274, rx: 112, ry: 18, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 2 }, svg);

    // 樹幹
    svgEl("rect", { x: 116, y: 234, width: 38, height: 38, rx: 7, fill: "#92400e", stroke: "#5c2707", "stroke-width": 3 }, svg);

    // 聖誕樹三層樹冠
    const layers = [
      { d: "M135 128 L42 242 Q135 256 228 242 Z", fill: "#15803d", stroke: "#14532d" },
      { d: "M135 84 L58 186 Q135 198 212 186 Z", fill: "#16a34a", stroke: "#14532d" },
      { d: "M135 44 L76 130 Q135 140 194 130 Z", fill: "#22c55e", stroke: "#14532d" },
    ];
    layers.forEach((l) => {
      svgEl("path", {
        d: l.d,
        fill: l.fill,
        stroke: l.stroke,
        "stroke-width": 3,
        "stroke-linejoin": "round",
      }, svg);
    });

    // 裝飾彩帶弧線
    const garlands = [
      "M88 112 Q135 130 182 112",
      "M70 166 Q135 186 200 166",
      "M56 220 Q135 242 214 220",
    ];
    garlands.forEach((d) => {
      svgEl("path", {
        d,
        fill: "none",
        stroke: isAllLit ? "#fde047" : "#fef08a",
        "stroke-width": 3.5,
        "stroke-dasharray": "6 6",
        "stroke-linecap": "round",
        opacity: isAllLit ? "1" : "0.75",
      }, svg);
    });

    // 小燈泡（隨進度漸漸點亮）
    const bulbs = [
      [104, 118], [135, 124], [166, 118],
      [84, 174], [135, 180], [186, 174],
      [74, 228], [116, 234], [154, 234], [196, 228],
    ];
    const litBulbs = isAllLit
      ? bulbs.length
      : Math.round((unlockedCount / totalQuestions) * bulbs.length);
    const bulbColors = ["#fde047", "#f87171", "#60a5fa", "#fbbf24"];
    bulbs.forEach(([bx, by], i) => {
      const lit = i < litBulbs;
      svgEl("circle", {
        cx: bx,
        cy: by,
        r: lit ? 5.2 : 3.8,
        fill: lit ? bulbColors[i % bulbColors.length] : "#bbf7d0",
        stroke: lit ? "#ffffff" : "#15803d",
        "stroke-width": lit ? 1.8 : 1.2,
        class: lit ? "tree-bulb is-lit" : "tree-bulb",
      }, svg);
    });

    // 樹頂星與所有掛飾位置
    ornaments.forEach((item, idx) => {
      const slotGroup = svgEl("g", {
        transform: `translate(${item.x}, ${item.y})`,
      }, svg);

      if (idx < unlockedCount) {
        const wrap = svgEl("g", {
          class: idx === newlyAddedIndex ? "ornament-item is-pop-in" : "ornament-item",
        }, slotGroup);
        drawOrnamentIcon(wrap, item.id, item.isTopStar ? 1.05 : 0.92);
      } else {
        // 虛線預留圓點（暗示還差幾個掛飾）
        svgEl("circle", {
          cx: 0,
          cy: 0,
          r: item.isTopStar ? 15 : 11,
          fill: "rgba(255,255,255,0.28)",
          stroke: "#fef9c3",
          "stroke-width": 2,
          "stroke-dasharray": "4 3",
        }, slotGroup);
      }
    });

    container.appendChild(svg);
  }

  /* ==================== 2. 「畫圈圈」互動區渲染 ==================== */
  function renderCirclesStage(container, config) {
    // config: { mode: 'draw'|'count', tokens: Array<{kind: 'ones'|'tens'|'carry'}>,
    //           countedIndices: Set<number>, countValues: Map<number, number>,
    //           nextCountIdx, hintNext, onCircleTap(idx) }
    if (!container) return;
    container.innerHTML = "";

    const tokens = config.tokens || [];
    if (tokens.length === 0) {
      const placeholder = document.createElement("div");
      placeholder.className = "circles-empty-hint";
      placeholder.textContent = "按下方按鈕，畫出對應數量的圈圈";
      container.appendChild(placeholder);
      return;
    }

    const grid = document.createElement("div");
    grid.className = "circles-five-grid";
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", config.mode === "draw" ? "畫圈圈區" : "點圈圈順數區");

    let normalDrawIdx = 0;
    tokens.forEach((tok, i) => {
      const isCarry = tok.kind === "carry";
      if (!isCarry) normalDrawIdx += 1;
      const isCounted = config.countedIndices.has(i);
      const countVal = config.countValues.get(i);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "circle-token is-drawn";

      if (tok.kind === "ones") btn.classList.add("is-ones");
      else if (isCarry) btn.classList.add("is-carry");
      else btn.classList.add("is-tens");

      if (config.mode === "count") {
        if (isCounted) {
          btn.classList.add("is-counted");
          btn.disabled = true;
          btn.innerHTML = `<span class="token-count-num">${countVal}</span>`;
          btn.setAttribute("aria-label", `已順數：${countVal}`);
        } else {
          btn.classList.add("is-countable");
          if (i === config.nextCountIdx) {
            btn.classList.add("is-next-target");
            if (config.hintNext) btn.classList.add("is-hint-pulse");
          }
          if (isCarry) {
            btn.innerHTML = `<span class="token-carry-tag">1</span>`;
            btn.setAttribute("aria-label", "點擊紅色 1 圈圈順數");
          } else {
            btn.innerHTML = `<span class="token-dot-inner" aria-hidden="true"></span>`;
            btn.setAttribute("aria-label", `點擊第 ${normalDrawIdx} 個圈圈順數`);
          }
          btn.addEventListener("click", () => {
            if (typeof config.onCircleTap === "function") {
              config.onCircleTap(i);
            }
          });
        }
      } else {
        // 步驟 2 畫圈階段：顯示第幾個圈圈（1, 2, 3...；紅色進位圈顯示紅色 1）
        btn.disabled = true;
        if (isCarry) {
          btn.innerHTML = `<span class="token-carry-tag">1</span>`;
        } else {
          btn.innerHTML = `<span class="token-draw-idx">${normalDrawIdx}</span>`;
        }
      }

      grid.appendChild(btn);
    });

    container.appendChild(grid);
  }

  /* ==================== 3. 「數手指」原創卡通雙手 SVG ==================== */
  // 10 隻手指幾何配置（左手：索引 0..4；右手：索引 5..9）
  // 由左至右容易點數：左手小指→拇指 或 左手拇指→小指？
  // 實務上讓學生看掌心，由左至右 1→2→3→4→5（左手）再 6→7→8→9→10（右手）最直覺！
  const LEFT_FINGERS = [
    { idx: 0, x: 24, upY: 34, h: 64, w: 22, r: 11, label: "左手第 1 指" },
    { idx: 1, x: 52, upY: 18, h: 80, w: 23, r: 11.5, label: "左手第 2 指" },
    { idx: 2, x: 81, upY: 12, h: 86, w: 23, r: 11.5, label: "左手第 3 指" },
    { idx: 3, x: 110, upY: 22, h: 76, w: 23, r: 11.5, label: "左手第 4 指" },
    { idx: 4, x: 138, upY: 46, h: 56, w: 24, r: 12, label: "左手第 5 指" },
  ];

  const RIGHT_FINGERS = [
    { idx: 5, x: 222, upY: 46, h: 56, w: 24, r: 12, label: "右手第 6 指" },
    { idx: 6, x: 251, upY: 22, h: 76, w: 23, r: 11.5, label: "右手第 7 指" },
    { idx: 7, x: 280, upY: 12, h: 86, w: 23, r: 11.5, label: "右手第 8 指" },
    { idx: 8, x: 309, upY: 18, h: 80, w: 23, r: 11.5, label: "右手第 9 指" },
    { idx: 9, x: 337, upY: 34, h: 64, w: 22, r: 11, label: "右手第 10 指" },
  ];

  function renderFingersStage(container, config) {
    // config: { mode: 'draw'|'count', tokens: Array<{kind: 'ones'|'tens'|'carry'}>,
    //           countedIndices: Set<number>, countValues: Map<number, number>,
    //           nextCountIdx, hintNext, onRaiseOne(), onFingerCountTap(idx) }
    if (!container) return;
    container.innerHTML = "";

    const tokens = config.tokens || [];
    // 始終顯示雙手共 10 隻手指，避免因只顯示單手而預先提示數量 ≤ 5
    const svg = svgEl("svg", {
      viewBox: "0 0 384 198",
      class: "hands-svg is-two-hands",
      role: "group",
      "aria-label": config.mode === "draw" ? "數手指區：點擊伸出手指" : "數手指順數區：逐隻點擊豎起的手指順數",
    });

    const handsToDraw = [
      { fingers: LEFT_FINGERS, palmX: 24, palmW: 132, cuffX: 40 },
      { fingers: RIGHT_FINGERS, palmX: 228, palmW: 132, cuffX: 244 },
    ];

    let normalFingerNum = 0;
    handsToDraw.forEach((hand) => {
      // 1. 先畫每隻手指（在手掌後方自然銜接）
      hand.fingers.forEach((f) => {
        const tok = tokens[f.idx] || null;
        const isRaised = Boolean(tok);
        const isCarryFinger = isRaised && tok.kind === "carry";
        if (isRaised && !isCarryFinger) normalFingerNum += 1;
        const fingerDisplayNum = normalFingerNum;
        const isCounted = config.countedIndices.has(f.idx);
        const countVal = config.countValues.get(f.idx);
        const isNextToCount = config.mode === "count" && isRaised && !isCounted && f.idx === config.nextCountIdx;

        const fg = svgEl("g", {
          class: [
            "finger-group",
            isRaised ? "is-raised" : "is-folded",
            isCarryFinger ? "is-carry-finger" : "",
            isCounted ? "is-counted" : "",
            isNextToCount ? "is-next-finger" : "",
            config.hintNext && isNextToCount ? "is-hint-finger" : "",
          ]
            .filter(Boolean)
            .join(" "),
          tabindex: (config.mode === "count" && isRaised && !isCounted) || (config.mode === "draw" && !isRaised) ? "0" : "-1",
          role: "button",
          "aria-label": f.label,
        }, svg);

        // 顏色：個位暖黃、十位嫩綠、紅色 1 醒目紅邊
        let fill = "#fde6c4";
        let stroke = "#9a5b25";
        if (isRaised) {
          if (isCarryFinger) {
            fill = isCounted ? "#ef4444" : "#fecaca";
            stroke = "#b91c1c";
          } else if (tok.kind === "ones") {
            fill = isCounted ? "#facc15" : "#fef08a";
            stroke = "#a16207";
          } else {
            fill = isCounted ? "#22c55e" : "#bbf7d0";
            stroke = "#15803d";
          }
        } else {
          fill = "#f3dcc0";
          stroke = "#b78b62";
        }

        const drawY = isRaised ? f.upY : 86;
        const drawH = isRaised ? f.h + 18 : 34;

        // 手指主體
        svgEl("rect", {
          x: f.x,
          y: drawY,
          width: f.w,
          height: drawH,
          rx: f.r,
          fill,
          stroke,
          "stroke-width": isRaised ? 3 : 2.2,
          class: "finger-rect",
        }, fg);

        // 指甲小高光（豎起時）
        if (isRaised && !isCounted) {
          svgEl("rect", {
            x: f.x + 5,
            y: drawY + 5,
            width: f.w - 10,
            height: 11,
            rx: 5,
            fill: "rgba(255,255,255,0.65)",
          }, fg);
        }

        // 指尖標籤：已順數顯示大數字；紅色 1 手指顯示紅色圓章「1」
        const cx = f.x + f.w / 2;
        if (isRaised) {
          if (config.mode === "count" && isCounted) {
            svgEl("circle", {
              cx,
              cy: drawY + 18,
              r: 13,
              fill: "#ffffff",
              stroke,
              "stroke-width": 2.4,
            }, fg);
            const t = svgEl("text", {
              x: cx,
              y: drawY + 23.5,
              "text-anchor": "middle",
              "font-size": countVal >= 10 ? "13.5" : "15",
              "font-weight": "900",
              fill: "#0f172a",
            }, fg);
            t.textContent = String(countVal);
          } else if (isCarryFinger) {
            svgEl("circle", {
              cx,
              cy: drawY - 2,
              r: 11,
              fill: "#dc2626",
              stroke: "#ffffff",
              "stroke-width": 2,
            }, fg);
            const t = svgEl("text", {
              x: cx,
              y: drawY + 3,
              "text-anchor": "middle",
              "font-size": "13.5",
              "font-weight": "900",
              fill: "#ffffff",
            }, fg);
            t.textContent = "1";
          } else if (config.mode === "draw") {
            const t = svgEl("text", {
              x: cx,
              y: drawY + 34,
              "text-anchor": "middle",
              "font-size": "13.5",
              "font-weight": "900",
              fill: stroke,
            }, fg);
            t.textContent = String(fingerDisplayNum);
          }
        }

        // 點擊事件：步驟 2 點捲曲手指可伸出；步驟 3 點豎起手指可順數
        const handleActivate = () => {
          if (config.mode === "draw" && !isRaised) {
            if (typeof config.onRaiseOne === "function") config.onRaiseOne();
          } else if (config.mode === "count" && isRaised && !isCounted) {
            if (typeof config.onFingerCountTap === "function") config.onFingerCountTap(f.idx);
          }
        };

        fg.addEventListener("click", handleActivate);
        fg.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            handleActivate();
          }
        });
      });

      // 2. 手掌
      svgEl("rect", {
        x: hand.palmX,
        y: 94,
        width: hand.palmW,
        height: 68,
        rx: 28,
        fill: "#fde6c4",
        stroke: "#9a5b25",
        "stroke-width": 3,
      }, svg);

      // 掌心微笑紋
      svgEl("path", {
        d: `M${hand.palmX + 36} 126 Q${hand.palmX + 66} 138 ${hand.palmX + 96} 126`,
        fill: "none",
        stroke: "#d4a373",
        "stroke-width": 2.4,
        "stroke-linecap": "round",
      }, svg);

      // 3. 聖誕紅白毛衣袖口
      svgEl("rect", {
        x: hand.cuffX,
        y: 154,
        width: 100,
        height: 14,
        rx: 7,
        fill: "#ffffff",
        stroke: "#cbd5e1",
        "stroke-width": 2,
      }, svg);
      svgEl("rect", {
        x: hand.cuffX + 6,
        y: 166,
        width: 88,
        height: 22,
        rx: 6,
        fill: "#dc2626",
        stroke: "#991b1b",
        "stroke-width": 2.4,
      }, svg);
    });

    container.appendChild(svg);
  }

  /* ==================== 4. 柔和雪花慶祝動畫 ==================== */
  let snowTimer = null;

  function triggerSnowfall(layerEl, durationMs) {
    if (!layerEl) return;
    if (snowTimer) {
      clearTimeout(snowTimer);
      snowTimer = null;
    }
    layerEl.innerHTML = "";
    layerEl.classList.add("is-active");

    const flakeCount = 26;
    const symbols = ["❄️", "✨", "❅", "⭐"];
    for (let i = 0; i < flakeCount; i++) {
      const flake = document.createElement("span");
      flake.className = "snow-flake";
      flake.textContent = symbols[i % symbols.length];
      flake.style.left = `${Math.random() * 96 + 2}%`;
      flake.style.fontSize = `${16 + Math.random() * 14}px`;
      flake.style.animationDuration = `${2.6 + Math.random() * 2.2}s`;
      flake.style.animationDelay = `${Math.random() * 1.2}s`;
      layerEl.appendChild(flake);
    }

    snowTimer = setTimeout(() => {
      layerEl.classList.remove("is-active");
      layerEl.innerHTML = "";
      snowTimer = null;
    }, durationMs || 4500);
  }

  function clearSnowfall(layerEl) {
    if (snowTimer) {
      clearTimeout(snowTimer);
      snowTimer = null;
    }
    if (layerEl) {
      layerEl.classList.remove("is-active");
      layerEl.innerHTML = "";
    }
  }

  global.XmasVisuals = {
    getOrnamentsList,
    renderChristmasTree,
    renderCirclesStage,
    renderFingersStage,
    triggerSnowfall,
    clearSnowfall,
  };
})(window);
