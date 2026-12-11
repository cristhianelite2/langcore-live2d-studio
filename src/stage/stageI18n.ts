import type { PackLocale } from '../characters/types';

export interface StageCopy {
  castButton: string;
  castTitle: string;
  castHint: string;
  mainBadge: string;
  follow: string;
  hold: string;
  mirror: string;
  toFront: string;
  toBack: string;
  remove: string;
  solo: string;
  linkAll: string;
  arrange: string;
  add: string;
  castFull: string;
  posX: string;
  posY: string;
  size: string;
  close: string;
  guestLoadFailed: string;
}

export const STAGE_COPY: Record<PackLocale, StageCopy> = {
  es: {
    castButton: 'Elenco',
    castTitle: 'Personajes en escena',
    castHint:
      'Los personajes vinculados se mueven juntos con las expresiones, el cursor, el seguimiento facial y la voz. Los desvinculados mantienen su pose.',
    mainBadge: 'Principal',
    follow: 'Vinculado a los controles',
    hold: 'Manteniendo pose',
    mirror: 'Movimiento en espejo',
    toFront: 'Traer al frente',
    toBack: 'Enviar atrás',
    remove: 'Quitar de la escena',
    solo: 'Controlar solo este',
    linkAll: 'Controlar todos juntos',
    arrange: 'Ordenar automáticamente',
    add: 'Agregar personaje',
    castFull: 'Hasta {n} personajes en escena',
    posX: 'Izquierda / derecha',
    posY: 'Arriba / abajo',
    size: 'Tamaño',
    close: 'Cerrar',
    guestLoadFailed: 'No se pudo cargar el personaje invitado: {msg}',
  },
  'zh-CN': {
    castButton: '同台',
    castTitle: '同台角色',
    castHint: '「跟随」的角色会被表情、鼠标、面捕和语音同时驱动；取消跟随的角色保持当前姿势。',
    mainBadge: '主角',
    follow: '跟随控制',
    hold: '保持姿势',
    mirror: '镜像动作',
    toFront: '移到前面',
    toBack: '移到后面',
    remove: '移出舞台',
    solo: '只控制这个',
    linkAll: '全部同时控制',
    arrange: '自动排开',
    add: '添加角色',
    castFull: '最多 {n} 个角色同台',
    posX: '左右',
    posY: '上下',
    size: '大小',
    close: '关闭',
    guestLoadFailed: '同台角色加载失败：{msg}',
  },
  'zh-TW': {
    castButton: '同台',
    castTitle: '同台角色',
    castHint: '「跟隨」的角色會被表情、滑鼠、臉部追蹤和語音同時驅動；取消跟隨的角色保持目前姿勢。',
    mainBadge: '主角',
    follow: '跟隨控制',
    hold: '保持姿勢',
    mirror: '鏡像動作',
    toFront: '移到前面',
    toBack: '移到後面',
    remove: '移出舞台',
    solo: '只控制這個',
    linkAll: '全部同時控制',
    arrange: '自動排開',
    add: '新增角色',
    castFull: '最多 {n} 個角色同台',
    posX: '左右',
    posY: '上下',
    size: '大小',
    close: '關閉',
    guestLoadFailed: '同台角色載入失敗：{msg}',
  },
  en: {
    castButton: 'Cast',
    castTitle: 'Cast on stage',
    castHint:
      'Linked characters are driven together by expressions, cursor, face tracking and speech. Unlinked ones hold their pose.',
    mainBadge: 'Main',
    follow: 'Linked to controls',
    hold: 'Holding pose',
    mirror: 'Mirror motion',
    toFront: 'Bring to front',
    toBack: 'Send to back',
    remove: 'Remove from stage',
    solo: 'Control only this one',
    linkAll: 'Control all together',
    arrange: 'Auto arrange',
    add: 'Add character',
    castFull: 'Up to {n} characters on stage',
    posX: 'Left / right',
    posY: 'Up / down',
    size: 'Size',
    close: 'Close',
    guestLoadFailed: 'Could not load the cast character: {msg}',
  },
  ja: {
    castButton: '共演',
    castTitle: '共演キャラクター',
    castHint:
      '「連動」中のキャラクターは表情・カーソル・フェイストラッキング・音声で同時に動きます。連動を外すと今のポーズを保ちます。',
    mainBadge: 'メイン',
    follow: '操作に連動',
    hold: 'ポーズを保持',
    mirror: '動きを左右反転',
    toFront: '前面へ',
    toBack: '背面へ',
    remove: 'ステージから外す',
    solo: 'このキャラだけ操作',
    linkAll: '全員を同時に操作',
    arrange: '自動で並べる',
    add: 'キャラクターを追加',
    castFull: '同時に出せるのは {n} 人まで',
    posX: '左右',
    posY: '上下',
    size: 'サイズ',
    close: '閉じる',
    guestLoadFailed: '共演キャラクターを読み込めませんでした：{msg}',
  },
  ko: {
    castButton: '합동',
    castTitle: '합동 캐릭터',
    castHint:
      '「연동」된 캐릭터는 표정, 커서, 얼굴 추적, 음성으로 동시에 움직입니다. 연동을 끄면 현재 포즈를 유지합니다.',
    mainBadge: '메인',
    follow: '조작에 연동',
    hold: '포즈 유지',
    mirror: '동작 좌우 반전',
    toFront: '앞으로',
    toBack: '뒤로',
    remove: '무대에서 빼기',
    solo: '이 캐릭터만 조작',
    linkAll: '모두 동시에 조작',
    arrange: '자동 정렬',
    add: '캐릭터 추가',
    castFull: '무대에는 최대 {n}명까지',
    posX: '좌우',
    posY: '상하',
    size: '크기',
    close: '닫기',
    guestLoadFailed: '합동 캐릭터를 불러오지 못했습니다: {msg}',
  },
};
