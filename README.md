# WebP Converter

画像を WebP に一括変換するブラウザツールです。

![WebP Converter のスクリーンショット](./docs/screenshot.png)

**[公開ページ (GitHub Pages)](https://hoko-web.github.io/webp-converter/)**

すべての画像処理はブラウザ内で完結し、外部サーバーへは送信されません。

---

## 主な機能

- **複数画像の一括変換** — JPG / PNG / GIF / BMP をまとめて WebP に変換
- **画質調整** — スライダーで 1〜100 を指定（デフォルト 80）
- **リサイズ** — 横幅を指定して縮小（アスペクト比は自動維持）
- **変換前後のサイズ比較** — 元サイズ → 変換後サイズ + 削減率を表示
- **プレビュー** — 選択した画像・変換後の画像をサムネイルで確認
- **個別 / 一括ダウンロード** — 1 枚ずつでも、まとめてでもダウンロード可能

## プライバシー / セキュリティ

- **画像はすべてブラウザ内で処理** — Canvas API による変換のみ。`fetch` / `XHR` の実装ゼロ
- **XSS sink ゼロ** — ユーザー入力を含む箇所はすべて `textContent` または DOM API で構築
- **第三者トラッキング・アナリティクスなし**

## 使い方

1. [公開ページ](https://hoko-web.github.io/webp-converter/) を開く（またはローカルで `index.html` を開く）
2. 画像をドラッグ＆ドロップ、または「ファイルを選択」でアップロード
3. 画質スライダーを調整（70〜85 が推奨。数値が高いほど高画質・大容量）
4. リサイズが必要なら横幅を入力（例: `1200`）
5. 「変換する」をクリック
6. 結果を確認し、個別または「すべてダウンロード」で保存

## 技術スタック

- バニラ HTML / CSS / JavaScript（フレームワーク・npm 依存ゼロ）
- Canvas API で画像を WebP に変換
- ビルド不要 — `index.html` を開くだけで動作

## ファイル構成

```
webp-converter/
├── index.html      … メインページ
├── style.css       … スタイルシート（モダン SaaS 風 UI）
├── script.js       … 変換ロジック・UI 制御
├── assets/
│   ├── favicon.svg … ブラウザタブ用アイコン
│   └── ogp.png     … SNS シェア用 OGP 画像
├── docs/
│   └── screenshot.png
├── LICENSE
└── README.md
```

## ローカル開発

```bash
git clone https://github.com/Hoko-web/webp-converter.git
cd webp-converter
```

`index.html` をブラウザで直接開くだけで動作します。サーバー不要。

## ライセンス

[MIT License](./LICENSE)

## 作者

[Hoko](https://github.com/Hoko-web)
