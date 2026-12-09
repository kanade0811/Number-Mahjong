/** 牌マスタデータ（tiles.json の1件分） */
export interface TileDefinition {
  id: string;
  label: string;
  copies: number;
}

/** 盤面・手牌で扱う1枚の牌インスタンス（JSON保存・復元対応） */
export interface TileInstance {
  /** 136枚それぞれを区別する一意なID */
  uid: string;
  /** 牌の種類ID（例: "num_6", "num_9"） */
  defId: string;
  /** 表示文字 */
  label: string;
  /** 表示上の回転角度（0 | 90 | 180 | 270） */
  rotation: 0 | 90 | 180 | 270;
}
