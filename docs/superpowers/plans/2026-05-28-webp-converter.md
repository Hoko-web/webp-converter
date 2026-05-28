# WebP画像変換アプリ 実装計画

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** ブラウザだけで動く画像→WebP変換ツールを作る。HTML/CSS/JSの3ファイルで完結し、ファイルを開くだけで使える。

**Architecture:** Canvas APIで画像をWebPに変換する。FileReader→Image→Canvas→toBlob('image/webp')のパイプライン。非同期で1枚ずつ変換し、完了ごとにDOMに結果を追加する。

**Tech Stack:** Vanilla HTML / CSS / JavaScript（ES2020+）。外部ライブラリなし。

---

## ファイル構成

| ファイル | 責務 |
|---------|------|
| `index.html` | ページ構造。ヘッダー、ドロップエリア、設定パネル、変換ボタン、結果リスト |
| `style.css` | モダンSaaS風デザイン。レスポンシブ対応 |
| `script.js` | ファイル入力、変換ロジック、結果表示、ダウンロード処理 |

---

### Task 1: HTML骨格

**Files:**
- Create: `index.html`

- [ ] **Step 1: index.htmlを作成**

```html
<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>WebP Converter</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">
    <header class="header">
      <h1 class="header__title">WebP Converter</h1>
      <p class="header__subtitle">画像をWebPに変換してサイトを高速化</p>
    </header>

    <div class="drop-area" id="dropArea">
      <div class="drop-area__content">
        <svg class="drop-area__icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <p class="drop-area__text">ここに画像をドラッグ&ドロップ</p>
        <p class="drop-area__or">または</p>
        <label class="drop-area__button" for="fileInput">ファイルを選択</label>
        <input type="file" id="fileInput" accept="image/jpeg,image/png,image/gif,image/bmp" multiple hidden>
        <p class="drop-area__hint">JPG, PNG, GIF, BMP に対応</p>
      </div>
    </div>

    <div class="settings" id="settings">
      <div class="settings__group">
        <label class="settings__label" for="qualityRange">
          画質: <span id="qualityValue">80</span>
        </label>
        <input type="range" id="qualityRange" class="settings__slider" min="1" max="100" value="80">
      </div>
      <div class="settings__group">
        <label class="settings__label" for="resizeWidth">リサイズ幅 (px)</label>
        <input type="number" id="resizeWidth" class="settings__input" placeholder="空欄=リサイズなし" min="1">
      </div>
    </div>

    <button class="convert-button" id="convertButton" disabled>変換する</button>

    <div class="progress" id="progress" hidden>
      <div class="progress__bar" id="progressBar"></div>
      <p class="progress__text" id="progressText">変換中...</p>
    </div>

    <div class="results" id="results" hidden>
      <h2 class="results__title">変換結果</h2>
      <div class="results__list" id="resultsList"></div>
      <button class="download-all-button" id="downloadAllButton">すべてダウンロード</button>
    </div>
  </div>

  <script src="script.js"></script>
</body>
</html>
```

- [ ] **Step 2: ブラウザで開いて構造を確認**

`index.html` をブラウザで開く。スタイルなし（CSS未作成）の状態で以下が見えればOK:
- タイトル「WebP Converter」
- ファイル選択ボタン
- 画質スライダー
- リサイズ幅入力
- 「変換する」ボタン（disabled状態）

- [ ] **Step 3: コミット**

```bash
git add index.html
git commit -m "feat: HTML骨格を作成"
```

---

### Task 2: CSSスタイリング

**Files:**
- Create: `style.css`

- [ ] **Step 1: style.cssを作成 — リセット・変数・全体レイアウト**

```css
*,
*::before,
*::after {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --color-primary: #4f46e5;
  --color-primary-hover: #4338ca;
  --color-primary-light: #eef2ff;
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-text: #1e293b;
  --color-text-secondary: #64748b;
  --color-border: #e2e8f0;
  --color-success: #10b981;
  --color-danger: #ef4444;
  --radius: 12px;
  --shadow: 0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 4px 12px rgba(0, 0, 0, 0.1);
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  background: var(--color-bg);
  color: var(--color-text);
  line-height: 1.6;
  min-height: 100vh;
}

.container {
  max-width: 720px;
  margin: 0 auto;
  padding: 40px 20px 80px;
}
```

- [ ] **Step 2: style.cssに追記 — ヘッダー**

```css
.header {
  text-align: center;
  margin-bottom: 32px;
}

.header__title {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.header__subtitle {
  color: var(--color-text-secondary);
  font-size: 15px;
  margin-top: 4px;
}
```

- [ ] **Step 3: style.cssに追記 — ドロップエリア**

```css
.drop-area {
  background: var(--color-surface);
  border: 2px dashed var(--color-border);
  border-radius: var(--radius);
  padding: 48px 24px;
  text-align: center;
  cursor: pointer;
  transition: border-color 0.2s, background-color 0.2s;
}

.drop-area:hover,
.drop-area.is-dragover {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}

.drop-area__icon {
  color: var(--color-text-secondary);
  margin-bottom: 12px;
}

.drop-area__text {
  font-size: 16px;
  font-weight: 500;
}

.drop-area__or {
  color: var(--color-text-secondary);
  font-size: 13px;
  margin: 8px 0;
}

.drop-area__button {
  display: inline-block;
  padding: 8px 20px;
  background: var(--color-primary);
  color: #fff;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.drop-area__button:hover {
  background: var(--color-primary-hover);
}

.drop-area__hint {
  color: var(--color-text-secondary);
  font-size: 12px;
  margin-top: 12px;
}
```

- [ ] **Step 4: style.cssに追記 — 設定パネル**

```css
.settings {
  display: flex;
  gap: 24px;
  margin-top: 20px;
  padding: 20px;
  background: var(--color-surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.settings__group {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.settings__label {
  font-size: 14px;
  font-weight: 500;
}

.settings__slider {
  width: 100%;
  accent-color: var(--color-primary);
}

.settings__input {
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;
}

.settings__input:focus {
  border-color: var(--color-primary);
}
```

- [ ] **Step 5: style.cssに追記 — 変換ボタン・プログレス**

```css
.convert-button {
  display: block;
  width: 100%;
  margin-top: 20px;
  padding: 14px;
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: var(--radius);
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s, opacity 0.2s;
}

.convert-button:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.convert-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.progress {
  margin-top: 20px;
  background: var(--color-surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 16px 20px;
}

.progress__bar {
  height: 6px;
  background: var(--color-bg);
  border-radius: 3px;
  overflow: hidden;
}

.progress__bar::after {
  content: "";
  display: block;
  height: 100%;
  width: var(--progress, 0%);
  background: var(--color-primary);
  border-radius: 3px;
  transition: width 0.3s;
}

.progress__text {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 8px;
  text-align: center;
}
```

- [ ] **Step 6: style.cssに追記 — 結果リスト**

```css
.results {
  margin-top: 24px;
}

.results__title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
}

.results__list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.result-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--color-surface);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.result-card__thumb {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 8px;
  flex-shrink: 0;
}

.result-card__info {
  flex: 1;
  min-width: 0;
}

.result-card__name {
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.result-card__size {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.result-card__reduction {
  font-size: 13px;
  font-weight: 600;
  color: var(--color-success);
  margin-top: 2px;
}

.result-card__reduction.is-increase {
  color: var(--color-danger);
}

.result-card__download {
  padding: 8px 16px;
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.2s;
}

.result-card__download:hover {
  background: var(--color-primary-hover);
}

.download-all-button {
  display: block;
  width: 100%;
  margin-top: 16px;
  padding: 12px;
  background: var(--color-surface);
  color: var(--color-primary);
  border: 2px solid var(--color-primary);
  border-radius: var(--radius);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s, color 0.2s;
}

.download-all-button:hover {
  background: var(--color-primary);
  color: #fff;
}
```

- [ ] **Step 7: style.cssに追記 — レスポンシブ**

```css
@media (max-width: 600px) {
  .container {
    padding: 24px 16px 60px;
  }

  .settings {
    flex-direction: column;
    gap: 16px;
  }

  .result-card {
    flex-wrap: wrap;
  }

  .result-card__download {
    width: 100%;
    text-align: center;
  }
}
```

- [ ] **Step 8: ブラウザで見た目を確認**

ブラウザをリロードして以下を確認:
- 白背景のカードにダッシュ罫線のドロップエリアが表示されている
- 設定パネルのスライダーと入力欄が横並び
- 「変換する」ボタンがインディゴ色で表示（disabled状態で半透明）
- 全体がセンタリングされてモダンな印象

- [ ] **Step 9: コミット**

```bash
git add style.css
git commit -m "style: モダンSaaS風UIのスタイルを作成"
```

---

### Task 3: ファイル入力（ドラッグ&ドロップ + ボタン）

**Files:**
- Create: `script.js`

- [ ] **Step 1: script.jsを作成 — 状態管理とDOM参照**

```javascript
"use strict";

const $ = (selector) => document.querySelector(selector);
const dropArea = $("#dropArea");
const fileInput = $("#fileInput");
const qualityRange = $("#qualityRange");
const qualityValue = $("#qualityValue");
const resizeWidth = $("#resizeWidth");
const convertButton = $("#convertButton");
const progress = $("#progress");
const progressBar = $("#progressBar");
const progressText = $("#progressText");
const results = $("#results");
const resultsList = $("#resultsList");
const downloadAllButton = $("#downloadAllButton");

let selectedFiles = [];
```

- [ ] **Step 2: script.jsに追記 — ドラッグ&ドロップ処理**

```javascript
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/bmp"];

function isValidImage(file) {
  return ALLOWED_TYPES.includes(file.type);
}

function handleFiles(files) {
  const valid = Array.from(files).filter(isValidImage);
  if (valid.length === 0) return;
  selectedFiles = valid;
  convertButton.disabled = false;
  dropArea.querySelector(".drop-area__text").textContent =
    `${valid.length}枚の画像を選択中`;
}

["dragenter", "dragover"].forEach((event) => {
  dropArea.addEventListener(event, (e) => {
    e.preventDefault();
    dropArea.classList.add("is-dragover");
  });
});

["dragleave", "drop"].forEach((event) => {
  dropArea.addEventListener(event, () => {
    dropArea.classList.remove("is-dragover");
  });
});

dropArea.addEventListener("drop", (e) => {
  e.preventDefault();
  handleFiles(e.dataTransfer.files);
});

dropArea.addEventListener("click", (e) => {
  if (e.target.closest(".drop-area__button")) return;
  fileInput.click();
});

fileInput.addEventListener("change", () => {
  handleFiles(fileInput.files);
});
```

- [ ] **Step 3: script.jsに追記 — 画質スライダー連動**

```javascript
qualityRange.addEventListener("input", () => {
  qualityValue.textContent = qualityRange.value;
});
```

- [ ] **Step 4: ブラウザで動作確認**

ブラウザをリロードして以下を確認:
- ドロップエリアにファイルをドラッグするとボーダーの色が変わる
- ファイルをドロップすると「○枚の画像を選択中」と表示される
- 「ファイルを選択」ボタンからもファイルを選べる
- 画質スライダーを動かすと数値が連動する
- ファイル選択後「変換する」ボタンが有効になる

- [ ] **Step 5: コミット**

```bash
git add script.js
git commit -m "feat: ファイル入力（D&D + ボタン）を実装"
```

---

### Task 4: 画像変換コア機能

**Files:**
- Modify: `script.js`

- [ ] **Step 1: script.jsに追記 — 単一画像の変換関数**

```javascript
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function convertToWebP(img, quality, maxWidth) {
  return new Promise((resolve) => {
    let width = img.naturalWidth;
    let height = img.naturalHeight;

    if (maxWidth && width > maxWidth) {
      height = Math.round((maxWidth / width) * height);
      width = maxWidth;
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, width, height);

    canvas.toBlob(
      (blob) => resolve(blob),
      "image/webp",
      quality / 100
    );
  });
}
```

- [ ] **Step 2: script.jsに追記 — 一括変換処理**

```javascript
async function convertAll() {
  const quality = parseInt(qualityRange.value, 10);
  const maxWidth = resizeWidth.value ? parseInt(resizeWidth.value, 10) : null;

  convertButton.disabled = true;
  resultsList.innerHTML = "";
  results.hidden = true;
  progress.hidden = false;

  const converted = [];

  for (let i = 0; i < selectedFiles.length; i++) {
    const file = selectedFiles[i];
    progressBar.style.setProperty(
      "--progress",
      `${((i + 1) / selectedFiles.length) * 100}%`
    );
    progressText.textContent = `変換中... ${i + 1} / ${selectedFiles.length}`;

    const img = await loadImage(file);
    const blob = await convertToWebP(img, quality, maxWidth);
    const webpName = file.name.replace(/\.[^.]+$/, ".webp");
    const url = URL.createObjectURL(blob);

    const result = {
      name: webpName,
      originalSize: file.size,
      convertedSize: blob.size,
      url,
      thumbUrl: url,
    };

    converted.push(result);
    appendResultCard(result);
  }

  progress.hidden = true;
  results.hidden = false;
  convertButton.disabled = false;
}

convertButton.addEventListener("click", convertAll);
```

- [ ] **Step 3: ブラウザでコンソール確認**

この時点では `appendResultCard` が未定義なのでエラーになる。コンソールで `convertAll` の直前までが問題なく読み込まれていることを確認:
- コンソールに `loadImage` と `convertToWebP` が定義されている（`typeof loadImage` → `"function"`）

- [ ] **Step 4: コミット**

```bash
git add script.js
git commit -m "feat: Canvas APIによるWebP変換ロジックを実装"
```

---

### Task 5: 結果表示

**Files:**
- Modify: `script.js`

- [ ] **Step 1: script.jsに追記 — ファイルサイズのフォーマット関数**

```javascript
function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
```

- [ ] **Step 2: script.jsに追記 — 結果カードのDOM生成**

```javascript
function appendResultCard(result) {
  const reduction = (
    ((result.originalSize - result.convertedSize) / result.originalSize) *
    100
  ).toFixed(1);
  const isIncrease = result.convertedSize >= result.originalSize;

  const card = document.createElement("div");
  card.className = "result-card";
  card.innerHTML = `
    <img class="result-card__thumb" src="${result.thumbUrl}" alt="${result.name}">
    <div class="result-card__info">
      <div class="result-card__name">${result.name}</div>
      <div class="result-card__size">${formatSize(result.originalSize)} → ${formatSize(result.convertedSize)}</div>
      <div class="result-card__reduction ${isIncrease ? "is-increase" : ""}">
        ${isIncrease ? "+" : "-"}${Math.abs(reduction)}% ${isIncrease ? "増加" : "削減"}
      </div>
    </div>
    <button class="result-card__download" data-url="${result.url}" data-name="${result.name}">
      ダウンロード
    </button>
  `;
  resultsList.appendChild(card);
}
```

- [ ] **Step 3: ブラウザで動作確認**

画像を選択して「変換する」をクリック。以下を確認:
- プログレスバーが進行する
- 変換後に結果カードが表示される
- サムネイル、ファイル名、サイズ比較、削減率が正しく表示されている
- PNGを入れた場合に大幅な削減率が出る

- [ ] **Step 4: コミット**

```bash
git add script.js
git commit -m "feat: 変換結果の表示（サムネ・サイズ比較・削減率）を実装"
```

---

### Task 6: ダウンロード機能

**Files:**
- Modify: `script.js`

- [ ] **Step 1: script.jsに追記 — 個別ダウンロード**

```javascript
function downloadFile(url, name) {
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
}

resultsList.addEventListener("click", (e) => {
  const button = e.target.closest(".result-card__download");
  if (!button) return;
  downloadFile(button.dataset.url, button.dataset.name);
});
```

- [ ] **Step 2: script.jsに追記 — 一括ダウンロード**

```javascript
downloadAllButton.addEventListener("click", () => {
  const buttons = resultsList.querySelectorAll(".result-card__download");
  buttons.forEach((button, i) => {
    setTimeout(() => {
      downloadFile(button.dataset.url, button.dataset.name);
    }, i * 200);
  });
});
```

`setTimeout` で200msずつずらすのは、ブラウザが連続ダウンロードをブロックする場合があるため。

- [ ] **Step 3: ブラウザで動作確認**

以下を確認:
- 個別の「ダウンロード」ボタンでWebPファイルがダウンロードされる
- ダウンロードされたファイル名が `元ファイル名.webp` になっている
- 「すべてダウンロード」で複数ファイルが順次ダウンロードされる
- ダウンロードされたWebPファイルを画像ビューアで開いて正常に表示される

- [ ] **Step 4: コミット**

```bash
git add script.js
git commit -m "feat: 個別・一括ダウンロード機能を実装"
```

---

### Task 7: 仕上げ（UXの磨き込み）

**Files:**
- Modify: `script.js`
- Modify: `style.css`

- [ ] **Step 1: script.jsに追記 — 再変換時のクリーンアップ**

`convertAll` 関数の先頭（`convertButton.disabled = true;` の直後）で、前回の結果のObject URLを解放する処理を追加:

```javascript
// convertAll関数の先頭に追加（convertButton.disabled = true; の直後）
resultsList.querySelectorAll(".result-card__download").forEach((button) => {
  URL.revokeObjectURL(button.dataset.url);
});
```

- [ ] **Step 2: script.jsに追記 — ドロップエリアのクリック領域修正**

ドロップエリア全体をクリックしたときにファイル選択が開くが、ラベル（`drop-area__button`）クリック時は `for="fileInput"` で既に動くので二重起動を防ぐ。現在のコードで対応済み（`if (e.target.closest(".drop-area__button")) return;`）。

確認のみ。追加作業なし。

- [ ] **Step 3: style.cssに追記 — ドロップエリアのファイル選択済み状態**

`style.css` の `.drop-area` セクションの後に追記:

```css
.drop-area.has-files {
  border-style: solid;
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}
```

- [ ] **Step 4: script.jsの `handleFiles` 関数を修正 — has-filesクラスを付与**

`handleFiles` 関数内の `dropArea.querySelector(...)` の行の直後に追加:

```javascript
// handleFiles内、テキスト変更の直後に追加
dropArea.classList.add("has-files");
```

- [ ] **Step 5: ブラウザで最終確認**

全機能を通しで確認:
1. ドラッグ&ドロップで3枚以上の画像を投入 → 「○枚の画像を選択中」表示、ドロップエリアの見た目が変わる
2. 画質を60に変更、リサイズ幅に1200を入力
3. 「変換する」クリック → プログレスバーが進行
4. 結果リストにサムネ・サイズ比較・削減率が表示される
5. 個別ダウンロードが動く
6. 「すべてダウンロード」が動く
7. 設定を変えて再度「変換する」→ 前の結果がクリアされ新しい結果が出る
8. レスポンシブ: 画面幅を600px以下に縮めて設定パネルが縦並びになる

- [ ] **Step 6: コミット**

```bash
git add script.js style.css
git commit -m "fix: UX改善（メモリ解放・ファイル選択済み状態の表示）"
```

---

## セルフレビュー

**Spec coverage:**
- ✅ 入力: JPG/PNG/GIF/BMP、D&D + ボタン、複数一括 → Task 1, 3
- ✅ 変換: Canvas API → WebP → Task 4
- ✅ 画質スライダー（デフォルト80）→ Task 1 (HTML), 3 (JS)
- ✅ リサイズ幅指定 → Task 1 (HTML), 4 (JS)
- ✅ プレビュー → Task 5
- ✅ サイズ比較・削減率 → Task 5
- ✅ 個別ダウンロード → Task 6
- ✅ 一括ダウンロード → Task 6
- ✅ プログレス表示 → Task 4
- ✅ モダンSaaS風デザイン → Task 2
- ✅ 3ファイル構成 → 全Task通じて index.html / style.css / script.js のみ

**Placeholder scan:** なし ✓
**Type consistency:** 関数名・変数名・クラス名が全Task間で一致 ✓
**Scope check:** 7タスクで1アプリ完成。単一実装計画で十分 ✓
