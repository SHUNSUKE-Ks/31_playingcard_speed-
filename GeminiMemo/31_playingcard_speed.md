# スピードゲーム開発仕様書

## プロジェクト概要

トランプのスピードゲームをReact+Viteで実装。シームレスなカード操作と軽量な処理を重視した設計。

## ゲームルール

### 基本ルール

- 2人用ゲーム（プレイヤー vs CPU）
- 各プレイヤーは手札26枚を持つ
- 場の中央に2つの山札を配置
- 手札から場の山札に連続する数字のカードを素早く出していく
- 先に手札を全て出し切った方の勝利

### 詳細ルール

1. **初期配置**
    
    - 各プレイヤー：手札4枚（表向き）+ 山札22枚（裏向き）
    - 場の中央：2つの場札（最初は適当な数字）
2. **カード出しルール**
    
    - 場札の数字から±1の数字のカードのみ出せる
    - A（1）と K（13）は連続する（A→K、K→A可能）
    - スート（マーク）は関係なし
3. **ゲーム進行**
    
    - 両プレイヤー同時にカードを出す
    - 手札が減ったら山札から自動補充（常に4枚キープ）
    - 両者が出せなくなったら新しいカードを場に配置

## フォルダー構造

```
src/
├── AppScreen/
│   ├── 00_GameManager.jsx          # メインゲーム管理
│   ├── 01_Title/
│   │   └── TitleScreen.jsx         # タイトル画面
│   ├── 02_Game/
│   │   ├── GameScreen.jsx          # ゲーム画面
│   │   ├── PlayerHand.jsx          # プレイヤー手札
│   │   ├── CpuHand.jsx            # CPU手札
│   │   ├── FieldArea.jsx          # 場のカード表示
│   │   └── GameUI.jsx             # UI要素
│   └── 03_Result/
│       └── ResultScreen.jsx        # 結果画面
├── components/
│   ├── Card.jsx                    # カードコンポーネント
│   └── CardAnimation.jsx          # カードアニメーション
├── hooks/
│   ├── useGameState.js            # ゲーム状態管理
│   ├── useCardAnimation.js        # アニメーション管理
│   └── useCpuAI.js               # CPU思考ロジック
├── utils/
│   ├── cardUtils.js               # カード操作ユーティリティ
│   ├── gameLogic.js              # ゲームロジック
│   └── animationUtils.js         # アニメーション補助
└── data/
    ├── gameConfig.json           # ゲーム設定
    └── cardData.json            # カードデータ
```

## データ構造設計

### gameConfig.json

```json
{
  "animation": {
    "cardMoveDuration": 300,
    "cardFlipDuration": 200,
    "victoryEffectDuration": 1000
  },
  "game": {
    "initialHandSize": 4,
    "deckSize": 26,
    "cpuThinkTime": 500
  },
  "ui": {
    "cardWidth": 60,
    "cardHeight": 84,
    "fieldSpacing": 20
  }
}
```

### cardData.json

```json
{
  "suits": ["♠", "♥", "♦", "♣"],
  "ranks": [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
  "rankLabels": {
    "1": "A", "11": "J", "12": "Q", "13": "K"
  },
  "colors": {
    "♠": "black", "♣": "black",
    "♥": "red", "♦": "red"
  }
}
```

## カード状態定義

### 基本カードオブジェクト

```javascript
const cardStructure = {
  // 基本情報
  id: 'unique_card_id',        // ユニークID（例: 'spade_1', 'heart_king'）
  suit: '♠',                   // スート（♠, ♥, ♦, ♣）
  rank: 1,                     // ランク（1-13: A,2-10,J,Q,K）
  color: 'black',              // 色（'red' | 'black'）
  
  // 表示情報
  displayRank: 'A',            // 表示用ランク（A, 2-10, J, Q, K）
  isVisible: true,             // 表面/裏面（true: 表, false: 裏）
  
  // 位置・状態情報
  position: {
    x: 0,                      // X座標
    y: 0,                      // Y座標
    z: 0                       // Z-index（重なり順）
  },
  
  // ゲーム状態
  location: 'playerHand',      // カード所在地
  canPlay: false,              // 出せるカードかどうか
  isSelected: false,           // 選択状態
  
  // アニメーション状態
  isAnimating: false,          // アニメーション中フラグ
  animationType: null,         // アニメーション種類
  animationProgress: 0         // アニメーション進行度（0-1）
};
```

### カード位置状態

```javascript
const cardLocations = {
  // プレイヤー関連
  'playerHand': 'プレイヤー手札',
  'playerDeck': 'プレイヤー山札',
  
  // CPU関連
  'cpuHand': 'CPU手札',
  'cpuDeck': 'CPU山札',
  
  // 場関連
  'fieldLeft': '場の左カード',
  'fieldRight': '場の右カード',
  
  // 一時状態
  'moving': '移動中',
  'discarded': '捨て札',
  'hidden': '非表示'
};
```

### 位置座標マッピング

```javascript
const positionMap = {
  // プレイヤーエリア（画面下部）
  playerHand: {
    0: { x: -90, y: 200, z: 1 },  // 手札1枚目
    1: { x: -30, y: 200, z: 2 },  // 手札2枚目
    2: { x: 30, y: 200, z: 3 },   // 手札3枚目
    3: { x: 90, y: 200, z: 4 }    // 手札4枚目
  },
  
  // CPUエリア（画面上部）
  cpuHand: {
    0: { x: -90, y: -200, z: 1 },
    1: { x: -30, y: -200, z: 2 },
    2: { x: 30, y: -200, z: 3 },
    3: { x: 90, y: -200, z: 4 }
  },
  
  // 場エリア（画面中央）
  fieldLeft: { x: -40, y: 0, z: 10 },
  fieldRight: { x: 40, y: 0, z: 10 },
  
  // 山札エリア
  playerDeck: { x: -150, y: 200, z: 0 },
  cpuDeck: { x: -150, y: -200, z: 0 }
};
```

## 状態管理（useReducer）

### ゲーム状態構造

```javascript
const initialGameState = {
  phase: 'title', // 'title' | 'game' | 'result'
  playerHand: [],
  playerDeck: [],
  cpuHand: [],
  cpuDeck: [],
  fieldCards: [], // [leftCard, rightCard]
  isGameActive: false,
  winner: null,
  animatingCards: []
};
```

### アクション定義

```javascript
const gameActions = {
  START_GAME: 'START_GAME',
  PLAY_CARD: 'PLAY_CARD',
  CPU_PLAY: 'CPU_PLAY',
  REFILL_HAND: 'REFILL_HAND',
  CHECK_WIN: 'CHECK_WIN',
  END_GAME: 'END_GAME',
  RESET_GAME: 'RESET_GAME',
  START_ANIMATION: 'START_ANIMATION',
  END_ANIMATION: 'END_ANIMATION'
};
```

## アニメーション設計

### アニメーション種類

```javascript
const animationTypes = {
  'slideToCenter': {
    description: '手札から場への移動',
    duration: 250,
    easing: 'ease-out'
  },
  
  'slideAndFlip': {
    description: '山札から手札（裏→表）',
    duration: 300,
    easing: 'ease-in-out'
  },
  
  'victory': {
    description: '勝利時のカード散布',
    duration: 1000,
    easing: 'ease-out'
  },
  
  'highlight': {
    description: 'プレイ可能カードの強調',
    duration: 500,
    easing: 'ease-in-out',
    loop: true
  }
};
```

## UI/UX設計

### レイアウト構成

```
┌─────────────────────────┐
│     CPU Hand (4枚)      │
├─────────────────────────┤
│   Field Area (2枚)      │
├─────────────────────────┤
│   Player Hand (4枚)     │
└─────────────────────────┘
```

### 最適化ポイント

1. **軽量レンダリング**
    
    - カードコンポーネントのメモ化
    - 不要な再レンダリング防止
    - アニメーション中の状態更新最小化
2. **シームレス操作**
    
    - タッチ/クリック即座反応
    - アニメーション中も操作可能
    - 連続カード出し対応
3. **処理軽量化**
    
    - DOM操作最小限
    - CSS Transformベースアニメーション
    - 仮想化不要（カード枚数限定）

## 技術要件

- **フレームワーク**: React + Vite
- **状態管理**: useReducer + Context API
- **スタイリング**: Tailwind CSS
- **アニメーション**: CSS Transform + Transition
- **TypeScript**: 使用しない（JavaScript）

## 目標

シームレスな場からカードを出して、判定から演出の最適解を作る。処理を軽く実現する。