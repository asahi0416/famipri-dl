# ファミプリ画像一括ダウンローダー (Famipri Bulk Downloader)

ファミプリ（`famipri.jp`）のアルバムページ内にあるサムネイル画像URLから高解像度のオリジナル画像URLを検出し、まとめてダウンロード・ZIP保存できるツールです。

---

## 🌐 GitHub Pages / Vercel での公開方法（完全無料・おすすめ）

このリポジトリをGitHubにPushして **GitHub Pages** または **Vercel** で公開すると、**スマホのブラウザからURLを開くだけでワンタップ登録**できるようになり、さらに**プログラムが自動更新**されるようになります！

### 方法A：GitHub Pagesで公開する（最も簡単・完全無料）

1. GitHubに新しいリポジトリを作成し、このフォルダのファイルをすべてPushします：
   ```bash
   git remote add origin https://github.com/あなたのユーザー名/リポジトリ名.git
   git branch -M master
   git push -u origin master
   ```
2. GitHubのリポジトリページを開き、**「Settings」**タブをクリックします。
3. 左メニューの **「Pages」** をクリックします。
4. **「Build and deployment」** の **「Branch」** で **`master`**（または `main`）、フォルダは **`/(root)`** を選んで **「Save」** を押します。
5. 1分ほど待つと、画面上に公開URL（例: `https://あなたのユーザー名.github.io/リポジトリ名/`）が表示されます。
6. **スマホでそのURLを開くだけで、簡単にブックマークレットを登録できます！**

---

### 方法B：Vercelで公開する（超高速・完全無料）

1. [Vercel](https://vercel.com/) にログイン（GitHubアカウントでサインイン可能、クレジットカード不要）。
2. **「Add New...」** → **「Project」** を選択。
3. このリポジトリを選択して **「Deploy」** を押すだけで完了です！
4. 自動発行されるURL（例: `https://famipri-downloader.vercel.app`）をスマホで開いて利用できます。

---

## 📱 スマホでの使い方（iPhone / Android）

1. 公開したWebページ（またはローカルで開いた案内ページ）を開きます。
2. **「✨ 自動更新版（おすすめ）」** が選択された状態で **「📋 ブックマークレットコードをコピー」** をタップします。
3. **iPhone (Safari)**:
   * 画面下の共有アイコン（四角から矢印）→「ブックマークを追加」で適当な名前（例:「ファミプリ保存」）で保存。
   * ブックマーク一覧（本のマーク）→「編集」→ 今作ったブックマークのURL欄を消して、コピーしたコードを貼り付けます。
4. **Android (Chrome)**:
   * 右上の「︙」メニュー →「☆（ブックマーク）」で登録。
   * 「ブックマーク」一覧から「編集」を開き、URL欄を消してコピーしたコードを貼り付けます。
5. ファミプリのアルバムページ（`https://famipri.jp/site/MyPage/Album`）を開き、登録したブックマークを実行します。
6. 画面下に表示される **「📦 まとめてZIPで保存」** をタップすると、全高画質画像がZIPで保存されます！

---

## 💻 パソコン（PC）での使い方

1. フォルダ内の **`案内ページを開く.bat`** をダブルクリックして開きます。
2. 画面上のピンクのボタン **「📸 ファミプリ一括保存」** をブラウザのブックマークバーにドラッグ＆ドロップします。
3. ファミプリのアルバムページを開き、ブックマークを押すだけで一括保存できます。

※Chrome拡張機能として常駐させたい場合は、Chromeの `chrome://extensions/` でデベロッパーモードをONにし、`extension` フォルダを読み込んでご利用ください。

---

## 📁 ファイル構成

```
.
├── index.html               # GitHub Pages / Vercel 公開用トップページ（案内画面）
├── famipri.js               # Web配信用スクリプト本体（自動更新に対応）
├── vercel.json              # Vercelホスト用CORS設定
├── 案内ページを開く.bat     # ローカルで案内ページを開くバッチ
├── bookmarklet/             # ブックマークレット開発用ソース
│   ├── bookmarklet.js
│   ├── bookmarklet.min.js
│   └── setup.template.html
├── extension/               # PC用Chrome拡張機能
└── CHANGELOG.md             # 更新履歴
```
