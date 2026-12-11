import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Copy, X } from 'lucide-react';
import rawPieces from '../workshop/pieces.json';
import { useI18n, type Locale } from '../i18n/translations';
import { copyWorkshopPrompt } from '../workshop/antigravityPrompt';
import { AntigravityCopiedDialog } from './AntigravityCopiedDialog';
import { BILIBILI_URL, X_POST_URL } from './BrandLinkWithGuide';

const COVER_MODULES = import.meta.glob<string>('../../docs/workshop/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

function resolveCover(filename: string): string {
  return COVER_MODULES[`../../docs/workshop/${filename}`] ?? '';
}

type Platform = 'all' | 'bilibili' | 'x' | 'github';

type PieceRecord = {
  id: string;
  platform: Exclude<Platform, 'all'>;
  cover: string;
  href: string;
  author: string;
  date: string;
  title: Record<Locale, string>;
};

type Piece = PieceRecord & { src: string };

const PIECES: Piece[] = (rawPieces as PieceRecord[]).map((piece) => ({
  ...piece,
  src: resolveCover(piece.cover),
}));

const FILTER_LABELS: Record<Locale, Record<Platform, string>> = {
  'zh-CN': { all: '全部', bilibili: 'B站', x: 'X', github: 'GitHub' },
  'zh-TW': { all: '全部', bilibili: 'B站', x: 'X', github: 'GitHub' },
  es: { all: 'Todo', bilibili: 'Bilibili', x: 'X', github: 'GitHub' },
  en: { all: 'All', bilibili: 'Bilibili', x: 'X', github: 'GitHub' },
  ja: { all: 'すべて', bilibili: 'Bilibili', x: 'X', github: 'GitHub' },
  ko: { all: '전체', bilibili: 'Bilibili', x: 'X', github: 'GitHub' },
};

const WORKSHOP_URL = 'https://github.com/Misakago/langcore-live2d-studio/discussions/49';

type Copy = {
  title: string;
  hint: string;
  submit: string;
  biliComment: string;
  xComment: string;
  all: string;
  close: string;
  copyPrompt: string;
};

const COPY: Record<Locale, Copy> = {
  'zh-CN': {
    title: '创意工坊',
    hint: '用这个仓库做出的角色',
    submit: '投稿：把视频或图片发到 B 站或 X，在评论区 @ 作者',
    biliComment: 'B站评论区',
    xComment: 'X 评论区',
    all: '讨论帖里的全部作品',
    close: '收起',
    copyPrompt: '复制 Prompt 到 Antigravity',
  },
  'zh-TW': {
    title: '創意工坊',
    hint: '用這個倉庫做出的角色',
    submit: '投稿：把影片或圖片發到 B 站或 X，在留言區 @ 作者',
    biliComment: 'B站留言區',
    xComment: 'X 留言區',
    all: '討論串裡的全部作品',
    close: '收起',
    copyPrompt: '複製 Prompt 到 Antigravity',
  },
  es: {
    title: 'Taller',
    hint: 'Personajes creados con este proyecto',
    submit: 'Publica un video o imagen en Bilibili o X y menciona al autor en los comentarios',
    biliComment: 'Comentarios en Bilibili',
    xComment: 'Comentarios en X',
    all: 'Todas las obras del hilo',
    close: 'Cerrar',
    copyPrompt: 'Copiar prompt para Antigravity',
  },
  en: {
    title: 'Workshop',
    hint: 'Characters made with this repo',
    submit: 'Post a video or image on Bilibili or X, and @ the author in the comments',
    biliComment: 'Bilibili comments',
    xComment: 'X comments',
    all: 'Every work in the thread',
    close: 'Close',
    copyPrompt: 'Copy prompt for Antigravity',
  },
  ja: {
    title: '工房',
    hint: 'このリポジトリで作られたキャラクター',
    submit: '動画か画像を Bilibili か X に投稿し、コメントで作者を @',
    biliComment: 'Bilibili のコメント',
    xComment: 'X のコメント',
    all: 'スレッドの全作品',
    close: '閉じる',
    copyPrompt: 'Antigravity 用プロンプトをコピー',
  },
  ko: {
    title: '공방',
    hint: '이 저장소로 만든 캐릭터',
    submit: '영상이나 이미지를 빌리빌리 또는 X에 올리고, 댓글에서 작성자를 @',
    biliComment: '빌리빌리 댓글',
    xComment: 'X 댓글',
    all: '스레드의 전체 작품',
    close: '닫기',
    copyPrompt: 'Antigravity용 프롬프트 복사',
  },
};

interface WorkshopShelfProps {
  placement: 'desktop' | 'mobile';
  onOpenChange?: (open: boolean) => void;
}

export const WorkshopShelf: React.FC<WorkshopShelfProps> = ({ placement, onOpenChange }) => {
  const { locale } = useI18n();
  const copy = COPY[locale];
  const filterLabels = FILTER_LABELS[locale];
  const [open, setOpen] = useState(false);
  const [platform, setPlatform] = useState<Platform>('all');
  const [promptOpen, setPromptOpen] = useState(false);
  const pillRef = useRef<HTMLDivElement>(null);

  const visiblePieces = useMemo(
    () => (platform === 'all' ? PIECES : PIECES.filter((p) => p.platform === platform)),
    [platform],
  );

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  const copyPrompt = async (): Promise<void> => {
    const ok = await copyWorkshopPrompt(locale);
    if (!ok) return;
    setPromptOpen(true);
  };

  useLayoutEffect(() => {
    if (placement !== 'desktop' || open) return;
    const el = pillRef.current;
    if (!el) return;
    const write = () => {
      document.documentElement.style.setProperty(
        '--workshop-pill-right',
        `${Math.ceil(el.getBoundingClientRect().right)}px`,
      );
    };
    write();
    const observer = new ResizeObserver(write);
    observer.observe(el);
    window.addEventListener('resize', write);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', write);
    };
  }, [placement, open, locale, copy.hint, copy.title]);

  const mobileBottom = 'calc(max(10px, env(safe-area-inset-bottom)) + 124px)';

  if (!open) {
    return (
      <div
        ref={pillRef}
        data-tour="workshop"
        className={placement === 'desktop' ? 'pointer-events-auto fixed bottom-4 left-3 z-40' : 'pointer-events-auto fixed left-2.5 z-40'}
        style={placement === 'mobile' ? { bottom: mobileBottom } : undefined}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-label={`${copy.title}. ${copy.hint}`}
          className={`md3-interactive rounded-full flex items-center cursor-pointer max-w-[calc(100vw-20px)] ${
            placement === 'mobile' ? 'h-11 pl-1 pr-3.5 gap-2' : 'h-12 pl-1.5 pr-4 gap-2.5'
          }`}
          style={{
            background: 'var(--md-sys-color-primary)',
            color: 'var(--md-sys-color-on-primary)',
            boxShadow: '0 10px 28px color-mix(in srgb, var(--md-sys-color-primary) 42%, transparent)',
          }}
        >
          <span className="flex items-center shrink-0">
            {PIECES.slice(-6).map((piece, index) => (
              <img
                key={piece.href}
                src={piece.src}
                alt=""
                className={`rounded-full object-cover ${placement === 'mobile' ? 'w-7 h-7' : 'w-8 h-8'}`}
                style={{
                  marginLeft: index === 0 ? 0 : placement === 'mobile' ? -8 : -10,
                  boxShadow: '0 0 0 2px var(--md-sys-color-primary)',
                }}
                draggable={false}
              />
            ))}
          </span>
          <span className="text-left leading-tight min-w-0">
            <span className="block text-[13px] font-semibold tracking-[-0.01em] truncate">{copy.title}</span>
            {placement === 'desktop' && (
              <span className="block text-[10.5px] font-medium opacity-80 truncate">{copy.hint}</span>
            )}
          </span>
        </button>
      </div>
    );
  }

  return (
    <>
    <section
      data-tour="workshop"
      aria-label={copy.title}
      className={`pointer-events-auto fixed z-40 hig-material-elevated rounded-[20px] p-3 flex flex-col gap-2.5 ${
        placement === 'desktop'
          ? 'bottom-4 left-[288px] w-[min(640px,calc(100vw-620px))]'
          : 'left-2.5 right-2.5'
      }`}
      style={{
        ...(placement === 'mobile' ? { bottom: mobileBottom, maxHeight: 'min(68dvh, 520px)' } : {}),
        border: '1px solid var(--md-sys-color-primary)',
      }}
    >
      <div className="flex items-start justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h2 className="text-[13px] font-semibold leading-tight" style={{ color: 'var(--md-sys-color-on-surface)' }}>
            {copy.title}
          </h2>
          <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            {copy.hint}
          </p>
          <p className="text-[11px] mt-1 leading-snug" style={{ color: 'var(--md-sys-color-on-surface-variant)' }}>
            {copy.submit}
          </p>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <a
              href={BILIBILI_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11.5px] font-medium underline-offset-2 hover:underline"
              style={{ color: 'var(--md-sys-color-primary)' }}
            >
              {copy.biliComment}
            </a>
            <a
              href={X_POST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11.5px] font-medium underline-offset-2 hover:underline"
              style={{ color: 'var(--md-sys-color-primary)' }}
            >
              {copy.xComment}
            </a>
          </span>
          <button
            type="button"
            onClick={() => void copyPrompt()}
            className="md3-interactive mt-2 h-8 px-3 rounded-full text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              background: 'var(--md-sys-color-primary)',
              color: 'var(--md-sys-color-on-primary)',
            }}
          >
            <Copy className="w-3.5 h-3.5" />
            {copy.copyPrompt}
          </button>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={copy.close}
          className="md3-interactive w-7 h-7 rounded-full flex items-center justify-center cursor-pointer shrink-0 hover:bg-black/5 dark:hover:bg-white/10"
          style={{ color: 'var(--md-sys-color-on-surface-variant)' }}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-1 shrink-0 overflow-x-auto">
        {(['all', 'bilibili', 'x', 'github'] as const).map((tab) => {
          const active = platform === tab;
          const count = tab === 'all' ? PIECES.length : PIECES.filter((p) => p.platform === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setPlatform(tab)}
              aria-pressed={active}
              className="md3-interactive h-6 px-2.5 rounded-full text-[11px] font-medium cursor-pointer shrink-0 transition-colors"
              style={
                active
                  ? {
                      background: 'var(--md-sys-color-primary)',
                      color: 'var(--md-sys-color-on-primary)',
                    }
                  : {
                      background: 'var(--md-sys-color-surface-container)',
                      color: 'var(--md-sys-color-on-surface-variant)',
                    }
              }
            >
              {filterLabels[tab]} · {count}
            </button>
          );
        })}
      </div>

      <div
        className={`grid gap-2 overflow-y-auto min-h-0 content-start items-start ${
          placement === 'desktop' ? 'grid-cols-5' : 'grid-cols-2'
        }`}
      >
        {visiblePieces.map((piece) => (
          <a
            key={piece.href}
            href={piece.href}
            target="_blank"
            rel="noopener noreferrer"
            className="md3-interactive group min-w-0 self-start rounded-[12px] overflow-hidden flex flex-col"
            style={{ background: 'var(--md-sys-color-surface-container)' }}
          >
            <span className="relative block w-full aspect-[16/9] overflow-hidden shrink-0">
              <img
                src={piece.src}
                alt={piece.title[locale]}
                className="absolute inset-0 w-full h-full object-cover object-center"
                draggable={false}
              />
            </span>
            <span className="block px-1.5 py-1 min-w-0">
              <span className="block text-[11px] font-medium truncate" style={{ color: 'var(--md-sys-color-on-surface)' }}>
                {piece.title[locale]}
              </span>
              <span className="block text-[10px] truncate" style={{ color: 'var(--md-sys-color-primary)' }}>
                {piece.author}
              </span>
            </span>
          </a>
        ))}
      </div>

      <a
        href={WORKSHOP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 text-[11.5px] font-medium underline-offset-2 hover:underline"
        style={{ color: 'var(--md-sys-color-primary)' }}
      >
        {copy.all}
      </a>
    </section>
    <AntigravityCopiedDialog
      variant="workshop"
      open={promptOpen}
      onClose={() => setPromptOpen(false)}
    />
    </>
  );
};
