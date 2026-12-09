/* =====================================================
   js/pets.js — 神秘盲盒寵物蛋與 4 款萌寵 4 階段 SVG 插畫
   每款寵物皆具備：階段 0 神秘蛋 → 1 破殼寶寶 → 2 活潑成長 → 3 閃亮成熟
   ===================================================== */

(function (global) {
  const EGG_PALETTES = [
    { shell: "#FFF4D9", spot: "#FBBF24", stripe: "#FDE68A", border: "#92400E" },
    { shell: "#FCE7F3", spot: "#F472B6", stripe: "#FBCFE8", border: "#9D174D" },
    { shell: "#E0F2FE", spot: "#38BDF8", stripe: "#BAE6FD", border: "#075985" },
    { shell: "#DCFCE7", spot: "#4ADE80", stripe: "#BBF7D0", border: "#166534" },
  ];

  function renderCrownAndSparkles(yOffset = 0) {
    return `
      <g transform="translate(0, ${yOffset})">
        <!-- 閃亮星星光環 -->
        <path d="M32 48 L36 39 L40 48 L49 52 L40 56 L36 65 L32 56 L23 52 Z" fill="#FBBF24" stroke="#B45309" stroke-width="2" />
        <path d="M168 44 L171 37 L174 44 L181 47 L174 50 L171 57 L168 50 L161 47 Z" fill="#FDE047" stroke="#B45309" stroke-width="2" />
        <circle cx="44" cy="28" r="4" fill="#F59E0B" />
        <circle cx="158" cy="26" r="4.5" fill="#FBBF24" />
        <!-- 黃金小皇冠 -->
        <g transform="translate(76, 12)">
          <path d="M4 30 L0 10 L14 20 L24 4 L34 20 L48 10 L44 30 Z" fill="#FBBF24" stroke="#92400E" stroke-width="3.2" stroke-linejoin="round" />
          <rect x="4" y="28" width="40" height="7" rx="3.5" fill="#F59E0B" stroke="#92400E" stroke-width="3" />
          <circle cx="24" cy="18" r="3.5" fill="#EF4444" />
          <circle cx="12" cy="23" r="2.5" fill="#38BDF8" />
          <circle cx="36" cy="23" r="2.5" fill="#34D399" />
        </g>
      </g>
    `;
  }

  function renderMysteryEgg(biscuits, paletteIndex = 0) {
    const p = EGG_PALETTES[paletteIndex % EGG_PALETTES.length];
    const hasCrack1 = biscuits >= 3;
    const hasCrack2 = biscuits >= 4;

    return `
      <svg viewBox="0 0 200 200" role="img" aria-label="神秘寵物蛋">
        <!-- 溫暖鳥巢 -->
        <ellipse cx="100" cy="164" rx="64" ry="20" fill="#E6BE8A" stroke="#8C5A2B" stroke-width="3.5" />
        <path d="M44 164 Q72 178 100 174 Q128 178 156 164" fill="none" stroke="#B68046" stroke-width="3" stroke-linecap="round" />
        <path d="M56 156 Q80 167 104 163" fill="none" stroke="#C69156" stroke-width="3" stroke-linecap="round" />
        <path d="M108 164 Q132 168 148 156" fill="none" stroke="#C69156" stroke-width="3" stroke-linecap="round" />

        <!-- 神秘蛋身 -->
        <path d="M100 30 C138 30 156 84 154 124 C152 156 130 168 100 168 C70 168 48 156 46 124 C44 84 62 30 100 30 Z"
              fill="${p.shell}" stroke="${p.border}" stroke-width="4" />

        <!-- 裝飾波紋與斑點 -->
        <path d="M51 112 Q75 126 100 114 Q125 102 150 116" fill="none" stroke="${p.stripe}" stroke-width="9" stroke-linecap="round" opacity="0.8" />
        <circle cx="72" cy="72" r="10" fill="${p.spot}" opacity="0.55" />
        <circle cx="132" cy="84" r="8" fill="${p.spot}" opacity="0.5" />
        <circle cx="76" cy="140" r="7" fill="${p.spot}" opacity="0.45" />
        <circle cx="128" cy="138" r="9" fill="${p.spot}" opacity="0.5" />

        <!-- 蛋殼高光 -->
        <ellipse cx="77" cy="60" rx="8" ry="16" transform="rotate(20 77 60)" fill="#FFFFFF" opacity="0.7" />

        <!-- 盲盒問號徽章 -->
        <circle cx="100" cy="102" r="21" fill="#FFFFFF" stroke="${p.border}" stroke-width="3" />
        <text x="100" y="111" text-anchor="middle" font-size="28" font-weight="900" fill="${p.border}">?</text>

        <!-- 吃滿 3 塊開始出現孵化裂紋 -->
        ${
          hasCrack1
            ? `<path d="M74 64 L86 76 L79 86 L92 92" fill="none" stroke="${p.border}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />`
            : ""
        }
        ${
          hasCrack2
            ? `
              <path d="M132 66 L119 78 L127 89 L114 96" fill="none" stroke="${p.border}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" />
              <path d="M158 48 L168 40 M162 60 L174 58 M34 52 L44 46" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round" />
            `
            : ""
        }
      </svg>
    `;
  }

  /* ================= 1. 豆豆小恐龍 ================= */
  function renderDino(stage) {
    if (stage === 1) {
      // 破殼寶寶期：坐在蛋殼裡的小恐龍
      return `
        <svg viewBox="0 0 200 200" role="img" aria-label="豆豆小恐龍寶寶">
          <!-- 頭頂背鰭 -->
          <path d="M90 54 Q100 38 110 54 Z" fill="#FBBF24" stroke="#166534" stroke-width="3" stroke-linejoin="round" />
          <path d="M112 60 Q126 48 128 66 Z" fill="#FBBF24" stroke="#166534" stroke-width="3" stroke-linejoin="round" />
          <!-- 頭與身體 -->
          <circle cx="100" cy="96" r="44" fill="#6EE7B7" stroke="#166534" stroke-width="4" />
          <ellipse cx="100" cy="116" rx="26" ry="18" fill="#FEF9C3" />
          <!-- 眼睛與腮紅 -->
          <circle cx="84" cy="92" r="6.5" fill="#1F2937" />
          <circle cx="82" cy="89.5" r="2.2" fill="#FFFFFF" />
          <circle cx="116" cy="92" r="6.5" fill="#1F2937" />
          <circle cx="114" cy="89.5" r="2.2" fill="#FFFFFF" />
          <ellipse cx="72" cy="102" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.75" />
          <ellipse cx="128" cy="102" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.75" />
          <!-- 微笑 -->
          <path d="M92 103 Q100 111 108 103" fill="none" stroke="#166534" stroke-width="3.2" stroke-linecap="round" />
          <!-- 小手 -->
          <ellipse cx="64" cy="120" rx="10" ry="7" transform="rotate(-25 64 120)" fill="#6EE7B7" stroke="#166534" stroke-width="3.2" />
          <ellipse cx="136" cy="120" rx="10" ry="7" transform="rotate(25 136 120)" fill="#6EE7B7" stroke="#166534" stroke-width="3.2" />
          <!-- 破開的下半截蛋殼 -->
          <path d="M52 126 L68 138 L84 124 L100 139 L116 124 L132 138 L148 126 C146 162 128 176 100 176 C72 176 54 162 52 126 Z"
                fill="#FFF4D9" stroke="#92400E" stroke-width="4" stroke-linejoin="round" />
        </svg>
      `;
    }

    const isMature = stage === 3;
    return `
      <svg viewBox="0 0 200 200" role="img" aria-label="豆豆小恐龍">
        ${isMature ? renderCrownAndSparkles(-4) : ""}
        <!-- 尾巴 -->
        <path d="M134 142 Q168 136 174 114 Q158 126 142 126 Z" fill="#34D399" stroke="#166534" stroke-width="3.8" stroke-linejoin="round" />
        <!-- 頭頂背鰭 -->
        <path d="M84 48 Q96 32 106 48 Z" fill="#F59E0B" stroke="#166534" stroke-width="3" stroke-linejoin="round" />
        <path d="M108 54 Q124 42 126 60 Z" fill="#F59E0B" stroke="#166534" stroke-width="3" stroke-linejoin="round" />
        <path d="M126 70 Q142 64 138 82 Z" fill="#F59E0B" stroke="#166534" stroke-width="3" stroke-linejoin="round" />

        <!-- 成熟期小披風 -->
        ${
          isMature
            ? `<path d="M68 118 Q44 134 50 158 Q74 154 88 144 Z" fill="#F43F5E" stroke="#9F1239" stroke-width="3.2" />`
            : ""
        }

        <!-- 身體 -->
        <ellipse cx="100" cy="136" rx="44" ry="38" fill="#34D399" stroke="#166534" stroke-width="4" />
        <ellipse cx="98" cy="142" rx="28" ry="26" fill="#FEF9C3" />

        <!-- 圓圓大頭 -->
        <circle cx="96" cy="84" r="40" fill="#6EE7B7" stroke="#166534" stroke-width="4" />

        <!-- 成長期條紋領巾 -->
        <path d="M68 114 Q96 128 124 114 L120 124 Q96 136 72 124 Z" fill="${isMature ? "#FBBF24" : "#FB7185"}" stroke="#9F1239" stroke-width="2.8" />

        <!-- 眼睛與笑容 -->
        <circle cx="80" cy="80" r="6.5" fill="#1F2937" />
        <circle cx="78" cy="77.5" r="2.3" fill="#FFFFFF" />
        <circle cx="110" cy="80" r="6.5" fill="#1F2937" />
        <circle cx="108" cy="77.5" r="2.3" fill="#FFFFFF" />
        <ellipse cx="69" cy="91" rx="7.5" ry="4.5" fill="#FDA4AF" opacity="0.8" />
        <ellipse cx="121" cy="91" rx="7.5" ry="4.5" fill="#FDA4AF" opacity="0.8" />
        <path d="M87 93 Q95 103 105 93" fill="none" stroke="#166534" stroke-width="3.4" stroke-linecap="round" />

        <!-- 小手與小腳 -->
        <ellipse cx="58" cy="130" rx="12" ry="8" transform="rotate(-25 58 130)" fill="#6EE7B7" stroke="#166534" stroke-width="3.5" />
        <ellipse cx="138" cy="130" rx="12" ry="8" transform="rotate(25 138 130)" fill="#6EE7B7" stroke="#166534" stroke-width="3.5" />
        <ellipse cx="78" cy="170" rx="15" ry="10" fill="#34D399" stroke="#166534" stroke-width="3.5" />
        <ellipse cx="120" cy="170" rx="15" ry="10" fill="#34D399" stroke="#166534" stroke-width="3.5" />
      </svg>
    `;
  }

  /* ================= 2. 忌廉小貓咪 ================= */
  function renderCat(stage) {
    if (stage === 1) {
      return `
        <svg viewBox="0 0 200 200" role="img" aria-label="忌廉小貓咪寶寶">
          <!-- 貓耳朵 -->
          <path d="M62 82 L54 44 L86 64 Z" fill="#FDE68A" stroke="#92400E" stroke-width="4" stroke-linejoin="round" />
          <path d="M63 75 L59 53 L78 65 Z" fill="#FBCFE8" />
          <path d="M138 82 L146 44 L114 64 Z" fill="#FDE68A" stroke="#92400E" stroke-width="4" stroke-linejoin="round" />
          <path d="M137 75 L141 53 L122 65 Z" fill="#FBCFE8" />

          <!-- 圓臉 -->
          <ellipse cx="100" cy="98" rx="46" ry="40" fill="#FFFBEB" stroke="#92400E" stroke-width="4" />
          <!-- 額頭花紋 -->
          <path d="M92 60 L92 72 M100 58 L100 74 M108 60 L108 72" stroke="#F59E0B" stroke-width="4" stroke-linecap="round" />
          <!-- 眼睛與貓嘴 -->
          <circle cx="82" cy="96" r="6.5" fill="#1F2937" />
          <circle cx="80" cy="93.5" r="2.2" fill="#FFFFFF" />
          <circle cx="118" cy="96" r="6.5" fill="#1F2937" />
          <circle cx="116" cy="93.5" r="2.2" fill="#FFFFFF" />
          <ellipse cx="70" cy="105" rx="7" ry="4.5" fill="#F9A8D4" opacity="0.75" />
          <ellipse cx="130" cy="105" rx="7" ry="4.5" fill="#F9A8D4" opacity="0.75" />
          <polygon points="96,102 104,102 100,107" fill="#F472B6" />
          <path d="M92 110 Q96 115 100 109 Q104 115 108 110" fill="none" stroke="#92400E" stroke-width="3" stroke-linecap="round" />

          <!-- 蛋殼 -->
          <path d="M52 126 L68 139 L84 125 L100 140 L116 125 L132 139 L148 126 C146 162 128 176 100 176 C72 176 54 162 52 126 Z"
                fill="#FCE7F3" stroke="#9D174D" stroke-width="4" stroke-linejoin="round" />
        </svg>
      `;
    }

    const isMature = stage === 3;
    return `
      <svg viewBox="0 0 200 200" role="img" aria-label="忌廉小貓咪">
        ${isMature ? renderCrownAndSparkles(-4) : ""}
        <!-- 翹尾巴 -->
        <path d="M136 154 Q174 148 168 112 Q164 100 156 106" fill="none" stroke="#FDE68A" stroke-width="14" stroke-linecap="round" />
        <path d="M136 154 Q174 148 168 112 Q164 100 156 106" fill="none" stroke="#92400E" stroke-width="3.6" stroke-linecap="round" />

        <!-- 身體 -->
        <ellipse cx="100" cy="142" rx="40" ry="34" fill="#FFFBEB" stroke="#92400E" stroke-width="4" />
        <ellipse cx="100" cy="146" rx="22" ry="20" fill="#FEF3C7" />

        <!-- 貓耳朵 -->
        <path d="M64 74 L56 38 L88 58 Z" fill="#FDE68A" stroke="#92400E" stroke-width="4" stroke-linejoin="round" />
        <path d="M65 68 L61 48 L80 60 Z" fill="#FBCFE8" />
        <path d="M136 74 L144 38 L112 58 Z" fill="#FDE68A" stroke="#92400E" stroke-width="4" stroke-linejoin="round" />
        <path d="M135 68 L139 48 L120 60 Z" fill="#FBCFE8" />

        <!-- 頭 -->
        <ellipse cx="100" cy="88" rx="43" ry="36" fill="#FFFBEB" stroke="#92400E" stroke-width="4" />
        <path d="M92 54 L92 65 M100 52 L100 67 M108 54 L108 65" stroke="#F59E0B" stroke-width="4" stroke-linecap="round" />

        <!-- 粉紅蝴蝶結頸圈 -->
        <path d="M74 118 Q100 128 126 118" fill="none" stroke="#EC4899" stroke-width="8" stroke-linecap="round" />
        <circle cx="100" cy="126" r="7" fill="#FBBF24" stroke="#92400E" stroke-width="2.6" />

        <!-- 臉部表情與鬍鬚 -->
        <circle cx="83" cy="86" r="6.5" fill="#1F2937" />
        <circle cx="81" cy="83.5" r="2.2" fill="#FFFFFF" />
        <circle cx="117" cy="86" r="6.5" fill="#1F2937" />
        <circle cx="115" cy="83.5" r="2.2" fill="#FFFFFF" />
        <ellipse cx="70" cy="96" rx="7.5" ry="4.5" fill="#F9A8D4" opacity="0.8" />
        <ellipse cx="130" cy="96" rx="7.5" ry="4.5" fill="#F9A8D4" opacity="0.8" />
        <polygon points="96,92 104,92 100,97" fill="#F472B6" />
        <path d="M92 100 Q96 106 100 99 Q104 106 108 100" fill="none" stroke="#92400E" stroke-width="3" stroke-linecap="round" />
        <path d="M50 88 L64 90 M50 97 L64 96 M150 88 L136 90 M150 97 L136 96" stroke="#92400E" stroke-width="2.5" stroke-linecap="round" />

        <!-- 小腳 -->
        <ellipse cx="80" cy="172" rx="13" ry="9" fill="#FFFBEB" stroke="#92400E" stroke-width="3.5" />
        <ellipse cx="120" cy="172" rx="13" ry="9" fill="#FFFBEB" stroke="#92400E" stroke-width="3.5" />
      </svg>
    `;
  }

  /* ================= 3. 波波小企鵝 ================= */
  function renderPenguin(stage) {
    if (stage === 1) {
      return `
        <svg viewBox="0 0 200 200" role="img" aria-label="波波小企鵝寶寶">
          <!-- 呆毛 -->
          <path d="M100 54 Q94 40 104 42 Q108 36 107 54" fill="none" stroke="#0369A1" stroke-width="4" stroke-linecap="round" />
          <!-- 圓身 -->
          <circle cx="100" cy="98" r="44" fill="#38BDF8" stroke="#075985" stroke-width="4" />
          <!-- 白色臉龐 -->
          <path d="M68 106 C68 78 86 74 100 84 C114 74 132 78 132 106 C132 132 118 140 100 140 C82 140 68 132 68 106 Z" fill="#FFFFFF" />
          <!-- 眼睛與喙 -->
          <circle cx="84" cy="96" r="6" fill="#1E293B" />
          <circle cx="82" cy="94" r="2" fill="#FFFFFF" />
          <circle cx="116" cy="96" r="6" fill="#1E293B" />
          <circle cx="114" cy="94" r="2" fill="#FFFFFF" />
          <ellipse cx="74" cy="105" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.8" />
          <ellipse cx="126" cy="105" rx="6.5" ry="4" fill="#FDA4AF" opacity="0.8" />
          <path d="M92 102 Q100 114 108 102 Q100 98 92 102 Z" fill="#FB923C" stroke="#C2410C" stroke-width="2.5" />
          <!-- 蛋殼 -->
          <path d="M52 126 L68 138 L84 124 L100 139 L116 124 L132 138 L148 126 C146 162 128 176 100 176 C72 176 54 162 52 126 Z"
                fill="#E0F2FE" stroke="#075985" stroke-width="4" stroke-linejoin="round" />
        </svg>
      `;
    }

    const isMature = stage === 3;
    return `
      <svg viewBox="0 0 200 200" role="img" aria-label="波波小企鵝">
        ${isMature ? renderCrownAndSparkles(-4) : ""}
        <!-- 小翅膀 -->
        <ellipse cx="52" cy="130" rx="14" ry="28" transform="rotate(24 52 130)" fill="#0284C7" stroke="#075985" stroke-width="3.8" />
        <ellipse cx="148" cy="130" rx="14" ry="28" transform="rotate(-24 148 130)" fill="#0284C7" stroke="#075985" stroke-width="3.8" />

        <!-- 企鵝身體 -->
        <ellipse cx="100" cy="116" rx="46" ry="56" fill="#38BDF8" stroke="#075985" stroke-width="4" />
        <!-- 白色肚皮與臉 -->
        <path d="M68 100 C68 72 86 68 100 79 C114 68 132 72 132 100 C136 142 126 164 100 164 C74 164 64 142 68 100 Z" fill="#FFFFFF" />

        <!-- 溫暖圍巾 -->
        <path d="M62 114 Q100 130 138 114 L135 126 Q100 140 65 126 Z" fill="#F43F5E" stroke="#9F1239" stroke-width="3" />
        <path d="M116 125 L128 152 L114 154 L106 128 Z" fill="#FB7185" stroke="#9F1239" stroke-width="2.8" stroke-linejoin="round" />

        <!-- 表情 -->
        <circle cx="84" cy="90" r="6.5" fill="#1E293B" />
        <circle cx="82" cy="87.5" r="2.2" fill="#FFFFFF" />
        <circle cx="116" cy="90" r="6.5" fill="#1E293B" />
        <circle cx="114" cy="87.5" r="2.2" fill="#FFFFFF" />
        <ellipse cx="73" cy="99" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.8" />
        <ellipse cx="127" cy="99" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.8" />
        <path d="M91 96 Q100 110 109 96 Q100 92 91 96 Z" fill="#FB923C" stroke="#C2410C" stroke-width="2.6" />

        <!-- 橘色腳丫 -->
        <ellipse cx="79" cy="172" rx="16" ry="9" fill="#FB923C" stroke="#C2410C" stroke-width="3.2" />
        <ellipse cx="121" cy="172" rx="16" ry="9" fill="#FB923C" stroke="#C2410C" stroke-width="3.2" />
      </svg>
    `;
  }

  /* ================= 4. 餅乾小柴犬 ================= */
  function renderShiba(stage) {
    if (stage === 1) {
      return `
        <svg viewBox="0 0 200 200" role="img" aria-label="餅乾小柴犬寶寶">
          <!-- 柴犬耳朵 -->
          <path d="M60 80 L54 44 L86 64 Z" fill="#F59E0B" stroke="#78350F" stroke-width="4" stroke-linejoin="round" />
          <path d="M140 80 L146 44 L114 64 Z" fill="#F59E0B" stroke="#78350F" stroke-width="4" stroke-linejoin="round" />
          <!-- 圓圓狗頭 -->
          <ellipse cx="100" cy="98" rx="46" ry="40" fill="#FBBF24" stroke="#78350F" stroke-width="4" />
          <!-- 奶油白臉頰 -->
          <path d="M58 106 Q78 96 100 106 Q122 96 142 106 C140 132 122 138 100 138 C78 138 60 132 58 106 Z" fill="#FFFBEB" />
          <!-- 豆豆眉與眼睛 -->
          <ellipse cx="84" cy="81" rx="5.5" ry="3.5" fill="#FFFBEB" />
          <ellipse cx="116" cy="81" rx="5.5" ry="3.5" fill="#FFFBEB" />
          <circle cx="84" cy="95" r="6" fill="#1F2937" />
          <circle cx="82" cy="93" r="2" fill="#FFFFFF" />
          <circle cx="116" cy="95" r="6" fill="#1F2937" />
          <circle cx="114" cy="93" r="2" fill="#FFFFFF" />
          <ellipse cx="70" cy="105" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.75" />
          <ellipse cx="130" cy="105" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.75" />
          <ellipse cx="100" cy="103" rx="6" ry="4.5" fill="#451A03" />
          <path d="M92 110 Q100 118 108 110" fill="none" stroke="#78350F" stroke-width="3" stroke-linecap="round" />
          <!-- 蛋殼 -->
          <path d="M52 126 L68 138 L84 124 L100 139 L116 124 L132 138 L148 126 C146 162 128 176 100 176 C72 176 54 162 52 126 Z"
                fill="#FEF3C7" stroke="#92400E" stroke-width="4" stroke-linejoin="round" />
        </svg>
      `;
    }

    const isMature = stage === 3;
    return `
      <svg viewBox="0 0 200 200" role="img" aria-label="餅乾小柴犬">
        ${isMature ? renderCrownAndSparkles(-4) : ""}
        <!-- 捲捲尾巴 -->
        <circle cx="148" cy="136" r="16" fill="#FBBF24" stroke="#78350F" stroke-width="3.8" />
        <circle cx="148" cy="136" r="6" fill="#FFFBEB" />

        <!-- 身體 -->
        <ellipse cx="100" cy="142" rx="40" ry="34" fill="#FBBF24" stroke="#78350F" stroke-width="4" />
        <ellipse cx="100" cy="148" rx="24" ry="22" fill="#FFFBEB" />

        <!-- 三角巾 -->
        <path d="M72 118 L100 142 L128 118 Z" fill="${isMature ? "#EF4444" : "#10B981"}" stroke="#065F46" stroke-width="3" stroke-linejoin="round" />

        <!-- 柴犬耳朵 -->
        <path d="M64 74 L56 38 L88 58 Z" fill="#F59E0B" stroke="#78350F" stroke-width="4" stroke-linejoin="round" />
        <path d="M136 74 L144 38 L112 58 Z" fill="#F59E0B" stroke="#78350F" stroke-width="4" stroke-linejoin="round" />

        <!-- 柴犬頭 -->
        <ellipse cx="100" cy="88" rx="43" ry="36" fill="#FBBF24" stroke="#78350F" stroke-width="4" />
        <path d="M60 95 Q80 86 100 95 Q120 86 140 95 C138 118 122 124 100 124 C78 124 62 118 60 95 Z" fill="#FFFBEB" />

        <!-- 眉毛、眼睛、鼻子與開心笑容 -->
        <ellipse cx="84" cy="72" rx="5.5" ry="3.5" fill="#FFFBEB" />
        <ellipse cx="116" cy="72" rx="5.5" ry="3.5" fill="#FFFBEB" />
        <circle cx="84" cy="85" r="6" fill="#1F2937" />
        <circle cx="82" cy="83" r="2" fill="#FFFFFF" />
        <circle cx="116" cy="85" r="6" fill="#1F2937" />
        <circle cx="114" cy="83" r="2" fill="#FFFFFF" />
        <ellipse cx="70" cy="95" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.8" />
        <ellipse cx="130" cy="95" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.8" />
        <ellipse cx="100" cy="93" rx="6" ry="4.5" fill="#451A03" />
        <path d="M90 100 Q100 110 110 100" fill="none" stroke="#78350F" stroke-width="3.2" stroke-linecap="round" />
        <path d="M96 104 Q100 113 104 104" fill="#FB7185" />

        <!-- 小腳 -->
        <ellipse cx="80" cy="172" rx="13" ry="9" fill="#FFFBEB" stroke="#78350F" stroke-width="3.5" />
        <ellipse cx="120" cy="172" rx="13" ry="9" fill="#FFFBEB" stroke="#78350F" stroke-width="3.5" />
      </svg>
    `;
  }

  const PET_LIST = [
    {
      id: "dino",
      name: "豆豆小恐龍",
      hatchText: "嘩！蛋殼裂開了，原來是愛吃餅乾的「豆豆小恐龍」！",
      growText: "太厲害了！豆豆小恐龍吃飽飽，長高變強壯了！",
      matureText: "恭喜你！豆豆小恐龍戴上閃亮皇冠，成為超級數學夥伴！",
      render: renderDino,
    },
    {
      id: "cat",
      name: "忌廉小貓咪",
      hatchText: "喵嗚～蛋殼打開了，孵出軟綿綿的「忌廉小貓咪」！",
      growText: "忌廉小貓咪繫上漂亮蝴蝶結，越來越活潑了！",
      matureText: "恭喜你！忌廉小貓咪進化成閃亮皇冠小貓咪啦！",
      render: renderCat,
    },
    {
      id: "penguin",
      name: "波波小企鵝",
      hatchText: "啵啵！蛋殼破開了，孵出圓滾滾的「波波小企鵝」！",
      growText: "波波小企鵝圍上紅圍巾，開心地拍拍翅膀呢！",
      matureText: "恭喜你！波波小企鵝戴上黃金皇冠，閃閃發光！",
      render: renderPenguin,
    },
    {
      id: "shiba",
      name: "餅乾小柴犬",
      hatchText: "汪汪！驚喜揭曉，是笑眯眯的「餅乾小柴犬」！",
      growText: "餅乾小柴犬繫上小領巾，搖著尾巴稱讚你好棒！",
      matureText: "恭喜你！餅乾小柴犬成為最閃亮的皇冠小柴犬！",
      render: renderShiba,
    },
  ];

  const STAGE_NAMES = [
    "神秘盲盒蛋",
    "破殼寶寶期",
    "活潑成長期",
    "閃亮成熟期",
  ];

  const PetCatalog = {
    PET_LIST,
    STAGE_NAMES,
    BISCUITS_PER_STAGE: 5,

    getById(id) {
      return PET_LIST.find((p) => p.id === id) || PET_LIST[0];
    },

    /**
     * 盲盒抽寵：優先抽出圖鑑尚未收集的寵物，全收集後全隨機
     */
    pickBlindBoxPetId(collectionMap = {}) {
      const uncollected = PET_LIST.filter((p) => !collectionMap[p.id]);
      const pool = uncollected.length > 0 ? uncollected : PET_LIST;
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      return chosen.id;
    },

    renderCurrentPet(stage, petId, biscuits, eggPaletteIndex) {
      if (stage === 0) {
        return renderMysteryEgg(biscuits, eggPaletteIndex);
      }
      const pet = this.getById(petId);
      return pet.render(stage);
    },

    getSpeech(stage, biscuits, isFeedReady) {
      const left = Math.max(0, 5 - biscuits);
      if (isFeedReady) {
        return "哇！有香脆餅乾！快餵給我吃吧！🍪";
      }
      if (stage === 0) {
        if (biscuits >= 4) return "咔嚓咔嚓…再吃 1 塊我就要破殼啦！✨";
        if (biscuits >= 3) return "蛋殼開始搖晃了！好期待出來見你喔！";
        return `我最愛吃餅乾！再吃 ${left} 塊我就會孵化喔！`;
      }
      if (stage === 1) {
        return left === 1
          ? "再吃 1 塊餅乾，我就要長大變身了！"
          : `餅乾好好吃！再吃 ${left} 塊我就會長大喔！`;
      }
      if (stage === 2) {
        return left === 1
          ? "最後 1 塊餅乾！我快要戴上閃亮皇冠啦！👑"
          : `加油加油！再吃 ${left} 塊就能進化成成熟期！`;
      }
      return "你是最棒的數學小達人！✨";
    },
  };

  global.PetCatalog = PetCatalog;
})(window);
