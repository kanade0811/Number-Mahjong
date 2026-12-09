# 技術スタック・設計ドキュメント（Number-Mahjong）

## 1. 採用技術スタック

- **言語**: TypeScript
- **開発サーバー / ビルド**: Vite
- **UI**: 素の HTML / CSS（フレームワーク不使用）
- **テスト**: Vitest
- **牌データ**: JSON（`tiles.json`）

### 選定理由
- フレームワーク固有の知識が不要で、HTML / CSS / JS の基礎があればチーム全員が読み書きしやすい。
- ゲームロジックを画面（DOM）から切り離して純粋な TypeScript で実装できるため、将来のオンライン通信対応（Node.js + WebSocket 等）や別フレームワークへの移行が容易。

---

## 2. ディレクトリ構成

責務ごとにフォルダを明確に分離します。

```text
Number-Mahjong/
├─ docs/                 # 仕様書・設計ドキュメント
│  ├─ game-rules.md      # ゲームルール仕様書
│  └─ architecture.md    # 本ドキュメント（技術・構成）
├─ src/
│  ├─ data/              # 静的データ（tiles.json など）
│  ├─ types/             # 型定義（GameState, Action, Tile など）
│  ├─ logic/             # 純粋なゲームロジック（DOM・ブラウザAPI非依存）
│  ├─ ui/                # 画面描画・タッチ操作（4辺レイアウト、DD、回転、ピンチ）
│  └─ main.ts            # エントリーポイント（logic と ui の接続）
├─ tests/                # ゲームロジックの自動テスト（Vitest）
├─ index.html            # 画面の土台となる HTML
├─ package.json
└─ tsconfig.json
```

---

## 3. 将来の通信・引っ越しを見据えた設計方針

- **状態の JSON シリアライズ**: `GameState` はクラスインスタンスや関数を含めず、そのまま `JSON.stringify` / `JSON.parse` で保存・復元できる純粋なデータ構造にする。
- **State + Action 構造**: ゲームの進行は「現在の `GameState`」と「プレイヤーの `Action`（ツモ、打牌、鳴き宣言、承認/否決、投票など）」を入力として次の `GameState` を返す形で実装する。
- **ロジックの独立性**: `src/logic/` 内では `window` や `document` などのブラウザ専用 API を一切使わない。
