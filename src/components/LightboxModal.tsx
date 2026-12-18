import React, { useEffect } from 'react';
import { Download, RefreshCw, X } from 'lucide-react';
import { downloadDataUrl, slugifyFilename } from '../utils/exportLookbook';
import type { GeneratedAsset } from '../types/brand';

interface LightboxModalProps {
  title: string;
  subtitle: string;
  aspectRatio: string;
  asset: GeneratedAsset;
  brandName: string;
  onClose: () => void;
  onRegenerate?: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  title,
  subtitle,
  aspectRatio,
  asset,
  brandName,
  onClose,
  onRegenerate,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const modelLabel =
    asset.modelUsed === 'gemini-nano-banana-3' ? 'Nano-Banana 3' : 'Nano-Banana Lite';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} full preview`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/85 p-4 md:p-8 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-stone-700 bg-[#1A1918] text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-stone-800 px-6 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-lg font-semibold tracking-wide text-white truncate">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-stone-400">
              {brandName} · {aspectRatio} · {asset.imageSize} · {modelLabel} · Zero People
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onRegenerate && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRegenerate();
                }}
                className="flex items-center gap-1.5 rounded-lg border border-stone-700 px-3 py-2 text-xs font-medium text-stone-200 transition-colors hover:border-stone-500 hover:bg-stone-800 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Re-shoot</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                downloadDataUrl(
                  asset.dataUrl,
                  `${slugifyFilename(brandName)}-${slugifyFilename(title)}.png`
                )
              }
              className="flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#141413] transition-colors hover:bg-stone-200 whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="rounded-lg p-2 text-stone-400 transition-colors hover:bg-stone-800 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#0E0E0D] p-6 flex items-center justify-center">
          <img
            src={asset.dataUrl}
            alt={`${brandName} — ${title}`}
            referrerPolicy="no-referrer"
            className="max-h-[68vh] w-auto max-w-full rounded border border-stone-800 object-contain"
          />
        </div>

        <div className="border-t border-stone-800 px-6 py-3.5 flex items-center justify-between gap-4 text-xs text-stone-400">
          <span className="truncate">{subtitle}</span>
          <span className="font-mono tabular-nums shrink-0">ESC to close</span>
        </div>
      </div>
    </div>
  );
};
