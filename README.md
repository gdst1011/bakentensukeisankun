# 馬券点数計算くん

競馬の馬券点数を計算するWebアプリです。

## 開発環境のセットアップ

```bash
npm install
npm run dev
```

ブラウザで http://localhost:5173 を開いてください。

## Vercelへのデプロイ手順

1. このフォルダをGitHubにpushする
2. https://vercel.com にGitHubアカウントでログイン
3. 「New Project」→ リポジトリを選択 → 「Deploy」

設定はそのままで動きます（Viteを自動検出してくれます）。

## iPhoneのホーム画面に追加する方法

1. SafariでデプロイされたURLを開く
2. 下の共有ボタン（四角から矢印が出ているアイコン）をタップ
3. 「ホーム画面に追加」を選択

アプリっぽく全画面で使えるようになります。

## 技術スタック

- React 18
- Vite 5
- localStorage（馬券データの永続化）
