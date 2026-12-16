# 小學數學互動遊戲樂園（GitHub Pages 總入口）

專為香港小學及特殊學校學生設計的純靜態數學網頁遊戲合集，採「**方案 A：單一總入口平台（Monorepo）**」架構，學生只需記住一個網址即可直接點選遊戲開始遊玩。所有檔案皆使用相對路徑，支援離線試玩與 GitHub Pages 子路徑部署。

---

## 資料夾架構

```text
.
├── index.html                  # 總入口首頁（可愛風格，直接列出所有遊戲）
├── style.css                   # 總入口可愛風格樣式表
├── games.js                    # 遊戲清單設定檔
├── README.md                   # 專案說明、新增遊戲與發布指南
├── addition-carry-100/         # 遊戲 1：100以內的進位加法（星星計分版）
│   ├── index.html
│   ├── style.css
│   └── game.js
├── addition-carry-pet/         # 遊戲 2：100以內的進位加法（寵物蛋篇）
│   ├── index.html
│   ├── styles.css
│   └── js/
│       ├── app.js
│       ├── audio.js
│       ├── mathEngine.js
│       └── pets.js
└── addition-carry-xmas/        # 遊戲 3：100以內的加法遊戲（聖誕篇）
    ├── index.html
    ├── styles.css
    └── js/
        ├── app.js
        ├── audio.js
        ├── mathEngine.js
        └── visuals.js
```

---

## 現有遊戲一覽

| 遊戲名稱 | 適用階段 | 主要功能 | 路徑 |
| :--- | :--- | :--- | :--- |
| **100以內的進位加法** | 小一至小三（輕度智障適用） | 十位綠／個位黃直式格線、右下角進位紅框、數粒滿十進一動畫、10 顆星星計分、答對彩紙音效與飛星動畫 | `addition-carry-100/index.html` |
| **100以內的進位加法（神秘寵物蛋）** | 小一至小三（輕度智障適用） | 透過直式分步驟計算進位加法，答對後可獲得餅乾餵養神秘寵物蛋，孵化萌寵伴你成長！ | `addition-carry-pet/index.html` |
| **100以內的加法遊戲（聖誕篇）** | 小一至小三（輕度智障適用） | 四步驟「寫直式 → 畫圈圈／數手指 → 順數 → 寫答案」，學生自行選格填直式並朗聲點數，每答對一題掛上聖誕掛飾點亮聖誕樹！ | `addition-carry-xmas/index.html` |

---

## 日後如何新增一款新遊戲（只需 2 步）

1. 在根目錄建立新遊戲資料夾（例如 `subtraction-borrow-100/`），放入該遊戲的 `index.html`、`style.css`、`game.js`（內部引用請維持相對路徑，並可加上 `href="../index.html"` 返回總選單）。
2. 打開根目錄的 `games.js`，在 `GAMES` 陣列新增一筆物件（設定 `title`、`category`、`href: "subtraction-borrow-100/index.html"` 等），總入口首頁即會自動更新分類數量與卡片。

---

## 本機啟動方式

於專案根目錄執行任一靜態伺服器（如 Python `python -m http.server 8080` 或 Node `npx serve -l 8080`），再於瀏覽器開啟 `http://localhost:8080/`；亦可直接雙擊根目錄 `index.html` 開啟。

---

## GitHub Pages 發布步驟

1. 在 GitHub 建立新的公開儲存庫（建議命名如 `hk-sen-math-games`）。
2. 上傳本專案根目錄的 `index.html`、`style.css`、`games.js`、`README.md` 及 `addition-carry-100/` 整個資料夾至 `main` 分支（注意保留資料夾結構）。
3. 進入 GitHub 儲存庫 **Settings → Pages**。
4. **Source** 選擇 **Deploy from a branch**，**Branch** 選擇 `main` 與 `/ (root)`，按 **Save**。
5. 等待約 1–2 分鐘後即可透過 `https://<您的帳號>.github.io/hk-sen-math-games/` 瀏覽總入口；點選《100以內的進位加法》會自動前往 `.../addition-carry-100/index.html`。
