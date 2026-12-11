import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Download, Eraser, Pencil, SquareDashedMousePointer, Trash2, Undo2, X } from 'lucide-react';
import type { Locale } from '../i18n/translations';
import { PARAM_DEFINITIONS, type Live2DPartMeta, type ParamValues, type RigManifest } from '../types/live2d';

/**
 * Region feedback: drag boxes over the stage, write what is wrong with each spot,
 * then hand the whole batch to an AI assistant in one go. One click puts both the
 * text and a single contact sheet (every crop, numbered, with its note) on the clipboard.
 *
 * Boxes are stored in model-canvas pixels, so they stay glued to the model while zooming.
 */

interface ViewState {
  zoom: number;
  panX: number;
  panY: number;
}

interface ModelRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface HitPart {
  part: Live2DPartMeta;
  /** Share of the box painted by this part (0..1). */
  boxShare: number;
}

interface Shot {
  canvas: HTMLCanvasElement;
  /** Where the red box sits inside the crop, in crop pixels. */
  boxX: number;
  boxY: number;
  /** The model-canvas area the crop covers, so pen strokes can be mapped onto it. */
  model: ModelRect;
}

/** One red-pen stroke, as points in model-canvas pixels. */
type Stroke = Array<[number, number]>;

interface Note {
  id: number;
  box: ModelRect;
  comment: string;
  excluded: string[];
  /** Red-pen marks that point at the exact problem inside the box. */
  strokes: Stroke[];
  hits: HitPart[];
  shot: Shot | null;
  thumb: string | null;
  /** Pose and zoom at the moment the box was drawn. */
  params: ParamValues;
  zoom: number;
}

interface RegionFeedbackProps {
  active: boolean;
  onClose: () => void;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  manifest: RigManifest | null;
  view: ViewState;
  getParams: () => ParamValues;
  characterName: string;
  locale: Locale;
  onToast: (message: string) => void;
  /** Lets the toolbar button show how many regions are waiting. */
  onCountChange?: (count: number) => void;
}

interface FeedbackCopy {
  button: string;
  hint: string;
  hintMore: string;
  title: (count: number) => string;
  region: (r: ModelRect) => string;
  parts: string;
  noParts: string;
  placeholder: string;
  emptyRow: string;
  copyAll: (count: number) => string;
  copyImage: string;
  download: string;
  clear: string;
  remove: string;
  close: string;
  copied: (count: number) => string;
  copiedTextOnly: string;
  imageCopied: string;
  failed: string;
  needComment: (index: number) => string;
  pasteTip: string;
}

export const REGION_FEEDBACK_COPY: Record<Locale, FeedbackCopy> = {
  'zh-CN': {
    button: '框选提意见',
    hint: '在模型上拖一个框，圈出有问题的地方（滚轮缩放，Esc 退出）',
    hintMore: '继续拖框再加一处 · 点已有的框切换 · 滚轮缩放',
    title: (n) => `修改意见 · 共 ${n} 处`,
    region: (r) => `画布 x ${r.x} · y ${r.y} · ${r.w}×${r.h}`,
    parts: '涉及部件（点一下可以去掉）',
    noParts: '框里没有部件',
    placeholder: '这里哪儿不对、想改成什么样。例如：刘海转头时整片平移，应该近侧展开、远侧压缩。',
    emptyRow: '还没写意见',
    copyAll: (n) => (n > 1 ? `复制 ${n} 处给 AI` : '复制给 AI'),
    copyImage: '只复制图片',
    download: '下载图片',
    clear: '清空全部',
    remove: '删掉这一处',
    close: '关闭',
    copied: (n) => `${n} 处意见已复制（文字和图一起），粘贴给你的 AI`,
    copiedTextOnly: '只复制到了文字，图片请点下载',
    imageCopied: '图片已复制，里面带着全部意见',
    failed: '复制失败',
    needComment: (i) => `第 ${i} 处还没写意见`,
    pasteTip: '文字和图一次复制好，粘贴一下就行。有的输入框只收其中一样，图里已经写全了每处的意见和部件。',
  },
  'zh-TW': {
    button: '框選提意見',
    hint: '在模型上拖一個框，圈出有問題的地方（滾輪縮放，Esc 退出）',
    hintMore: '繼續拖框再加一處 · 點已有的框切換 · 滾輪縮放',
    title: (n) => `修改意見 · 共 ${n} 處`,
    region: (r) => `畫布 x ${r.x} · y ${r.y} · ${r.w}×${r.h}`,
    parts: '涉及部件（點一下可以去掉）',
    noParts: '框裡沒有部件',
    placeholder: '這裡哪裡不對、想改成什麼樣。例如：瀏海轉頭時整片平移，應該近側展開、遠側壓縮。',
    emptyRow: '還沒寫意見',
    copyAll: (n) => (n > 1 ? `複製 ${n} 處給 AI` : '複製給 AI'),
    copyImage: '只複製圖片',
    download: '下載圖片',
    clear: '清空全部',
    remove: '刪掉這一處',
    close: '關閉',
    copied: (n) => `${n} 處意見已複製（文字和圖一起），貼給你的 AI`,
    copiedTextOnly: '只複製到了文字，圖片請點下載',
    imageCopied: '圖片已複製，裡面帶著全部意見',
    failed: '複製失敗',
    needComment: (i) => `第 ${i} 處還沒寫意見`,
    pasteTip: '文字和圖一次複製好，貼一下就行。有的輸入框只收其中一樣，圖裡已經寫全了每處的意見和部件。',
  },
  es: {
    button: 'Señalar zona',
    hint: 'Arrastra un recuadro sobre la parte que se ve mal (rueda para zoom, Esc para salir)',
    hintMore: 'Arrastra otra vez para añadir otro · clic en un recuadro para cambiar · rueda para zoom',
    title: (n) => `Comentarios · ${n} zona${n === 1 ? '' : 's'}`,
    region: (r) => `lienzo x ${r.x} · y ${r.y} · ${r.w}×${r.h}`,
    parts: 'Partes incluidas (clic para quitar una)',
    noParts: 'No hay partes dentro del recuadro',
    placeholder: 'Qué está mal aquí y cómo debería verse.',
    emptyRow: 'Sin nota todavía',
    copyAll: (n) => (n > 1 ? `Copiar ${n} para la IA` : 'Copiar para la IA'),
    copyImage: 'Copiar solo la imagen',
    download: 'Descargar imagen',
    clear: 'Borrar todo',
    remove: 'Quitar esta zona',
    close: 'Cerrar',
    copied: (n) => `${n} nota${n === 1 ? '' : 's'} copiada${n === 1 ? '' : 's'} (texto e imagen). Pégalas en tu IA`,
    copiedTextOnly: 'Solo se copió el texto. Usa Descargar para la imagen',
    imageCopied: 'Imagen copiada. Incluye todas las notas',
    failed: 'No se pudo copiar',
    needComment: (i) => `La zona ${i} todavía no tiene nota`,
    pasteTip: 'El texto y la imagen se copian juntos, así que basta con pegar una vez. Algunos campos solo conservan uno de los dos; la imagen incluye todas las notas y partes.',
  },
  en: {
    button: 'Box feedback',
    hint: 'Drag a box over the part that looks wrong (wheel to zoom, Esc to exit)',
    hintMore: 'Drag again to add another · click a box to switch · wheel to zoom',
    title: (n) => `Feedback · ${n} region${n === 1 ? '' : 's'}`,
    region: (r) => `canvas x ${r.x} · y ${r.y} · ${r.w}×${r.h}`,
    parts: 'Parts involved (click to drop one)',
    noParts: 'No parts inside the box',
    placeholder: 'What is wrong here and what it should look like instead.',
    emptyRow: 'No note yet',
    copyAll: (n) => (n > 1 ? `Copy ${n} for AI` : 'Copy for AI'),
    copyImage: 'Copy image only',
    download: 'Download image',
    clear: 'Clear all',
    remove: 'Remove this region',
    close: 'Close',
    copied: (n) => `${n} note${n === 1 ? '' : 's'} copied (text and image). Paste to your AI`,
    copiedTextOnly: 'Only the text was copied. Use download for the image',
    imageCopied: 'Image copied. It carries every note',
    failed: 'Copy failed',
    needComment: (i) => `Region ${i} has no note yet`,
    pasteTip: 'Text and image are copied together, so one paste is enough. Some inputs keep only one of them; the image spells out every note and part.',
  },
  ja: {
    button: '範囲フィードバック',
    hint: '気になる部分をドラッグで囲んでください（ホイールで拡大、Esc で終了）',
    hintMore: 'もう一度ドラッグで追加 · 枠をクリックで切替 · ホイールで拡大',
    title: (n) => `修正コメント · ${n} か所`,
    region: (r) => `キャンバス x ${r.x} · y ${r.y} · ${r.w}×${r.h}`,
    parts: '関係するパーツ（クリックで除外）',
    noParts: '範囲内にパーツがありません',
    placeholder: 'どこがおかしいか、どう直したいかを書いてください。',
    emptyRow: 'コメント未記入',
    copyAll: (n) => (n > 1 ? `${n} か所を AI 用にコピー` : 'AI 用にコピー'),
    copyImage: '画像だけコピー',
    download: '画像を保存',
    clear: 'すべて消去',
    remove: 'この範囲を削除',
    close: '閉じる',
    copied: (n) => `${n} か所をコピーしました（文章と画像）。AI に貼り付けてください`,
    copiedTextOnly: '文章だけコピーされました。画像は保存してください',
    imageCopied: '画像をコピーしました。全コメント入りです',
    failed: 'コピーに失敗しました',
    needComment: (i) => `${i} か所目のコメントが未記入です`,
    pasteTip: '文章と画像を同時にコピーするので、貼り付けは一回で済みます。片方しか受け取らない入力欄でも、画像に全コメントとパーツが書いてあります。',
  },
  ko: {
    button: '영역 피드백',
    hint: '문제가 있는 부분을 드래그해서 선택하세요 (휠로 확대, Esc 종료)',
    hintMore: '다시 드래그하면 추가 · 상자를 클릭해 전환 · 휠로 확대',
    title: (n) => `수정 의견 · ${n}곳`,
    region: (r) => `캔버스 x ${r.x} · y ${r.y} · ${r.w}×${r.h}`,
    parts: '관련 파츠 (클릭하면 제외)',
    noParts: '영역 안에 파츠가 없습니다',
    placeholder: '어디가 이상한지, 어떻게 바꾸고 싶은지 적어 주세요.',
    emptyRow: '의견 없음',
    copyAll: (n) => (n > 1 ? `${n}곳 AI용으로 복사` : 'AI용으로 복사'),
    copyImage: '이미지만 복사',
    download: '이미지 저장',
    clear: '모두 지우기',
    remove: '이 영역 삭제',
    close: '닫기',
    copied: (n) => `${n}곳을 복사했습니다 (글과 이미지). AI에 붙여 넣으세요`,
    copiedTextOnly: '글만 복사되었습니다. 이미지는 저장해 주세요',
    imageCopied: '이미지를 복사했습니다. 모든 의견이 들어 있습니다',
    failed: '복사에 실패했습니다',
    needComment: (i) => `${i}번 영역에 의견이 없습니다`,
    pasteTip: '글과 이미지를 함께 복사하므로 한 번만 붙여 넣으면 됩니다. 한쪽만 받는 입력창도 있어서, 이미지 안에 모든 의견과 파츠를 적어 두었습니다.',
  },
};

interface SidebarCopy {
  empty: string;
  save: string;
  toolBox: string;
  toolPen: string;
  penHint: (index: number) => string;
  penTip: string;
  penNeedBox: string;
  undoStroke: string;
  clearStrokes: string;
}

const SIDEBAR_COPY: Record<Locale, SidebarCopy> = {
  'zh-CN': {
    empty: '还没有框选。在模型上拖一个框，这里会列出你圈过的每一处。',
    save: '保存图片',
    toolBox: '框选',
    toolPen: '红笔',
    penHint: (i) => `红笔：在第 ${i} 处上圈出具体的问题点`,
    penTip: '直接在这张图上画，圈出具体问题点',
    penNeedBox: '先框一处，再用红笔圈',
    undoStroke: '撤销一笔',
    clearStrokes: '擦掉全部笔迹',
  },
  'zh-TW': {
    empty: '還沒有框選。在模型上拖一個框，這裡會列出你圈過的每一處。',
    save: '儲存圖片',
    toolBox: '框選',
    toolPen: '紅筆',
    penHint: (i) => `紅筆：在第 ${i} 處上圈出具體的問題點`,
    penTip: '直接在這張圖上畫，圈出具體問題點',
    penNeedBox: '先框一處，再用紅筆圈',
    undoStroke: '復原一筆',
    clearStrokes: '擦掉全部筆跡',
  },
  es: {
    empty: 'Aún no hay recuadros. Arrastra un recuadro sobre el modelo y cada zona marcada aparecerá aquí.',
    save: 'Guardar imagen',
    toolBox: 'Recuadro',
    toolPen: 'Lápiz rojo',
    penHint: (i) => `Lápiz rojo: encierra el problema exacto en la zona ${i}`,
    penTip: 'Dibuja sobre esta imagen para marcar el punto exacto',
    penNeedBox: 'Primero marca una zona con un recuadro y luego usa el lápiz',
    undoStroke: 'Deshacer último trazo',
    clearStrokes: 'Borrar todos los trazos',
  },
  en: {
    empty: 'Nothing boxed yet. Drag a box on the model and every region you mark is listed here.',
    save: 'Save image',
    toolBox: 'Box',
    toolPen: 'Red pen',
    penHint: (i) => `Red pen: circle the exact problem in region ${i}`,
    penTip: 'Draw on this picture to circle the exact spot',
    penNeedBox: 'Box a region first, then use the pen',
    undoStroke: 'Undo last stroke',
    clearStrokes: 'Erase all strokes',
  },
  ja: {
    empty: 'まだ範囲がありません。モデル上をドラッグすると、囲んだ場所がここに並びます。',
    save: '画像を保存',
    toolBox: '範囲',
    toolPen: '赤ペン',
    penHint: (i) => `赤ペン：${i} か所目の問題箇所を囲んでください`,
    penTip: 'この画像に直接描いて、問題箇所を囲めます',
    penNeedBox: '先に範囲を囲んでから赤ペンを使ってください',
    undoStroke: '一筆戻す',
    clearStrokes: '線をすべて消す',
  },
  ko: {
    empty: '아직 선택한 영역이 없습니다. 모델 위를 드래그하면 여기에 목록으로 표시됩니다.',
    save: '이미지 저장',
    toolBox: '영역',
    toolPen: '빨간 펜',
    penHint: (i) => `빨간 펜: ${i}번 영역에서 문제 지점을 표시하세요`,
    penTip: '이 이미지 위에 직접 그려 문제 지점을 표시하세요',
    penNeedBox: '먼저 영역을 선택한 뒤 펜을 사용하세요',
    undoStroke: '한 획 취소',
    clearStrokes: '펜 자국 모두 지우기',
  },
};

const PANEL_WIDTH = 330;
const MIN_BOX_PX = 6;
const RED = '#ff2d2d';

function isZh(locale: Locale): boolean {
  return locale === 'zh-CN' || locale === 'zh-TW';
}

/** Same fit as the vertex shader: the model canvas is letterboxed into the viewport. */
function fitScale(manifest: RigManifest, rect: DOMRect): [number, number] {
  const modelAspect = manifest.canvasWidth / manifest.canvasHeight;
  const viewAspect = rect.width / rect.height;
  return viewAspect > modelAspect ? [modelAspect / viewAspect, 1] : [1, viewAspect / modelAspect];
}

function clientToModel(
  manifest: RigManifest,
  rect: DOMRect,
  view: ViewState,
  clientX: number,
  clientY: number
): [number, number] {
  const [sx, sy] = fitScale(manifest, rect);
  const clipX = ((clientX - rect.left) / rect.width) * 2 - 1;
  const clipY = -(((clientY - rect.top) / rect.height) * 2 - 1);
  const normX = (clipX - view.panX) / (view.zoom * sx);
  const normY = (clipY - view.panY) / (view.zoom * sy);
  return [((normX + 1) / 2) * manifest.canvasWidth, ((1 - normY) / 2) * manifest.canvasHeight];
}

function modelToClient(
  manifest: RigManifest,
  rect: DOMRect,
  view: ViewState,
  x: number,
  y: number
): [number, number] {
  const [sx, sy] = fitScale(manifest, rect);
  const normX = (x / manifest.canvasWidth) * 2 - 1;
  const normY = 1 - (y / manifest.canvasHeight) * 2;
  const clipX = normX * sx * view.zoom + view.panX;
  const clipY = normY * sy * view.zoom + view.panY;
  return [rect.left + ((clipX + 1) / 2) * rect.width, rect.top + ((1 - clipY) / 2) * rect.height];
}

function boxToClient(manifest: RigManifest, rect: DOMRect, view: ViewState, box: ModelRect): DOMRect {
  const [l, t] = modelToClient(manifest, rect, view, box.x, box.y);
  const [r, b] = modelToClient(manifest, rect, view, box.x + box.w, box.y + box.h);
  return new DOMRect(l, t, r - l, b - t);
}

/** Parts whose rest bounds overlap the box, front-most first. */
function findHitParts(manifest: RigManifest, box: ModelRect): HitPart[] {
  const boxArea = Math.max(1, box.w * box.h);
  const hits: HitPart[] = [];
  for (const part of manifest.parts) {
    if (!part.visible) continue;
    const b = part.bounds;
    const ix = Math.min(box.x + box.w, b.x + b.w) - Math.max(box.x, b.x);
    const iy = Math.min(box.y + box.h, b.y + b.h) - Math.max(box.y, b.y);
    if (ix <= 0 || iy <= 0) continue;
    hits.push({ part, boxShare: (ix * iy) / boxArea });
  }
  return hits.sort((a, b) => b.part.zIndex - a.part.zIndex);
}

const partImageCache = new Map<string, Promise<HTMLImageElement | null>>();

function loadPartImage(src: string): Promise<HTMLImageElement | null> {
  let pending = partImageCache.get(src);
  if (!pending) {
    pending = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
    partImageCache.set(src, pending);
  }
  return pending;
}

/**
 * Refine the bounds-based hits with the textures themselves: a part only counts when it
 * has opaque pixels inside the box, and boxShare becomes the share of the box it paints.
 */
async function measureHitParts(manifest: RigManifest, box: ModelRect): Promise<HitPart[]> {
  const rough = findHitParts(manifest, box);
  const SIZE = 48;
  const probe = document.createElement('canvas');
  probe.width = SIZE;
  probe.height = SIZE;
  const ctx = probe.getContext('2d', { willReadFrequently: true });
  if (!ctx) return rough;
  const refined: HitPart[] = [];
  for (const hit of rough) {
    const img = await loadPartImage(hit.part.src);
    if (!img || img.naturalWidth === 0) {
      refined.push(hit);
      continue;
    }
    const b = hit.part.bounds;
    const kx = img.naturalWidth / Math.max(1, b.w);
    const ky = img.naturalHeight / Math.max(1, b.h);
    const ix0 = Math.max(box.x, b.x);
    const iy0 = Math.max(box.y, b.y);
    const ix1 = Math.min(box.x + box.w, b.x + b.w);
    const iy1 = Math.min(box.y + box.h, b.y + b.h);
    ctx.clearRect(0, 0, SIZE, SIZE);
    try {
      ctx.drawImage(img, (ix0 - b.x) * kx, (iy0 - b.y) * ky, (ix1 - ix0) * kx, (iy1 - iy0) * ky, 0, 0, SIZE, SIZE);
      const data = ctx.getImageData(0, 0, SIZE, SIZE).data;
      let solid = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 24) solid++;
      const boxShare = hit.boxShare * (solid / (SIZE * SIZE));
      if (boxShare >= 0.01) refined.push({ ...hit, boxShare });
    } catch {
      refined.push(hit);
    }
  }
  return refined;
}

/** Screenshot of the box plus some surrounding context, with the box outlined in red. */
function captureRegion(
  canvas: HTMLCanvasElement,
  rect: DOMRect,
  boxClient: DOMRect,
  toModel: (clientX: number, clientY: number) => [number, number]
): Shot | null {
  if (rect.width <= 0 || rect.height <= 0 || canvas.width <= 0) return null;
  const kx = canvas.width / rect.width;
  const ky = canvas.height / rect.height;
  const padX = Math.max(24, boxClient.width * 0.3);
  const padY = Math.max(24, boxClient.height * 0.3);
  const left = Math.max(rect.left, boxClient.left - padX);
  const top = Math.max(rect.top, boxClient.top - padY);
  const right = Math.min(rect.right, boxClient.right + padX);
  const bottom = Math.min(rect.bottom, boxClient.bottom + padY);
  const sw = Math.round((right - left) * kx);
  const sh = Math.round((bottom - top) * ky);
  if (sw < 2 || sh < 2) return null;

  // Small boxes are enlarged so vision models can read them; large ones are capped.
  const longSide = Math.max(sw, sh);
  const scale = longSide < 640 ? Math.min(3, 640 / longSide) : longSide > 1200 ? 1200 / longSide : 1;
  const out = document.createElement('canvas');
  out.width = Math.max(2, Math.round(sw * scale));
  out.height = Math.max(2, Math.round(sh * scale));
  const ctx = out.getContext('2d');
  if (!ctx) return null;
  // Opaque backdrop: a transparent PNG usually turns black when pasted into a chat box.
  ctx.fillStyle = '#eef0f5';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(canvas, Math.round((left - rect.left) * kx), Math.round((top - rect.top) * ky), sw, sh, 0, 0, out.width, out.height);
  const boxX = (boxClient.left - left) * kx * scale;
  const boxY = (boxClient.top - top) * ky * scale;
  ctx.strokeStyle = RED;
  const lineWidth = Math.max(2, Math.round(out.width / 220));
  ctx.lineWidth = lineWidth;
  ctx.setLineDash([lineWidth * 4, lineWidth * 2.5]);
  ctx.strokeRect(boxX, boxY, boxClient.width * kx * scale, boxClient.height * ky * scale);
  const [mx0, my0] = toModel(left, top);
  const [mx1, my1] = toModel(right, bottom);
  return { canvas: out, boxX, boxY, model: { x: mx0, y: my0, w: Math.max(1e-3, mx1 - mx0), h: Math.max(1e-3, my1 - my0) } };
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}

interface PoseEntry {
  id: string;
  label: string;
  labelZh: string;
  shown: string;
  defaultValue: number;
  min: number;
  max: number;
}

function poseEntries(params: ParamValues): PoseEntry[] {
  const out: PoseEntry[] = [];
  for (const def of PARAM_DEFINITIONS) {
    // Breathing never rests, so it says nothing about the pose the user set up.
    if (def.readOnlyPhysics || def.id === 'ParamBreath') continue;
    const value = params[def.id];
    if (!Number.isFinite(value)) continue;
    const range = Math.max(1e-6, def.max - def.min);
    if (Math.abs(value - def.defaultValue) / range < 0.08) continue;
    out.push({
      id: def.id,
      label: def.label,
      labelZh: def.labelZh,
      shown: Math.abs(value) >= 10 ? value.toFixed(1) : value.toFixed(2),
      defaultValue: def.defaultValue,
      min: def.min,
      max: def.max,
    });
  }
  return out;
}

function keptHits(note: Note): HitPart[] {
  return note.hits.filter((h) => !note.excluded.includes(h.part.id));
}

/** Where the red pen went, as a bounding box in canvas pixels. */
function penLines(note: Note, zh: boolean): string[] {
  const pts = note.strokes.flat();
  if (!pts.length) return [];
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.round(Math.min(...xs));
  const x1 = Math.round(Math.max(...xs));
  const y0 = Math.round(Math.min(...ys));
  const y1 = Math.round(Math.max(...ys));
  return [
    zh
      ? `- 红笔圈出的具体问题点：x ${x0}~${x1}，y ${y0}~${y1}（截图里的红色实线，虚线是框选范围）。`
      : `- Exact spot marked with the red pen: x ${x0}..${x1}, y ${y0}..${y1} (solid red in the screenshot; the dashed line is the boxed region).`,
  ];
}

function buildFeedbackPrompt(input: {
  manifest: RigManifest;
  characterName: string;
  notes: Note[];
  locale: Locale;
}): string {
  const { manifest, characterName, notes, locale } = input;
  const zh = isZh(locale);
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const n = notes.length;
  const lines: string[] = [];

  if (zh) {
    lines.push(
      `# Live2D 模型修改意见：${characterName}（共 ${n} 处）`,
      '',
      `我在 LangCore Live2D Studio 的预览里框出了 ${n} 处有问题的地方，请逐处修改，只改框里的部分。`,
      '',
      `- 模型：${manifest.modelName}（\`${manifest.packId}\`），画布 ${manifest.canvasWidth}×${manifest.canvasHeight}，原点在左上角，下面的坐标都是画布像素。`,
      '- 随附一张拼图：每一处的截图里用红框标出了位置，编号和下面一一对应。如果你没有收到图，先找我要，不要凭文字猜。',
      ''
    );
    notes.forEach((note, i) => {
      const hits = keptHits(note);
      const pose = poseEntries(note.params);
      lines.push(
        `## 第 ${i + 1} 处`,
        `- 位置：x=${note.box.x}，y=${note.box.y}，宽=${note.box.w}，高=${note.box.h}；框选时预览缩放 ${Math.round(note.zoom * 100)}%。`,
        '- 涉及部件（从最上层到最下层）：'
      );
      if (hits.length) {
        for (const h of hits) {
          lines.push(
            `  - \`${h.part.id}\`（${h.part.nameZh || h.part.name}，${h.part.group}，层级 ${h.part.zIndex}）：约占红框 ${pct(h.boxShare)}`
          );
        }
      } else {
        lines.push('  - 没有匹配到部件，以截图红框为准。');
      }
      lines.push(
        pose.length
          ? `- 框选时的姿态：${pose.map((p) => `\`${p.id}\`=${p.shown}（默认 ${p.defaultValue}）`).join('；')}`
          : '- 框选时的姿态：全部为默认值。',
        ...penLines(note, true),
        `- 修改意见：${note.comment.trim()}`,
        ''
      );
    });
    lines.push(
      '## 要求',
      '1. 只改每一处红框涉及的部件，其他地方不要动。',
      '2. 如果问题的根源在别的部件上（比如被遮住的底层、贴图本身），先告诉我是哪个，再动手。',
      '3. 改完后在同样的姿态、同样的位置逐处重新截图，给我看修改前后的对比。',
      '',
      '说明：部件是按各自贴图在静止位置落进框里的不透明像素算的，没算遮挡，转头等变形之后也会有偏差，以截图为准。'
    );
    return lines.join('\n');
  }

  lines.push(
    `# Live2D model feedback: ${characterName} (${n} region${n === 1 ? '' : 's'})`,
    '',
    `I boxed ${n} spot${n === 1 ? '' : 's'} that look wrong in the LangCore Live2D Studio preview. Please fix them one by one and change only what is inside each box.`,
    '',
    `- Model: ${manifest.modelName} (\`${manifest.packId}\`), canvas ${manifest.canvasWidth}×${manifest.canvasHeight}, origin at the top left. All coordinates below are canvas pixels.`,
    '- One contact sheet comes with this text: each crop marks its spot with a red box, numbered like the sections below. If you did not receive the image, ask me for it instead of guessing from the text.',
    ''
  );
  notes.forEach((note, i) => {
    const hits = keptHits(note);
    const pose = poseEntries(note.params);
    lines.push(
      `## Region ${i + 1}`,
      `- Where: x=${note.box.x}, y=${note.box.y}, width=${note.box.w}, height=${note.box.h}; preview zoom ${Math.round(note.zoom * 100)}% when boxed.`,
      '- Parts involved (front to back):'
    );
    if (hits.length) {
      for (const h of hits) {
        lines.push(
          `  - \`${h.part.id}\` (${h.part.name}, ${h.part.group}, z ${h.part.zIndex}): paints about ${pct(h.boxShare)} of the box`
        );
      }
    } else {
      lines.push('  - No part matched. Go by the red box in the screenshot.');
    }
    lines.push(
      pose.length
        ? `- Pose when boxed: ${pose.map((p) => `\`${p.id}\`=${p.shown} (default ${p.defaultValue})`).join('; ')}`
        : '- Pose when boxed: everything at its default.',
      ...penLines(note, false),
      `- What to change: ${note.comment.trim()}`,
      ''
    );
  });
  lines.push(
    '## Rules',
    '1. Change only the parts inside each red box. Leave everything else alone.',
    '2. If the real cause is another part (a hidden lower layer, the texture itself), tell me which one before you touch it.',
    '3. When done, take new screenshots at the same pose and position for every region and show me before and after.',
    '',
    'Note: parts are matched by the opaque texture pixels that fall inside the box at rest. Occlusion is ignored and they drift once the head turns, so the screenshot wins.'
  );
  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// Contact sheet: every crop with its number, note and parts drawn into one image,
// so a single pasted picture still carries the whole batch.
// ---------------------------------------------------------------------------

const SHEET_FONT = '"Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", "Hiragino Sans", "Malgun Gothic", system-ui, sans-serif';
const CJK = '\\u2E80-\\u9FFF\\uF900-\\uFAFF\\uFF00-\\uFFEF\\u3000-\\u303F\\uAC00-\\uD7AF';
const TOKEN_RE = new RegExp(`[${CJK}]|\\s+|[^\\s${CJK}]+`, 'g');

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    const tokens = paragraph.match(TOKEN_RE) ?? [];
    let line = '';
    for (const token of tokens) {
      if (ctx.measureText(line + token).width <= maxWidth) {
        line += token;
        continue;
      }
      if (line.trim()) lines.push(line.trimEnd());
      line = '';
      let rest = token.trimStart();
      // A single token wider than the column (a long id or URL) is split by character.
      while (rest && ctx.measureText(rest).width > maxWidth) {
        let cut = rest.length - 1;
        while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > maxWidth) cut--;
        lines.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      line = rest;
    }
    lines.push(line.trimEnd());
  }
  return lines;
}

interface SheetBlock {
  font: string;
  color: string;
  lineHeight: number;
  lines: string[];
  gapAfter: number;
}

function buildContactSheet(input: {
  manifest: RigManifest;
  characterName: string;
  notes: Note[];
  locale: Locale;
}): HTMLCanvasElement | null {
  const { manifest, characterName, notes, locale } = input;
  const zh = isZh(locale);
  const WIDTH = 1200;
  const PAD = 36;
  const CROP = 440;
  const GAP = 28;
  const textX = PAD + CROP + 28;
  const textW = WIDTH - PAD - textX;

  const scratch = document.createElement('canvas').getContext('2d');
  if (!scratch) return null;
  const block = (font: string, color: string, lineHeight: number, text: string, width: number, gapAfter = 10): SheetBlock => {
    scratch.font = font;
    return { font, color, lineHeight, lines: wrapText(scratch, text, width), gapAfter };
  };
  const blockHeight = (blocks: SheetBlock[]) =>
    blocks.reduce((sum, b) => sum + b.lines.length * b.lineHeight + b.gapAfter, 0);

  const n = notes.length;
  const header: SheetBlock[] = [
    block(
      `700 30px ${SHEET_FONT}`,
      '#111827',
      42,
      zh ? `Live2D 模型修改意见：${characterName}（共 ${n} 处）` : `Live2D model feedback: ${characterName} (${n} region${n === 1 ? '' : 's'})`,
      WIDTH - PAD * 2,
      6
    ),
    block(
      `400 17px ${SHEET_FONT}`,
      '#4b5563',
      26,
      zh
        ? `模型 ${manifest.modelName}（${manifest.packId}）· 画布 ${manifest.canvasWidth}×${manifest.canvasHeight}，坐标为画布像素，原点左上 · 只改红框里的地方，改完同姿态截图对比`
        : `Model ${manifest.modelName} (${manifest.packId}) · canvas ${manifest.canvasWidth}×${manifest.canvasHeight}, canvas pixels, origin top left · change only what is inside the red boxes, then show before and after at the same pose`,
      WIDTH - PAD * 2,
      18
    ),
  ];

  const rows = notes.map((note, i) => {
    const hits = keptHits(note);
    const pose = poseEntries(note.params);
    const b = note.box;
    const blocks: SheetBlock[] = [
      block(
        `700 22px ${SHEET_FONT}`,
        '#c81e1e',
        32,
        zh
          ? `第 ${i + 1} 处 · x=${b.x} y=${b.y} 宽=${b.w} 高=${b.h}`
          : `Region ${i + 1} · x=${b.x} y=${b.y} w=${b.w} h=${b.h}`,
        textW,
        8
      ),
      block(`400 25px ${SHEET_FONT}`, '#111827', 37, note.comment.trim(), textW, 14),
      ...(note.strokes.length
        ? [
            block(
              `400 16px ${SHEET_FONT}`,
              '#c81e1e',
              24,
              zh ? '红色实线圈出的是具体问题点，虚线是框选范围' : 'Solid red marks the exact spot; the dashed line is the boxed region',
              textW,
              6
            ),
          ]
        : []),
      block(
        `400 16px ${SHEET_FONT}`,
        '#4b5563',
        24,
        `${zh ? '部件' : 'Parts'}: ${hits.length ? hits.map((h) => h.part.id).join(', ') : zh ? '未匹配，以红框为准' : 'none matched, go by the red box'}`,
        textW,
        6
      ),
      block(
        `400 16px ${SHEET_FONT}`,
        '#4b5563',
        24,
        `${zh ? '姿态' : 'Pose'}: ${pose.length ? pose.map((p) => `${p.id}=${p.shown}`).join(', ') : zh ? '默认' : 'default'} · ${zh ? '缩放' : 'zoom'} ${Math.round(note.zoom * 100)}%`,
        textW,
        0
      ),
    ];
    const shot = note.shot;
    const scale = shot ? Math.min(CROP / shot.canvas.width, CROP / shot.canvas.height) : 0;
    const cropW = shot ? Math.round(shot.canvas.width * scale) : CROP;
    const cropH = shot ? Math.round(shot.canvas.height * scale) : 120;
    return { note, blocks, scale, cropW, cropH, height: Math.max(cropH, blockHeight(blocks)) };
  });

  const headerH = blockHeight(header);
  const totalH = PAD + headerH + rows.reduce((sum, r) => sum + r.height + GAP, 0) + PAD - GAP;
  const sheet = document.createElement('canvas');
  sheet.width = WIDTH;
  sheet.height = Math.ceil(totalH);
  const ctx = sheet.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.textBaseline = 'top';

  const drawBlocks = (blocks: SheetBlock[], x: number, startY: number): number => {
    let y = startY;
    for (const b of blocks) {
      ctx.font = b.font;
      ctx.fillStyle = b.color;
      for (const line of b.lines) {
        ctx.fillText(line, x, y + (b.lineHeight - parseInt(b.font.split('px')[0].split(' ').pop() ?? '16', 10)) / 2);
        y += b.lineHeight;
      }
      y += b.gapAfter;
    }
    return y;
  };

  let y = drawBlocks(header, PAD, PAD);
  rows.forEach((row, i) => {
    ctx.fillStyle = '#eef0f5';
    ctx.fillRect(PAD, y, CROP, row.cropH);
    const shot = row.note.shot;
    const cropX = PAD + (CROP - row.cropW) / 2;
    if (shot) {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(shot.canvas, cropX, y, row.cropW, row.cropH);
      if (row.note.strokes.length) {
        const area = shot.model;
        ctx.save();
        ctx.beginPath();
        ctx.rect(cropX, y, row.cropW, row.cropH);
        ctx.clip();
        ctx.strokeStyle = RED;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const pts of row.note.strokes) {
          ctx.beginPath();
          pts.forEach((pt, pi) => {
            const px = cropX + ((pt[0] - area.x) / area.w) * row.cropW;
            const py = y + ((pt[1] - area.y) / area.h) * row.cropH;
            if (pi === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    // Number badge on the corner of the red box.
    const badge = 34;
    const bx = Math.max(PAD, Math.min(PAD + CROP - badge, cropX + (shot ? shot.boxX * row.scale : 0) - 2));
    const by = Math.max(y, Math.min(y + row.cropH - badge, y + (shot ? shot.boxY * row.scale : 0) - 2));
    ctx.fillStyle = RED;
    ctx.fillRect(bx, by, badge, badge);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 22px ${SHEET_FONT}`;
    const label = String(i + 1);
    ctx.fillText(label, bx + (badge - ctx.measureText(label).width) / 2, by + 6);

    drawBlocks(row.blocks, textX, y);
    y += row.height + GAP;
    if (i < rows.length - 1) {
      ctx.fillStyle = '#e5e7eb';
      ctx.fillRect(PAD, y - GAP / 2, WIDTH - PAD * 2, 1);
    }
  });
  return sheet;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export const RegionFeedback: React.FC<RegionFeedbackProps> = ({
  active,
  onClose,
  canvasRef,
  manifest,
  view,
  getParams,
  characterName,
  locale,
  onToast,
  onCountChange,
}) => {
  const copy = REGION_FEEDBACK_COPY[locale] ?? REGION_FEEDBACK_COPY.en;
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ startX: number; startY: number; pointerId: number } | null>(null);
  const nextIdRef = useRef(1);
  const [dragBox, setDragBox] = useState<{ l: number; t: number; r: number; b: number } | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [justCopied, setJustCopied] = useState<'all' | null>(null);
  const [hoverId, setHoverId] = useState<number | null>(null);
  const [tool, setTool] = useState<'box' | 'pen'>('box');
  const [liveStroke, setLiveStroke] = useState<{ noteId: number; points: Stroke } | null>(null);
  const strokeRef = useRef<{
    pointerId: number;
    noteId: number;
    toModel: (clientX: number, clientY: number) => [number, number];
    points: Stroke;
    lastX: number;
    lastY: number;
  } | null>(null);
  const activeNote = notes.find((note) => note.id === activeId) ?? null;

  // The pen needs a region to draw on.
  useEffect(() => {
    if (!active || notes.length === 0) setTool('box');
  }, [active, notes.length]);
  const [, bumpLayout] = useState(0);

  useEffect(() => {
    onCountChange?.(notes.length);
  }, [notes.length, onCountChange]);

  useEffect(() => {
    if (activeId == null) return;
    document.getElementById(`region-note-${activeId}`)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  const clearAll = useCallback(() => {
    dragRef.current = null;
    setDragBox(null);
    setNotes([]);
    setActiveId(null);
    setJustCopied(null);
  }, []);

  // A new character invalidates every box (different canvas, different parts).
  useEffect(() => {
    clearAll();
  }, [manifest?.packId, clearAll]);

  useEffect(() => {
    if (!active) {
      dragRef.current = null;
      setDragBox(null);
      return;
    }
    const onResize = () => bumpLayout((n) => n + 1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      e.preventDefault();
      onClose();
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [active, onClose]);

  const patchNote = useCallback((id: number, patch: Partial<Note>) => {
    setNotes((prev) => prev.map((note) => (note.id === id ? { ...note, ...patch } : note)));
  }, []);

  /** Start a red-pen stroke on `note`; points are kept inside the area its screenshot covers. */
  const beginStroke = (
    e: React.PointerEvent<HTMLElement>,
    note: Note,
    toModel: (clientX: number, clientY: number) => [number, number]
  ) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const area = note.shot?.model ?? note.box;
    const clamped = (cx: number, cy: number): [number, number] => {
      const [x, y] = toModel(cx, cy);
      return [
        Math.max(area.x, Math.min(area.x + area.w, x)),
        Math.max(area.y, Math.min(area.y + area.h, y)),
      ];
    };
    const first = clamped(e.clientX, e.clientY);
    strokeRef.current = {
      pointerId: e.pointerId,
      noteId: note.id,
      toModel: clamped,
      points: [first],
      lastX: e.clientX,
      lastY: e.clientY,
    };
    setLiveStroke({ noteId: note.id, points: [first] });
  };

  const moveStroke = (e: React.PointerEvent<HTMLElement>): boolean => {
    const stroke = strokeRef.current;
    if (!stroke || stroke.pointerId !== e.pointerId) return false;
    if (Math.hypot(e.clientX - stroke.lastX, e.clientY - stroke.lastY) < 1.5) return true;
    stroke.points.push(stroke.toModel(e.clientX, e.clientY));
    stroke.lastX = e.clientX;
    stroke.lastY = e.clientY;
    setLiveStroke({ noteId: stroke.noteId, points: stroke.points.slice() });
    return true;
  };

  const endStroke = (e: React.PointerEvent<HTMLElement>): boolean => {
    const stroke = strokeRef.current;
    if (!stroke || stroke.pointerId !== e.pointerId) return false;
    strokeRef.current = null;
    setLiveStroke(null);
    // A plain click leaves a dot.
    const points: Stroke =
      stroke.points.length === 1
        ? [stroke.points[0], [stroke.points[0][0] + 0.01, stroke.points[0][1]]]
        : stroke.points;
    setNotes((prev) =>
      prev.map((note) => (note.id === stroke.noteId ? { ...note, strokes: [...note.strokes, points] } : note))
    );
    return true;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !manifest) return;
    if (tool === 'pen') {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (activeNote && rect) {
        beginStroke(e, activeNote, (cx, cy) => clientToModel(manifest, rect, view, cx, cy));
      }
      return;
    }
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { startX: e.clientX, startY: e.clientY, pointerId: e.pointerId };
    setJustCopied(null);
    setDragBox({ l: e.clientX, t: e.clientY, r: e.clientX, b: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (moveStroke(e)) return;
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    setDragBox({
      l: Math.min(drag.startX, e.clientX),
      t: Math.min(drag.startY, e.clientY),
      r: Math.max(drag.startX, e.clientX),
      b: Math.max(drag.startY, e.clientY),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (endStroke(e)) return;
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    dragRef.current = null;
    setDragBox(null);
    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    if (!manifest || !canvas || !rect) return;
    const l = Math.min(drag.startX, e.clientX);
    const t = Math.min(drag.startY, e.clientY);
    const r = Math.max(drag.startX, e.clientX);
    const b = Math.max(drag.startY, e.clientY);

    if (r - l < MIN_BOX_PX || b - t < MIN_BOX_PX) {
      // A plain click selects the box under the pointer, newest first.
      for (let i = notes.length - 1; i >= 0; i--) {
        const c = boxToClient(manifest, rect, view, notes[i].box);
        if (e.clientX >= c.left && e.clientX <= c.right && e.clientY >= c.top && e.clientY <= c.bottom) {
          setActiveId(notes[i].id);
          break;
        }
      }
      return;
    }

    const [x0, y0] = clientToModel(manifest, rect, view, l, t);
    const [x1, y1] = clientToModel(manifest, rect, view, r, b);
    const box: ModelRect = {
      x: Math.round(x0),
      y: Math.round(y0),
      w: Math.max(1, Math.round(x1 - x0)),
      h: Math.max(1, Math.round(y1 - y0)),
    };
    // The frame under the box is still in the drawing buffer, so the crop is taken right away
    // and stays with the note even after the view moves on to the next spot.
    const shot = captureRegion(canvas, rect, new DOMRect(l, t, r - l, b - t), (cx, cy) =>
      clientToModel(manifest, rect, view, cx, cy)
    );
    const id = nextIdRef.current++;
    const note: Note = {
      id,
      box,
      comment: '',
      excluded: [],
      strokes: [],
      hits: findHitParts(manifest, box),
      shot,
      thumb: shot ? shot.canvas.toDataURL('image/png') : null,
      params: { ...getParams() },
      zoom: view.zoom,
    };
    setNotes((prev) => [...prev, note]);
    setActiveId(id);
    void measureHitParts(manifest, box).then((hits) => patchNote(id, { hits }));
  };

  const removeNote = (id: number) => {
    const rest = notes.filter((note) => note.id !== id);
    setNotes((prev) => prev.filter((note) => note.id !== id));
    if (activeId === id) setActiveId(rest.length ? rest[rest.length - 1].id : null);
  };

  const flashCopied = (kind: 'all') => {
    setJustCopied(kind);
    window.setTimeout(() => setJustCopied((cur) => (cur === kind ? null : cur)), 1600);
  };

  /** Every note needs a comment before the batch goes out. */
  const ensureComplete = (): boolean => {
    const missing = notes.findIndex((note) => !note.comment.trim());
    if (missing < 0) return true;
    setActiveId(notes[missing].id);
    onToast(copy.needComment(missing + 1));
    return false;
  };

  const handleCopyAll = async () => {
    if (!manifest || notes.length === 0 || !ensureComplete()) return;
    const text = buildFeedbackPrompt({ manifest, characterName, notes, locale });
    const sheet = buildContactSheet({ manifest, characterName, notes, locale });
    const blob = sheet ? await canvasToBlob(sheet) : null;
    if (blob && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
      try {
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/plain': new Blob([text], { type: 'text/plain' }),
            'image/png': blob,
          }),
        ]);
        onToast(copy.copied(notes.length));
        flashCopied('all');
        return;
      } catch {
        // Fall through to text only.
      }
    }
    const ok = await copyTextToClipboard(text);
    onToast(ok ? copy.copiedTextOnly : copy.failed);
    if (ok) flashCopied('all');
  };

  const handleDownload = async () => {
    if (!manifest || notes.length === 0 || !ensureComplete()) return;
    const sheet = buildContactSheet({ manifest, characterName, notes, locale });
    const blob = sheet ? await canvasToBlob(sheet) : null;
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${manifest.packId}-feedback-${notes.length}.png`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  if (!active) return null;

  const side = SIDEBAR_COPY[locale] ?? SIDEBAR_COPY.en;
  const canvasRect = canvasRef.current?.getBoundingClientRect() ?? null;
  const overlayRect = overlayRef.current?.getBoundingClientRect();
  const offX = overlayRect?.left ?? 0;
  const offY = overlayRect?.top ?? 0;
  // The sidebar lists every region; the stage only draws the one being edited or pointed at.
  const placed =
    manifest && canvasRect
      ? notes
          .map((note, index) => ({ note, index }))
          .filter(({ note }) => note.id === activeId || note.id === hoverId)
          .map(({ note, index }) => ({ note, index, rect: boxToClient(manifest, canvasRect, view, note.box) }))
      : [];

  const stop = (e: React.SyntheticEvent) => e.stopPropagation();
  const softButton: React.CSSProperties = {
    background: 'var(--md-sys-color-surface-container-high)',
    color: 'var(--md-sys-color-on-surface)',
  };
  const dashedBox: React.CSSProperties = {
    border: `2px dashed ${RED}`,
    borderRadius: 4,
    boxShadow: '0 0 0 1px rgba(255,255,255,0.7)',
  };
  const badge = (n: number) => (
    <span
      className="shrink-0 min-w-[18px] h-[18px] px-1 flex items-center justify-center text-[11px] font-bold font-mono-num"
      style={{ background: RED, color: '#fff', borderRadius: 4 }}
    >
      {n}
    </span>
  );

  return (
    <>
      <div
        ref={overlayRef}
        className="absolute inset-0 z-[15] touch-none select-none"
        style={{ cursor: 'crosshair' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onMouseDown={stop}
        onMouseMove={stop}
        onDoubleClick={stop}
        onTouchStart={stop}
        onTouchMove={stop}
      >
        {placed.map(({ note, index, rect }) => (
          <div
            key={note.id}
            className="absolute pointer-events-none"
            style={{
              ...dashedBox,
              left: rect.left - offX,
              top: rect.top - offY,
              width: rect.width,
              height: rect.height,
              background: note.id === activeId ? 'rgba(255, 45, 45, 0.06)' : 'transparent',
            }}
          >
            <span className="absolute -left-0.5 -top-0.5">{badge(index + 1)}</span>
          </div>
        ))}

        {dragBox && (
          <div
            className="absolute pointer-events-none"
            style={{
              ...dashedBox,
              left: dragBox.l - offX,
              top: dragBox.t - offY,
              width: dragBox.r - dragBox.l,
              height: dragBox.b - dragBox.t,
              background: 'rgba(255, 45, 45, 0.06)',
            }}
          />
        )}

        {manifest && canvasRect && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {placed.flatMap(({ note }) => {
              const lines =
                liveStroke && liveStroke.noteId === note.id ? [...note.strokes, liveStroke.points] : note.strokes;
              return lines.map((pts, si) => (
                <polyline
                  key={`${note.id}-${si}`}
                  points={pts
                    .map((pt) => {
                      const [cx, cy] = modelToClient(manifest, canvasRect, view, pt[0], pt[1]);
                      return `${cx - offX},${cy - offY}`;
                    })
                    .join(' ')}
                  fill="none"
                  stroke={RED}
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ));
            })}
          </svg>
        )}

        {tool === 'pen' && activeNote && !liveStroke && (
          <div
            className="absolute left-1/2 -translate-x-1/2 top-20 px-3 h-8 rounded-full hig-material flex items-center gap-1.5 text-[12px] font-medium pointer-events-none whitespace-nowrap"
            style={{ color: 'var(--md-sys-color-on-surface)' }}
          >
            <Pencil className="w-3.5 h-3.5" style={{ color: RED }} />
            <span>{side.penHint(notes.indexOf(activeNote) + 1)}</span>
          </div>
        )}
      </div>

      {createPortal(
        <aside
          role="dialog"
          aria-label={copy.title(notes.length)}
          className="fixed z-[60] rounded-[18px] flex flex-col overflow-hidden"
          style={{
            left: 12,
            top: 76,
            bottom: 16,
            width: Math.min(PANEL_WIDTH, window.innerWidth - 24),
            background: 'var(--md-sys-color-surface)',
            color: 'var(--md-sys-color-on-surface)',
            border: '1px solid var(--md-sys-color-outline-variant)',
            boxShadow: '0 12px 40px rgba(10, 15, 28, 0.22)',
          }}
          onMouseDown={stop}
          onMouseMove={stop}
          onWheel={stop}
        >
          <div
            className="px-3 py-2.5 border-b flex items-center justify-between gap-2"
            style={{ borderColor: 'var(--hig-separator)' }}
          >
            <div className="min-w-0 flex items-center gap-1.5">
              <SquareDashedMousePointer className="w-4 h-4 shrink-0 text-[var(--md-sys-color-primary)]" />
              <h2 className="text-[13px] font-semibold leading-tight truncate">{copy.title(notes.length)}</h2>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {notes.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="md3-interactive px-2 h-7 rounded-full text-[11px] font-medium flex items-center gap-1 cursor-pointer"
                  style={softButton}
                >
                  <Trash2 className="w-3 h-3" />
                  <span>{copy.clear}</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.close}
                title={copy.close}
                className="md3-interactive w-7 h-7 rounded-full flex items-center justify-center cursor-pointer"
                style={softButton}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="px-2.5 pt-2.5">
            <div className="flex p-0.5 rounded-full" style={softButton}>
              {(['box', 'pen'] as const).map((id) => {
                const on = tool === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      if (id === 'pen' && !activeNote) {
                        onToast(side.penNeedBox);
                        return;
                      }
                      setTool(id);
                    }}
                    className="md3-interactive flex-1 h-7 rounded-full text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
                    style={
                      on
                        ? id === 'pen'
                          ? { background: RED, color: '#fff' }
                          : { background: 'var(--md-sys-color-primary)', color: 'var(--md-sys-color-on-primary)' }
                        : { color: 'var(--md-sys-color-on-surface-variant)' }
                    }
                  >
                    {id === 'box' ? (
                      <SquareDashedMousePointer className="w-3.5 h-3.5" />
                    ) : (
                      <Pencil className="w-3.5 h-3.5" />
                    )}
                    <span>{id === 'box' ? side.toolBox : side.toolPen}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto studio-scroll p-2.5 flex flex-col gap-2">
            {notes.length === 0 && (
              <div
                className="rounded-[12px] px-3 py-6 text-center text-[12px] leading-relaxed"
                style={{
                  border: `1.5px dashed ${RED}`,
                  color: 'var(--md-sys-color-on-surface-variant)',
                }}
              >
                {side.empty}
              </div>
            )}

            {notes.map((note, i) => {
              const isActive = note.id === activeId;
              return (
                <div
                  key={note.id}
                  id={`region-note-${note.id}`}
                  onMouseEnter={() => setHoverId(note.id)}
                  onMouseLeave={() => setHoverId((cur) => (cur === note.id ? null : cur))}
                  className="shrink-0 rounded-[12px] p-2 flex flex-col gap-2"
                  style={{
                    border: isActive ? `1.5px dashed ${RED}` : '1px solid var(--md-sys-color-outline-variant)',
                    background: isActive ? 'var(--md-sys-color-surface-container)' : 'transparent',
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveId(note.id)}
                      aria-pressed={isActive}
                      className="flex-1 min-w-0 flex items-center gap-1.5 text-left cursor-pointer"
                    >
                      {badge(i + 1)}
                      {!isActive && note.thumb && (
                        <img
                          src={note.thumb}
                          alt=""
                          className="shrink-0 w-8 h-8 rounded-[6px] object-cover"
                          style={{ border: '1px solid var(--md-sys-color-outline-variant)' }}
                        />
                      )}
                      <span className="min-w-0 flex flex-col">
                        {!isActive && (
                          <span
                            className="truncate text-[11.5px]"
                            style={{
                              color: note.comment.trim()
                                ? 'var(--md-sys-color-on-surface)'
                                : 'var(--md-sys-color-on-surface-variant)',
                            }}
                          >
                            {note.comment.trim() || copy.emptyRow}
                          </span>
                        )}
                        <span className="truncate text-[10.5px] font-mono-num text-[var(--md-sys-color-on-surface-variant)]">
                          {copy.region(note.box)}
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeNote(note.id)}
                      aria-label={copy.remove}
                      title={copy.remove}
                      className="md3-interactive shrink-0 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer"
                      style={softButton}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>

                  {isActive && (
                    <>
                      {note.shot && note.thumb && (() => {
                        const shot = note.shot;
                        const area = shot.model;
                        const availW = Math.min(PANEL_WIDTH, window.innerWidth - 24) - 44;
                        const k = Math.min(availW / shot.canvas.width, 240 / shot.canvas.height);
                        const lines =
                          liveStroke && liveStroke.noteId === note.id
                            ? [...note.strokes, liveStroke.points]
                            : note.strokes;
                        return (
                          <div className="flex flex-col gap-1.5">
                            <div
                              className="relative mx-auto rounded-[10px] overflow-hidden touch-none select-none"
                              style={{
                                width: Math.round(shot.canvas.width * k),
                                height: Math.round(shot.canvas.height * k),
                                cursor: 'crosshair',
                                background: '#eef0f5',
                                border: '1px solid var(--md-sys-color-outline-variant)',
                              }}
                              onPointerDown={(e) => {
                                if (e.button !== 0) return;
                                const el = e.currentTarget;
                                beginStroke(e, note, (cx, cy) => {
                                  const r = el.getBoundingClientRect();
                                  return [
                                    area.x + ((cx - r.left) / r.width) * area.w,
                                    area.y + ((cy - r.top) / r.height) * area.h,
                                  ];
                                });
                              }}
                              onPointerMove={(e) => {
                                moveStroke(e);
                              }}
                              onPointerUp={(e) => {
                                endStroke(e);
                              }}
                              onPointerCancel={(e) => {
                                endStroke(e);
                              }}
                            >
                              <img
                                src={note.thumb}
                                alt=""
                                draggable={false}
                                className="absolute inset-0 w-full h-full pointer-events-none"
                              />
                              <svg
                                className="absolute inset-0 w-full h-full pointer-events-none"
                                viewBox={`${area.x} ${area.y} ${area.w} ${area.h}`}
                                preserveAspectRatio="none"
                              >
                                {lines.map((pts, si) => (
                                  <polyline
                                    key={si}
                                    points={pts.map((pt) => `${pt[0]},${pt[1]}`).join(' ')}
                                    fill="none"
                                    stroke={RED}
                                    strokeWidth={2.5}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    vectorEffect="non-scaling-stroke"
                                  />
                                ))}
                              </svg>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Pencil className="w-3 h-3 shrink-0" style={{ color: RED }} />
                              <span className="flex-1 min-w-0 text-[10.5px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
                                {side.penTip}
                              </span>
                              <button
                                type="button"
                                disabled={note.strokes.length === 0}
                                onClick={() => patchNote(note.id, { strokes: note.strokes.slice(0, -1) })}
                                title={side.undoStroke}
                                aria-label={side.undoStroke}
                                className="md3-interactive shrink-0 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-default"
                                style={softButton}
                              >
                                <Undo2 className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={note.strokes.length === 0}
                                onClick={() => patchNote(note.id, { strokes: [] })}
                                title={side.clearStrokes}
                                aria-label={side.clearStrokes}
                                className="md3-interactive shrink-0 w-6 h-6 rounded-full flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:cursor-default"
                                style={softButton}
                              >
                                <Eraser className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })()}

                      <textarea
                        autoFocus
                        value={note.comment}
                        onChange={(e) => patchNote(note.id, { comment: e.target.value })}
                        onKeyDown={(e) => {
                          e.stopPropagation();
                          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) void handleCopyAll();
                        }}
                        placeholder={copy.placeholder}
                        rows={4}
                        className="w-full shrink-0 resize-y rounded-[10px] px-2.5 py-2 text-[12.5px] leading-relaxed outline-none"
                        style={{
                          background: 'var(--md-sys-color-surface)',
                          color: 'var(--md-sys-color-on-surface)',
                          border: '1px solid var(--md-sys-color-outline-variant)',
                        }}
                      />

                      <div>
                        <p className="text-[10.5px] mb-1 text-[var(--md-sys-color-on-surface-variant)]">{copy.parts}</p>
                        {note.hits.length === 0 ? (
                          <p className="text-[11.5px]">{copy.noParts}</p>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {note.hits.map((h) => {
                              const off = note.excluded.includes(h.part.id);
                              return (
                                <button
                                  key={h.part.id}
                                  type="button"
                                  aria-pressed={!off}
                                  title={`${h.part.id} · ${Math.round(h.boxShare * 100)}%`}
                                  onClick={() =>
                                    patchNote(note.id, {
                                      excluded: off
                                        ? note.excluded.filter((id) => id !== h.part.id)
                                        : [...note.excluded, h.part.id],
                                    })
                                  }
                                  className="md3-interactive px-2 h-6 rounded-full text-[11px] cursor-pointer"
                                  style={{
                                    background: off
                                      ? 'transparent'
                                      : 'var(--md-sys-color-secondary-container, var(--md-sys-color-surface-container-high))',
                                    color: off
                                      ? 'var(--md-sys-color-on-surface-variant)'
                                      : 'var(--md-sys-color-on-surface)',
                                    border: '1px solid var(--md-sys-color-outline-variant)',
                                    textDecoration: off ? 'line-through' : 'none',
                                    opacity: off ? 0.6 : 1,
                                  }}
                                >
                                  {isZh(locale) ? h.part.nameZh || h.part.id : h.part.id}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className="px-3 py-2.5 border-t flex flex-col gap-1.5"
            style={{ borderColor: 'var(--hig-separator)' }}
          >
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={notes.length === 0}
                onClick={() => void handleCopyAll()}
                className="md3-interactive flex-1 min-w-0 px-3 h-9 rounded-full text-[12.5px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-default"
                style={{ background: 'var(--md-sys-color-primary)', color: 'var(--md-sys-color-on-primary)' }}
              >
                {justCopied === 'all' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="truncate">{copy.copyAll(notes.length)}</span>
              </button>
              <button
                type="button"
                disabled={notes.length === 0}
                onClick={() => void handleDownload()}
                title={copy.download}
                className="md3-interactive shrink-0 px-3 h-9 rounded-full text-[12px] font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-default"
                style={softButton}
              >
                <Download className="w-3.5 h-3.5" />
                <span>{side.save}</span>
              </button>
            </div>
            <p className="text-[10.5px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">{copy.pasteTip}</p>
          </div>
        </aside>,
        document.body
      )}
    </>
  );
};
