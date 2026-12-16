(function (globalScope) {
  "use strict";

  // 日後新增遊戲：把新遊戲資料夾放進根目錄，並在此陣列加一筆物件即可
  var GAMES = [
    {
      id: "addition-carry-100",
      title: "100以內的進位加法",
      badge: "小一至小三",
      description: "透過直式對齊計算，以數粒動畫輔助，輕鬆學會進位！",
      tag: "⭐ 星星計分",
      pinClass: "pushpin--pink",
      tilt: "-1.1deg",
      previewType: "stars",
      href: "addition-carry-100/index.html"
    },
    {
      id: "addition-carry-pet",
      title: "100以內的進位加法（神秘寵物蛋）",
      badge: "小一至小三",
      description: "透過直式分步驟計算進位加法，答對後可獲得餅乾餵養神秘寵物蛋，孵化萌寵伴你成長！",
      tag: "🥚 盲盒寵物養成",
      pinClass: "pushpin--gold",
      tilt: "1.1deg",
      previewType: "pet",
      href: "addition-carry-pet/index.html"
    },
    {
      id: "addition-carry-xmas",
      title: "100以內的加法遊戲（聖誕篇）",
      badge: "小一至小三",
      description: "跟著四步驟「寫直式 → 畫圈圈／數手指 → 順數 → 寫答案」學進位加法，每答對一題就能掛上聖誕掛飾點亮聖誕樹！",
      tag: "🎄 聖誕樹佈置",
      pinClass: "pushpin--red",
      tilt: "-0.9deg",
      previewType: "xmas",
      href: "addition-carry-xmas/index.html"
    }
  ];

  function createPreviewSvg() {
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 220 165");
    svg.setAttribute("class", "card-preview-svg");
    svg.setAttribute("aria-hidden", "true");

    // 可愛直式小卡（十位綠、個位黃、紅框進位 1）
    var card = document.createElementNS(svgNS, "rect");
    card.setAttribute("x", "18");
    card.setAttribute("y", "18");
    card.setAttribute("width", "124");
    card.setAttribute("height", "128");
    card.setAttribute("rx", "10");
    card.setAttribute("fill", "#ffffff");
    card.setAttribute("stroke", "#1e293b");
    card.setAttribute("stroke-width", "3");
    svg.appendChild(card);

    // 十位欄（綠）
    var tensCol = document.createElementNS(svgNS, "rect");
    tensCol.setAttribute("x", "54");
    tensCol.setAttribute("y", "20");
    tensCol.setAttribute("width", "43");
    tensCol.setAttribute("height", "92");
    tensCol.setAttribute("fill", "#86efac");
    svg.appendChild(tensCol);

    // 個位欄（黃）
    var onesCol = document.createElementNS(svgNS, "rect");
    onesCol.setAttribute("x", "97");
    onesCol.setAttribute("y", "20");
    onesCol.setAttribute("width", "43");
    onesCol.setAttribute("height", "92");
    onesCol.setAttribute("fill", "#fde68a");
    svg.appendChild(onesCol);

    // 格線
    var gridLines = [
      [54, 20, 54, 144],
      [97, 20, 97, 144],
      [20, 48, 140, 48],
      [20, 80, 140, 80],
      [20, 112, 140, 112]
    ];
    for (var i = 0; i < gridLines.length; i += 1) {
      var ln = document.createElementNS(svgNS, "line");
      ln.setAttribute("x1", String(gridLines[i][0]));
      ln.setAttribute("y1", String(gridLines[i][1]));
      ln.setAttribute("x2", String(gridLines[i][2]));
      ln.setAttribute("y2", String(gridLines[i][3]));
      ln.setAttribute("stroke", "#1e293b");
      ln.setAttribute("stroke-width", i === 4 ? "2.5" : "1.8");
      svg.appendChild(ln);
    }

    function addText(x, y, txt, size, color) {
      var t = document.createElementNS(svgNS, "text");
      t.setAttribute("x", String(x));
      t.setAttribute("y", String(y));
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("font-size", String(size));
      t.setAttribute("font-weight", "900");
      t.setAttribute("fill", color || "#1e293b");
      t.textContent = txt;
      svg.appendChild(t);
    }

    addText(75.5, 40, "十位", 13);
    addText(118.5, 40, "個位", 13);
    addText(75.5, 72, "2", 20);
    addText(118.5, 72, "7", 20);
    addText(37, 104, "+", 22);
    addText(71, 104, "1", 20);
    addText(118.5, 104, "6", 20);
    addText(75.5, 136, "4", 20, "#15803d");
    addText(118.5, 136, "3", 20, "#15803d");

    // 紅色進位「1」方框
    var carryBox = document.createElementNS(svgNS, "rect");
    carryBox.setAttribute("x", "82");
    carryBox.setAttribute("y", "92");
    carryBox.setAttribute("width", "12");
    carryBox.setAttribute("height", "16");
    carryBox.setAttribute("rx", "2");
    carryBox.setAttribute("fill", "#ffffff");
    carryBox.setAttribute("stroke", "#ef4444");
    carryBox.setAttribute("stroke-width", "1.8");
    svg.appendChild(carryBox);
    addText(88, 104, "1", 11, "#dc2626");

    // 右側微笑小星星
    var starGroup = document.createElementNS(svgNS, "g");
    starGroup.setAttribute("transform", "translate(152, 46)");

    var star = document.createElementNS(svgNS, "path");
    star.setAttribute(
      "d",
      "M28 4 L34.5 17.5 L49.5 19.6 L38.7 30.1 L41.2 45 L28 38 L14.8 45 L17.3 30.1 L6.5 19.6 L21.5 17.5 Z"
    );
    star.setAttribute("fill", "#fde047");
    star.setAttribute("stroke", "#ca8a04");
    star.setAttribute("stroke-width", "2.5");
    star.setAttribute("stroke-linejoin", "round");
    starGroup.appendChild(star);

    var e1 = document.createElementNS(svgNS, "circle");
    e1.setAttribute("cx", "23");
    e1.setAttribute("cy", "25");
    e1.setAttribute("r", "2");
    e1.setAttribute("fill", "#713f12");
    starGroup.appendChild(e1);

    var e2 = document.createElementNS(svgNS, "circle");
    e2.setAttribute("cx", "33");
    e2.setAttribute("cy", "25");
    e2.setAttribute("r", "2");
    e2.setAttribute("fill", "#713f12");
    starGroup.appendChild(e2);

    var sm = document.createElementNS(svgNS, "path");
    sm.setAttribute("d", "M24 30 Q28 33 32 30");
    sm.setAttribute("fill", "none");
    sm.setAttribute("stroke", "#713f12");
    sm.setAttribute("stroke-width", "2");
    sm.setAttribute("stroke-linecap", "round");
    starGroup.appendChild(sm);

    svg.appendChild(starGroup);
    return svg;
  }

  function createPetPreviewSvg() {
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 220 165");
    svg.setAttribute("class", "card-preview-svg");
    svg.setAttribute("aria-hidden", "true");

    function el(tag, attrs, parent) {
      var node = document.createElementNS(svgNS, tag);
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          node.setAttribute(k, String(attrs[k]));
        }
      }
      (parent || svg).appendChild(node);
      return node;
    }

    function addText(x, y, txt, size, color, parent) {
      var t = el("text", {
        x: x,
        y: y,
        "text-anchor": "middle",
        "font-size": size,
        "font-weight": "900",
        fill: color || "#1e293b"
      }, parent || svg);
      t.textContent = txt;
      return t;
    }

    // 左側：暖橙十位／天藍個位直式小卡
    el("rect", { x: 14, y: 18, width: 112, height: 128, rx: 12, fill: "#ffffff", stroke: "#d6c5ab", "stroke-width": 2.6 });
    el("rect", { x: 46, y: 24, width: 38, height: 18, rx: 5, fill: "#fff3e0" });
    el("rect", { x: 86, y: 24, width: 34, height: 18, rx: 5, fill: "#e0f4ff" });
    addText(65, 37, "十位", 11, "#d95d00");
    addText(103, 37, "個位", 11, "#0369a1");

    // 數字 28 + 15
    addText(61, 69, "2", 20, "#b45309");
    addText(103, 69, "8", 20, "#0369a1");
    addText(31, 100, "+", 20, "#5c4b3b");
    addText(61, 100, "1", 20, "#b45309");
    addText(103, 100, "5", 20, "#0369a1");

    // 十位右下方進位 1 小格
    el("rect", { x: 71, y: 86, width: 14, height: 15, rx: 4, fill: "#ecfdf5", stroke: "#34d399", "stroke-width": 1.8 });
    addText(78, 97, "1", 10, "#059669");

    // 橫線與答案 43
    el("line", { x1: 22, y1: 108, x2: 118, y2: 108, stroke: "#47392c", "stroke-width": 2.8, "stroke-linecap": "round" });
    el("rect", { x: 50, y: 114, width: 22, height: 24, rx: 6, fill: "#ecfdf5", stroke: "#34d399", "stroke-width": 1.8 });
    el("rect", { x: 92, y: 114, width: 22, height: 24, rx: 6, fill: "#ecfdf5", stroke: "#34d399", "stroke-width": 1.8 });
    addText(61, 132, "4", 18, "#059669");
    addText(103, 132, "3", 18, "#059669");

    // 右側：鳥巢中的神秘盲盒寵物蛋
    var eggGroup = el("g", { transform: "translate(132, 32)" });
    el("ellipse", { cx: 38, cy: 96, rx: 32, ry: 10, fill: "#e6be8a", stroke: "#8c5a2b", "stroke-width": 2.4 }, eggGroup);
    el("path", {
      d: "M38 14 C60 14 70 46 69 72 C68 90 56 97 38 97 C20 97 8 90 7 72 C6 46 16 14 38 14 Z",
      fill: "#fff4d9",
      stroke: "#92400e",
      "stroke-width": 2.8
    }, eggGroup);
    el("circle", { cx: 22, cy: 40, r: 5.5, fill: "#fbbf24", opacity: "0.6" }, eggGroup);
    el("circle", { cx: 55, cy: 48, r: 4.5, fill: "#fbbf24", opacity: "0.55" }, eggGroup);
    el("circle", { cx: 38, cy: 60, r: 12, fill: "#ffffff", stroke: "#92400e", "stroke-width": 2.2 }, eggGroup);
    addText(38, 66, "?", 17, "#92400e", eggGroup);

    // 香脆小餅乾
    var cookie = el("g", { transform: "translate(174, 108)" });
    el("circle", { cx: 16, cy: 16, r: 15, fill: "#e5a24c", stroke: "#9a5b1a", "stroke-width": 2.2 }, cookie);
    el("circle", { cx: 11, cy: 11, r: 2.3, fill: "#5c3216" }, cookie);
    el("circle", { cx: 21, cy: 12, r: 2.2, fill: "#5c3216" }, cookie);
    el("circle", { cx: 15, cy: 20, r: 2.4, fill: "#5c3216" }, cookie);
    el("circle", { cx: 22, cy: 21, r: 2, fill: "#5c3216" }, cookie);

    return svg;
  }

  function createXmasPreviewSvg() {
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 220 165");
    svg.setAttribute("class", "card-preview-svg");
    svg.setAttribute("aria-hidden", "true");

    function el(tag, attrs, parent) {
      var node = document.createElementNS(svgNS, tag);
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          node.setAttribute(k, String(attrs[k]));
        }
      }
      (parent || svg).appendChild(node);
      return node;
    }

    function addText(x, y, txt, size, color, parent) {
      var t = el("text", {
        x: x,
        y: y,
        "text-anchor": "middle",
        "font-size": size,
        "font-weight": "900",
        fill: color || "#1e293b"
      }, parent || svg);
      t.textContent = txt;
      return t;
    }

    // 左側：直式與畫圈圈小卡（十位綠、個位黃、紅框進位 1）
    el("rect", { x: 12, y: 18, width: 112, height: 128, rx: 12, fill: "#ffffff", stroke: "#334155", "stroke-width": 2.6 });
    el("rect", { x: 42, y: 24, width: 38, height: 17, rx: 5, fill: "#dcfce7", stroke: "#22c55e", "stroke-width": 1.2 });
    el("rect", { x: 84, y: 24, width: 34, height: 17, rx: 5, fill: "#fef9c3", stroke: "#eab308", "stroke-width": 1.2 });
    addText(61, 36.5, "十位", 10.5, "#14532d");
    addText(101, 36.5, "個位", 10.5, "#854d0e");

    // 數字 27 + 16 = 43
    addText(56, 67, "2", 19, "#14532d");
    addText(101, 67, "7", 19, "#854d0e");
    addText(27, 96, "+", 20, "#1e293b");
    addText(56, 96, "1", 19, "#14532d");
    addText(101, 96, "6", 19, "#854d0e");

    // 十位右下角紅框 1（不重疊）
    el("rect", { x: 67, y: 84, width: 14, height: 15, rx: 3.5, fill: "#fee2e2", stroke: "#dc2626", "stroke-width": 1.7 });
    addText(74, 95.5, "1", 10.5, "#dc2626");

    // 橫線與答案
    el("line", { x1: 20, y1: 105, x2: 116, y2: 105, stroke: "#1e293b", "stroke-width": 2.8, "stroke-linecap": "round" });
    el("rect", { x: 45, y: 111, width: 22, height: 22, rx: 6, fill: "#dcfce7", stroke: "#16a34a", "stroke-width": 1.6 });
    el("rect", { x: 90, y: 111, width: 22, height: 22, rx: 6, fill: "#dcfce7", stroke: "#16a34a", "stroke-width": 1.6 });
    addText(56, 128, "4", 17, "#15803d");
    addText(101, 128, "3", 17, "#15803d");

    // 底部三個編號畫圈圈小點綴（1, 2, 3）
    for (var c = 0; c < 3; c += 1) {
      el("circle", { cx: 29 + c * 15, cy: 138, r: 5.5, fill: "#fef08a", stroke: "#ca8a04", "stroke-width": 1.3 });
      addText(29 + c * 15, 140.5, String(c + 1), 7.5, "#713f12");
    }

    // 右側：可愛亮燈聖誕樹
    var tree = el("g", { transform: "translate(132, 18)" });
    el("ellipse", { cx: 40, cy: 124, rx: 34, ry: 7, fill: "#ffffff", stroke: "#cbd5e1", "stroke-width": 1.5 }, tree);
    el("rect", { x: 33, y: 104, width: 14, height: 18, rx: 3, fill: "#92400e", stroke: "#5c2707", "stroke-width": 2 }, tree);
    el("path", { d: "M40 58 L8 108 Q40 115 72 108 Z", fill: "#15803d", stroke: "#14532d", "stroke-width": 2.2, "stroke-linejoin": "round" }, tree);
    el("path", { d: "M40 38 L14 82 Q40 88 66 82 Z", fill: "#16a34a", stroke: "#14532d", "stroke-width": 2.2, "stroke-linejoin": "round" }, tree);
    el("path", { d: "M40 20 L21 56 Q40 61 59 56 Z", fill: "#22c55e", stroke: "#14532d", "stroke-width": 2.2, "stroke-linejoin": "round" }, tree);

    // 樹頂金色星星
    el("path", {
      d: "M40 4 L43.5 12 L52 12.6 L45.5 18 L47.5 26 L40 21.5 L32.5 26 L34.5 18 L28 12.6 L36.5 12 Z",
      fill: "#fde047",
      stroke: "#b45309",
      "stroke-width": 1.8,
      "stroke-linejoin": "round"
    }, tree);

    // 掛飾彩球與小禮物
    el("circle", { cx: 32, cy: 48, r: 4.5, fill: "#ef4444", stroke: "#991b1b", "stroke-width": 1.2 }, tree);
    el("circle", { cx: 49, cy: 68, r: 4.8, fill: "#fbbf24", stroke: "#92400e", "stroke-width": 1.2 }, tree);
    el("circle", { cx: 28, cy: 90, r: 4.8, fill: "#60a5fa", stroke: "#1d4ed8", "stroke-width": 1.2 }, tree);
    el("rect", { x: 46, y: 88, width: 11, height: 10, rx: 2, fill: "#ef4444", stroke: "#7f1d1d", "stroke-width": 1.2 }, tree);
    el("rect", { x: 50.5, y: 88, width: 2, height: 10, fill: "#fde047" }, tree);

    return svg;
  }

  function renderGames() {
    var grid = document.getElementById("games-grid");
    if (!grid) {
      return;
    }

    grid.innerHTML = "";

    for (var i = 0; i < GAMES.length; i += 1) {
      var game = GAMES[i];

      var card = document.createElement("article");
      card.className = "sticker-card";
      card.style.setProperty("--card-tilt", game.tilt || "-1deg");

      var pin = document.createElement("span");
      pin.className = "pushpin " + (game.pinClass || "pushpin--pink");
      pin.setAttribute("aria-hidden", "true");

      var preview = document.createElement("div");
      preview.className = "card-preview";

      var tape = document.createElement("span");
      tape.className = "preview-tape";
      tape.textContent = game.badge;

      var sparkle = document.createElement("span");
      sparkle.className = "preview-sparkle";
      sparkle.setAttribute("aria-hidden", "true");
      sparkle.textContent = "✨";

      preview.appendChild(
        game.previewType === "pet"
          ? createPetPreviewSvg()
          : game.previewType === "xmas"
            ? createXmasPreviewSvg()
            : createPreviewSvg()
      );
      preview.appendChild(tape);
      preview.appendChild(sparkle);

      var title = document.createElement("h2");
      title.className = "card-title";
      title.textContent = game.title;

      var desc = document.createElement("p");
      desc.className = "card-desc";
      desc.textContent = game.description;

      var footer = document.createElement("div");
      footer.className = "card-footer";

      var tag = document.createElement("span");
      tag.className = "card-tag";
      tag.textContent = game.tag;

      var openBtn = document.createElement("a");
      openBtn.href = game.href;
      openBtn.className = "btn-open-game";
      openBtn.textContent = "開啟遊戲 →";

      footer.appendChild(tag);
      footer.appendChild(openBtn);

      card.appendChild(pin);
      card.appendChild(preview);
      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(footer);
      grid.appendChild(card);
    }
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", renderGames);
    } else {
      renderGames();
    }
  }

  globalScope.MathGamesPortal = {
    GAMES: GAMES
  };
})(typeof window !== "undefined" ? window : globalThis);
