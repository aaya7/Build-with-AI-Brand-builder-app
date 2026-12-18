import React, { useRef } from 'react';
import { Check, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { MEDIUM_CATALOG, STARTER_BRIEFS } from '../data/mediums';
import type { MediumId, NanoBananaModel } from '../types/brand';

interface BriefPanelProps {
  productName: string;
  productDescription: string;
  aestheticTone: string;
  selectedMediums: MediumId[];
  modelId: NanoBananaModel;
  uploadedReferenceDataUrl: string | null;
  isGenerating: boolean;
  progressLabel: string | null;
  onChangeProductName: (val: string) => void;
  onChangeProductDescription: (val: string) => void;
  onChangeAestheticTone: (val: string) => void;
  onToggleMedium: (id: MediumId) => void;
  onChangeModel: (model: NanoBananaModel) => void;
  onUploadReference: (dataUrl: string | null) => void;
  onApplyStarter: (starterId: string) => void;
  onGenerateCampaign: () => void;
}

export const BriefPanel: React.FC<BriefPanelProps> = ({
  productName,
  productDescription,
  aestheticTone,
  selectedMediums,
  modelId,
  uploadedReferenceDataUrl,
  isGenerating,
  progressLabel,
  onChangeProductName,
  onChangeProductDescription,
  onChangeAestheticTone,
  onToggleMedium,
  onChangeModel,
  onUploadReference,
  onApplyStarter,
  onGenerateCampaign,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadReference(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const canSubmit =
    !isGenerating &&
    selectedMediums.length > 0 &&
    (productDescription.trim().length > 0 || Boolean(uploadedReferenceDataUrl));

  return (
    <aside
      id="brief-panel"
      className="w-full lg:w-[410px] shrink-0 border-b lg:border-b-0 lg:border-r border-stone-200 bg-white"
    >
      <div className="p-6 lg:p-7 space-y-7">
        <div>
          <p className="text-xs font-medium text-[#64625D]">
            Nano-Banana Studio · Zero-People Lock
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#141413] text-balance">
            Describe your product once. Shoot every medium.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#64625D]">
            Build a locked visual anchor first, then render the exact product across billboards,
            newsprint, social stills, and street displays without people.
          </p>
        </div>

        <div className="border-t border-stone-200 pt-5">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-semibold text-[#141413]">Starter briefs</span>
            <span className="text-xs text-[#64625D]">One-click fill</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {STARTER_BRIEFS.map((starter) => (
              <button
                key={starter.id}
                type="button"
                onClick={() => onApplyStarter(starter.id)}
                disabled={isGenerating}
                className="rounded-md border border-stone-200 bg-[#F7F6F2] px-3 py-1.5 text-xs font-medium text-[#141413] transition-colors duration-150 hover:border-[#141413] hover:bg-[#EFEDE7] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {starter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 border-t border-stone-200 pt-5">
          <div>
            <label htmlFor="product-name" className="block text-xs font-semibold text-[#141413] mb-1.5">
              Product or Brand Name
            </label>
            <input
              id="product-name"
              type="text"
              value={productName}
              onChange={(e) => onChangeProductName(e.target.value)}
              placeholder="e.g. Solis K-01 Pour-Over Kettle"
              disabled={isGenerating}
              className="w-full rounded-lg border border-stone-200 bg-[#F7F6F2] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#8A8780] focus:border-[#D9381E] focus:bg-white focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="product-desc" className="block text-xs font-semibold text-[#141413] mb-1.5">
              Physical Product Description
            </label>
            <textarea
              id="product-desc"
              rows={4}
              value={productDescription}
              onChange={(e) => onChangeProductDescription(e.target.value)}
              placeholder="Describe shape, materials, colors, label typography, proportions, and finish..."
              disabled={isGenerating}
              className="w-full resize-y rounded-lg border border-stone-200 bg-[#F7F6F2] px-3.5 py-2.5 text-sm leading-relaxed text-[#141413] placeholder:text-[#8A8780] focus:border-[#D9381E] focus:bg-white focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="aesthetic-tone" className="block text-xs font-semibold text-[#141413] mb-1.5">
              Campaign Art Direction
            </label>
            <input
              id="aesthetic-tone"
              type="text"
              value={aestheticTone}
              onChange={(e) => onChangeAestheticTone(e.target.value)}
              placeholder="e.g. Architectural minimalism, warm twilight, tactile stone"
              disabled={isGenerating}
              className="w-full rounded-lg border border-stone-200 bg-[#F7F6F2] px-3.5 py-2.5 text-sm text-[#141413] placeholder:text-[#8A8780] focus:border-[#D9381E] focus:bg-white focus:outline-none transition-colors"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-[#141413]">
                Optional Reference Photo
              </span>
              <span className="text-xs text-[#64625D]">Anchors exact silhouette</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
            {uploadedReferenceDataUrl ? (
              <div className="flex items-center gap-3 rounded-lg border border-stone-200 bg-[#F7F6F2] p-2.5">
                <img
                  src={uploadedReferenceDataUrl}
                  alt="Uploaded product reference"
                  referrerPolicy="no-referrer"
                  className="h-14 w-14 rounded object-cover border border-stone-200 bg-white shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#141413] truncate">
                    Reference photo attached
                  </p>
                  <p className="text-xs text-[#64625D]">
                    Studio anchor will lock to this object
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onUploadReference(null)}
                  disabled={isGenerating}
                  aria-label="Remove reference photo"
                  className="rounded-md p-2 text-[#64625D] hover:bg-stone-200/70 hover:text-[#141413] transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isGenerating}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-stone-300 bg-[#F7F6F2] px-4 py-3 text-xs font-medium text-[#64625D] transition-colors hover:border-[#141413] hover:text-[#141413] cursor-pointer"
              >
                <ImagePlus className="h-4 w-4" />
                <span>Upload product photo (optional)</span>
              </button>
            )}
          </div>
        </div>

        <div className="border-t border-stone-200 pt-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#141413]">Campaign Mediums</span>
            <span className="font-mono text-xs tabular-nums text-[#64625D]">
              {selectedMediums.length} selected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {MEDIUM_CATALOG.map((medium) => {
              const active = selectedMediums.includes(medium.id);
              return (
                <button
                  key={medium.id}
                  type="button"
                  onClick={() => onToggleMedium(medium.id)}
                  disabled={isGenerating}
                  aria-pressed={active}
                  className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'border-[#141413] bg-[#F7F6F2]'
                      : 'border-stone-200 bg-white hover:border-stone-300'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#141413]">
                      <span>{medium.title}</span>
                      <span className="font-mono font-normal tabular-nums text-[#64625D]">
                        {medium.aspectRatio}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#64625D] truncate">{medium.subtitle}</p>
                  </div>
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      active
                        ? 'border-[#D9381E] bg-[#D9381E] text-white'
                        : 'border-stone-300 bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-stone-200 pt-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#141413]">Nano-Banana Engine</span>
            <span className="text-xs text-[#64625D]">No humans in any frame</span>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#EFEDE7] p-1">
            <button
              type="button"
              onClick={() => onChangeModel('gemini-nano-banana-3')}
              disabled={isGenerating}
              className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                modelId === 'gemini-nano-banana-3'
                  ? 'bg-white text-[#141413] shadow-sm'
                  : 'text-[#64625D] hover:text-[#141413]'
              }`}
            >
              Nano-Banana 3
            </button>
            <button
              type="button"
              onClick={() => onChangeModel('gemini-3.1-flash-lite-image')}
              disabled={isGenerating}
              className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                modelId === 'gemini-3.1-flash-lite-image'
                  ? 'bg-white text-[#141413] shadow-sm'
                  : 'text-[#64625D] hover:text-[#141413]'
              }`}
            >
              Nano-Banana Lite
            </button>
          </div>

          <button
            type="button"
            onClick={onGenerateCampaign}
            disabled={!canSubmit}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D9381E] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#BE2E17] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{progressLabel || 'Building Campaign...'}</span>
              </>
            ) : (
              <span>Generate Brand Campaign</span>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
};
