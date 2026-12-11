import React from 'react';
import { createPortal } from 'react-dom';
import { useI18n, type Locale } from '../i18n/translations';
import { SLOT_COPY, WORKSHOP_DIALOG } from '../workshop/antigravityPrompt';
import { DISCORD_URL, DiscordLogoIcon, QQ_GROUP_URL, QQLogoIcon } from './BrandLinkWithGuide';

const HELP_CTA: Record<Locale, string> = {
  'zh-CN': '进 QQ 群交流 / 求助',
  'zh-TW': '進 QQ 群交流 / 求助',
  es: 'Únete a Discord para pedir ayuda',
  en: 'Join Discord for help',
  ja: 'Discord で相談する',
  ko: 'Discord에서 질문하기',
};

interface AntigravityCopiedDialogProps {
  open: boolean;
  onClose: () => void;
  variant?: 'capsule' | 'workshop';
}

export const AntigravityCopiedDialog: React.FC<AntigravityCopiedDialogProps> = ({
  open,
  onClose,
  variant = 'capsule',
}) => {
  const { locale } = useI18n();
  const copy = variant === 'workshop' ? WORKSHOP_DIALOG[locale] : SLOT_COPY[locale];
  const isChinese = locale === 'zh-CN' || locale === 'zh-TW';
  if (!open) return null;

  const host = document.getElementById('root') ?? document.body;
  const bleed = document.documentElement.classList.contains('safari-bleed');

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="antigravity-copied-title"
      className={`${bleed ? 'absolute' : 'fixed'} inset-0 z-[80] flex items-center justify-center`}
      style={{
        background: 'rgba(10, 15, 28, 0.44)',
        backdropFilter: 'blur(6px)',
        paddingTop: 'max(16px, env(safe-area-inset-top))',
        paddingRight: 16,
        paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
        paddingLeft: 16,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[360px] max-h-full overflow-y-auto rounded-[22px] hig-material-elevated p-4 flex flex-col gap-3 palette-enter">
        <div className="min-w-0">
          <h2 id="antigravity-copied-title" className="text-[14px] font-semibold leading-tight">
            {copy.dialogTitle}
          </h2>
          <p className="mt-1 text-[12px] leading-snug text-[var(--md-sys-color-on-surface-variant)]">
            {copy.dialogBody}
          </p>
        </div>
        <div className="flex items-center justify-between gap-2">
          <a
            href={isChinese ? QQ_GROUP_URL : DISCORD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="md3-interactive inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-[11.5px] font-medium"
            style={{
              background: 'var(--md-sys-color-surface-container-high)',
              color: 'var(--md-sys-color-on-surface)',
            }}
          >
            {isChinese ? <QQLogoIcon className="w-3.5 h-3.5 shrink-0" /> : <DiscordLogoIcon className="w-3.5 h-3.5 shrink-0" />}
            <span>{HELP_CTA[locale]}</span>
          </a>
          <button
            type="button"
            onClick={onClose}
            className="md3-interactive h-8 px-3.5 rounded-full text-[12px] font-medium cursor-pointer shrink-0"
            style={{
              background: 'var(--md-sys-color-primary)',
              color: 'var(--md-sys-color-on-primary)',
            }}
          >
            {copy.dialogOk}
          </button>
        </div>
      </div>
    </div>,
    host,
  );
};
