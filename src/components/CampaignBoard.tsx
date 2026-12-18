import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Download,
  Expand,
  FileDown,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MEDIUM_CATALOG } from '../data/mediums';
import type {
  AspectRatioOption,
  BrandCampaign,
  GeneratedAsset,
  MediumId,
} from '../types/brand';
import { downloadDataUrl, exportCampaignLookbook, slugifyFilename } from '../utils/exportLookbook';
import { LightboxModal } from './LightboxModal';

interface CampaignBoardProps {
  campaign: BrandCampaign;
  savedCampaigns: BrandCampaign[];
  isGeneratingAnchor: boolean;
  isGeneratingBlueprint: boolean;
  globalError: string | null;
  onRegenerateAnchor: () => void;
  onShootAllMediums: () => void;
  onRegenerateMedium: (
    mediumId: MediumId,
    options?: { customInstruction?: string; imageSize?: '1K' | '2K' }
  ) => void;
  onLoadCampaign: (id: string) => void;
  onDeleteCampaign: (id: string) => void;
  onDismissError: () => void;
}

function aspectClass(ratio: AspectRatioOption): string {
  switch (ratio) {
    case '16:9':
      return 'aspect-video';
    case '3:4':
      return 'aspect-[3/4]';
    case '4:3':
      return 'aspect-[4/3]';
    case '1:1':
    default:
      return 'aspect-square';
  }
}

export const CampaignBoard: React.FC<CampaignBoardProps> = ({
  campaign,
  savedCampaigns,
  isGeneratingAnchor,
  isGeneratingBlueprint,
  globalError,
  onRegenerateAnchor,
  onShootAllMediums,
  onRegenerateMedium,
  onLoadCampaign,
  onDeleteCampaign,
  onDismissError,
}) => {
  const [refineOpenId, setRefineOpenId] = useState<MediumId | null>(null);
  const [refineDrafts, setRefineDrafts] = useState<Partial<Record<MediumId, string>>>({});
  const [lightboxItem, setLightboxItem] = useState<{
    title: string;
    subtitle: string;
    aspectRatio: string;
    asset: GeneratedAsset;
    mediumId?: MediumId;
  } | null>(null);

  const brandTitle =
    campaign.blueprint?.brandName || campaign.productName || 'Untitled Product';

  const readyShotCount = campaign.selectedMediums.filter(
    (id) => campaign.shots[id]?.status === 'ready' && campaign.shots[id]?.asset
  ).length;

  const hasBlueprintOrAnchor = Boolean(
    campaign.blueprint || campaign.anchorAsset || isGeneratingBlueprint || isGeneratingAnchor
  );

  return (
    <main className="flex-1 min-w-0 bg-[#F7F6F2] p-6 lg:p-10 space-y-12">
      {globalError && (
        <div
          role="alert"
          className="flex items-start justify-between gap-4 rounded-xl border border-[#D9381E]/30 bg-white px-5 py-4 text-sm text-[#141413]"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D9381E]" />
            <div>
              <p className="font-semibold text-[#141413]">Generation Notice</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#64625D]">{globalError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="text-xs font-medium text-[#64625D] hover:text-[#141413] whitespace-nowrap cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Section 01: Canonical Product Anchor & Blueprint */}
      <section id="anchor-section" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <p className="text-xs font-medium text-[#64625D]">
              01. Canonical Consistency Anchor
            </p>
            <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-[#141413]">
              {hasBlueprintOrAnchor ? brandTitle : 'Product Anchor & Brand Blueprint'}
            </h2>
          </div>

          {campaign.anchorAsset && (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onRegenerateAnchor}
                disabled={isGeneratingAnchor}
                className="flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#141413] transition-colors hover:border-[#141413] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isGeneratingAnchor ? 'animate-spin' : ''}`} />
                <span>Re-shoot Anchor</span>
              </button>
              <button
                type="button"
                onClick={onShootAllMediums}
                disabled={isGeneratingAnchor || campaign.selectedMediums.length === 0}
                className="flex items-center gap-1.5 rounded-lg bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2A2927] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Shoot All Mediums</span>
              </button>
            </div>
          )}
        </div>

        {!hasBlueprintOrAnchor ? (
          <div className="rounded-xl border border-stone-200 bg-white p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="aspect-square max-w-[220px] w-full mx-auto md:mx-0 rounded-lg border border-dashed border-stone-300 bg-[#F7F6F2] flex flex-col items-center justify-center p-5 text-center">
                <span className="font-mono text-xs text-[#64625D]">1:1 Studio Anchor</span>
                <p className="mt-2 text-xs leading-relaxed text-[#8A8780]">
                  Locked product reference generated before any medium shot.
                </p>
              </div>
              <div className="md:col-span-2 space-y-3">
                <h3 className="font-display text-lg font-semibold text-[#141413]">
                  How product consistency works
                </h3>
                <p className="text-sm leading-relaxed text-[#64625D]">
                  First, Gemini 2.5 Flash translates your brief into an exact physical specification
                  and campaign headline. Next, Nano-Banana shoots a clean 1:1 studio anchor of your
                  product. Every billboard, newspaper print, and social post then references that
                  locked anchor image so materials, proportions, and labels stay identical—with zero
                  people in any frame.
                </p>
                <p className="text-xs font-medium text-[#64625D]">
                  Pick a starter brief on the left or describe your own product to begin.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-6 items-stretch">
            <div className="rounded-xl border border-stone-200 bg-white p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-[#64625D] mb-3">
                <span className="font-semibold text-[#141413]">Studio Anchor</span>
                <span className="font-mono tabular-nums">1:1 · Reference</span>
              </div>

              <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-stone-200 bg-[#F2F0EB]">
                {isGeneratingAnchor ? (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 p-4 text-center">
                    <Loader2 className="h-5 w-5 animate-spin text-[#D9381E]" />
                    <span className="text-xs font-medium text-[#64625D]">
                      Shooting product anchor via Nano-Banana...
                    </span>
                  </div>
                ) : campaign.anchorAsset ? (
                  <img
                    src={campaign.anchorAsset.dataUrl}
                    alt={`${brandTitle} studio anchor`}
                    referrerPolicy="no-referrer"
                    onClick={() =>
                      setLightboxItem({
                        title: 'Canonical Studio Anchor',
                        subtitle: campaign.blueprint?.materialFinishNotes || campaign.productDescription,
                        aspectRatio: '1:1',
                        asset: campaign.anchorAsset!,
                      })
                    }
                    className="h-full w-full object-cover cursor-zoom-in"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-4 text-center text-xs text-[#8A8780]">
                    Awaiting anchor render
                  </div>
                )}
              </div>

              {campaign.anchorAsset && (
                <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxItem({
                        title: 'Canonical Studio Anchor',
                        subtitle: campaign.blueprint?.materialFinishNotes || campaign.productDescription,
                        aspectRatio: '1:1',
                        asset: campaign.anchorAsset!,
                      })
                    }
                    className="flex items-center gap-1 text-xs font-medium text-[#64625D] hover:text-[#141413] cursor-pointer"
                  >
                    <Expand className="h-3.5 w-3.5" />
                    <span>Inspect</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadDataUrl(
                        campaign.anchorAsset!.dataUrl,
                        `${slugifyFilename(brandTitle)}-anchor.png`
                      )
                    }
                    className="flex items-center gap-1 text-xs font-medium text-[#64625D] hover:text-[#141413] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PNG</span>
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-stone-200 bg-white p-6 flex flex-col justify-between gap-6">
              {isGeneratingBlueprint && !campaign.blueprint ? (
                <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-3 text-center">
                  <Loader2 className="h-5 w-5 animate-spin text-[#D9381E]" />
                  <p className="text-sm font-medium text-[#141413]">
                    Drafting canonical product spec and medium directives...
                  </p>
                </div>
              ) : campaign.blueprint ? (
                <>
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-[#64625D]">Campaign Headline</p>
                        <p className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] text-balance">
                          “{campaign.blueprint.tagline}”
                        </p>
                      </div>
                      <span className="text-xs text-[#64625D]">
                        Zero-People Policy · Verified
                      </span>
                    </div>

                    <div className="border-t border-stone-100 pt-4">
                      <h3 className="text-xs font-semibold text-[#141413]">
                        Locked Physical Specification
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#3F3E3A]">
                        {campaign.blueprint.canonicalVisualSpec}
                      </p>
                      {campaign.blueprint.materialFinishNotes && (
                        <p className="mt-2 text-xs text-[#64625D]">
                          Materials · {campaign.blueprint.materialFinishNotes}
                        </p>
                      )}
                    </div>
                  </div>

                  {campaign.blueprint.palette?.length > 0 && (
                    <div className="border-t border-stone-100 pt-4">
                      <p className="text-xs font-semibold text-[#141413] mb-2.5">
                        Brand Color System
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {campaign.blueprint.palette.slice(0, 3).map((swatch, idx) => (
                          <div
                            key={`${swatch.hex}-${idx}`}
                            className="flex items-center gap-3 rounded-lg border border-stone-200 bg-[#F7F6F2] px-3 py-2"
                          >
                            <span
                              className="h-7 w-7 shrink-0 rounded border border-black/10"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-[#141413] truncate">
                                {swatch.name}
                              </p>
                              <p className="font-mono text-[11px] text-[#64625D] truncate">
                                {swatch.hex} · {swatch.role}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </div>
        )}
      </section>

      {/* Section 02: Multi-Medium Campaign Board */}
      <section id="campaign-board" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <p className="text-xs font-medium text-[#64625D]">
              02. Multi-Medium Campaign Board
            </p>
            <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-[#141413]">
              Consistent Product Rollout ({readyShotCount}/{campaign.selectedMediums.length})
            </h2>
          </div>

          {readyShotCount > 0 && (
            <button
              type="button"
              onClick={() => exportCampaignLookbook(campaign)}
              className="flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-[#141413] transition-colors hover:border-[#141413] whitespace-nowrap cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Export Lookbook</span>
            </button>
          )}
        </div>

        {campaign.selectedMediums.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#141413]">No mediums selected</p>
            <p className="mt-1 text-xs text-[#64625D]">
              Select at least one medium in the left brief panel to compose your campaign board.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {campaign.selectedMediums.map((mediumId) => {
              const def = MEDIUM_CATALOG.find((m) => m.id === mediumId);
              if (!def) return null;

              const shot = campaign.shots[mediumId];
              const directive = campaign.blueprint?.mediumDirectives?.find(
                (d) => d.mediumId === mediumId
              );
              const isWide = def.aspectRatio === '16:9';
              const isRefining = refineOpenId === mediumId;
              const draftText = refineDrafts[mediumId] ?? shot?.customInstruction ?? '';

              return (
                <article
                  key={mediumId}
                  className={`rounded-xl border border-stone-200 bg-white p-5 space-y-4 ${
                    isWide ? 'md:col-span-2' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[#141413]">
                        {def.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#64625D] truncate">
                        {directive?.headline
                          ? `“${directive.headline}” · ${def.subtitle}`
                          : def.subtitle}
                      </p>
                    </div>
                    <div className="font-mono text-xs tabular-nums text-[#64625D] shrink-0">
                      {def.aspectRatio}
                      {shot?.asset ? ` · ${shot.asset.imageSize}` : ''}
                      {' · '}
                      {(shot?.asset?.modelUsed || campaign.modelId) === 'gemini-nano-banana-3'
                        ? 'Nano-Banana 3'
                        : 'Nano-Banana Lite'}
                    </div>
                  </div>

                  <div
                    className={`relative w-full overflow-hidden rounded-lg border border-stone-200 bg-[#F2F0EB] ${aspectClass(
                      def.aspectRatio
                    )}`}
                  >
                    {shot?.status === 'generating' ? (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 p-6 text-center">
                        <Loader2 className="h-5 w-5 animate-spin text-[#D9381E]" />
                        <p className="text-xs font-semibold text-[#141413]">
                          Rendering {def.title}
                        </p>
                        <p className="max-w-xs text-xs text-[#64625D]">
                          Anchoring exact product geometry with zero people...
                        </p>
                      </div>
                    ) : shot?.status === 'error' ? (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
                        <AlertCircle className="h-5 w-5 text-[#D9381E]" />
                        <p className="max-w-sm text-xs leading-relaxed text-[#64625D]">
                          {shot.errorMessage || 'Could not generate this medium shot.'}
                        </p>
                        {campaign.anchorAsset && (
                          <button
                            type="button"
                            onClick={() => onRegenerateMedium(mediumId)}
                            className="rounded-lg bg-[#141413] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#2A2927] cursor-pointer"
                          >
                            Retry Shot
                          </button>
                        )}
                      </div>
                    ) : shot?.asset ? (
                      <img
                        src={shot.asset.dataUrl}
                        alt={`${brandTitle} — ${def.title}`}
                        referrerPolicy="no-referrer"
                        onClick={() =>
                          setLightboxItem({
                            title: def.title,
                            subtitle: directive?.environmentNote || def.subtitle,
                            aspectRatio: def.aspectRatio,
                            asset: shot.asset!,
                            mediumId,
                          })
                        }
                        className="h-full w-full object-cover transition-transform duration-200 hover:scale-[1.01] cursor-zoom-in"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center">
                        <span className="font-mono text-xs text-[#64625D]">
                          {def.title} · {def.aspectRatio}
                        </span>
                        <p className="max-w-xs text-xs text-[#8A8780]">
                          {campaign.anchorAsset
                            ? 'Anchor ready — click Re-shoot to render this medium.'
                            : 'Ready to render once campaign starts.'}
                        </p>
                        {campaign.anchorAsset && (
                          <button
                            type="button"
                            onClick={() => onRegenerateMedium(mediumId)}
                            className="mt-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#141413] hover:border-[#141413] cursor-pointer"
                          >
                            Shoot Medium
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {shot?.asset && (
                    <div className="space-y-3 pt-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxItem({
                                title: def.title,
                                subtitle: directive?.environmentNote || def.subtitle,
                                aspectRatio: def.aspectRatio,
                                asset: shot.asset!,
                                mediumId,
                              })
                            }
                            className="flex items-center gap-1.5 rounded-md border border-stone-200 bg-[#F7F6F2] px-2.5 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413] whitespace-nowrap cursor-pointer"
                          >
                            <Expand className="h-3.5 w-3.5" />
                            <span>Inspect</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setRefineOpenId((prev) => (prev === mediumId ? null : mediumId))
                            }
                            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                              isRefining
                                ? 'border-[#141413] bg-[#141413] text-white'
                                : 'border-stone-200 bg-[#F7F6F2] text-[#141413] hover:border-[#141413]'
                            }`}
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" />
                            <span>Refine</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onRegenerateMedium(mediumId)}
                            className="flex items-center gap-1.5 rounded-md border border-stone-200 bg-[#F7F6F2] px-2.5 py-1.5 text-xs font-medium text-[#141413] hover:border-[#141413] whitespace-nowrap cursor-pointer"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            <span>Re-shoot</span>
                          </button>

                          {campaign.modelId === 'gemini-nano-banana-3' &&
                            shot.asset.imageSize !== '2K' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onRegenerateMedium(mediumId, {
                                    customInstruction: shot.customInstruction,
                                    imageSize: '2K',
                                  })
                                }
                                className="rounded-md border border-stone-200 bg-[#F7F6F2] px-2.5 py-1.5 font-mono text-xs font-medium text-[#141413] hover:border-[#141413] whitespace-nowrap cursor-pointer"
                              >
                                2K Render
                              </button>
                            )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            downloadDataUrl(
                              shot.asset!.dataUrl,
                              `${slugifyFilename(brandTitle)}-${mediumId}.png`
                            )
                          }
                          className="flex items-center gap-1.5 rounded-md bg-[#141413] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2A2927] whitespace-nowrap cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download</span>
                        </button>
                      </div>

                      {isRefining && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            setRefineOpenId(null);
                            onRegenerateMedium(mediumId, {
                              customInstruction: draftText,
                              imageSize: shot.asset?.imageSize,
                            });
                          }}
                          className="flex flex-col sm:flex-row gap-2 border-t border-stone-100 pt-3"
                        >
                          <input
                            type="text"
                            value={draftText}
                            onChange={(e) =>
                              setRefineDrafts((prev) => ({
                                ...prev,
                                [mediumId]: e.target.value,
                              }))
                            }
                            placeholder="e.g. Moody overcast twilight, wet basalt surface, warmer rim light..."
                            className="flex-1 rounded-lg border border-stone-200 bg-[#F7F6F2] px-3 py-2 text-xs text-[#141413] placeholder:text-[#8A8780] focus:border-[#D9381E] focus:bg-white focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="rounded-lg bg-[#D9381E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#BE2E17] whitespace-nowrap cursor-pointer"
                          >
                            Apply & Re-shoot
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Section 03: Saved Campaigns Archive */}
      <section id="saved-campaigns" className="space-y-5 pt-4">
        <div className="border-b border-stone-200 pb-4">
          <p className="text-xs font-medium text-[#64625D]">03. Local Campaign Archive</p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-[#141413]">
            Saved Brand Campaigns
          </h2>
        </div>

        {savedCampaigns.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#141413]">No saved campaigns yet</p>
            <p className="mt-1 text-xs text-[#64625D]">
              Generated campaigns are automatically stored locally so you can return and re-shoot
              anytime.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {savedCampaigns.map((item) => {
              const title = item.blueprint?.brandName || item.productName || 'Untitled Product';
              const readyCount = item.selectedMediums.filter(
                (m) => item.shots[m]?.status === 'ready'
              ).length;
              const isCurrent = item.id === campaign.id;

              return (
                <div
                  key={item.id}
                  className={`flex items-center gap-4 rounded-xl border bg-white p-4 transition-colors ${
                    isCurrent ? 'border-[#141413]' : 'border-stone-200'
                  }`}
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-[#F2F0EB]">
                    {item.anchorAsset ? (
                      <img
                        src={item.anchorAsset.dataUrl}
                        alt={title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-mono text-[10px] text-[#8A8780]">
                        Draft
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#141413] truncate">{title}</h3>
                    <p className="mt-0.5 font-mono text-xs tabular-nums text-[#64625D]">
                      {readyCount}/{item.selectedMediums.length} shots ·{' '}
                      {new Date(item.updatedAt).toLocaleDateString()}
                    </p>
                    <div className="mt-2.5 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onLoadCampaign(item.id)}
                        className="flex items-center gap-1 text-xs font-semibold text-[#D9381E] hover:underline cursor-pointer"
                      >
                        <span>{isCurrent ? 'Active' : 'Open'}</span>
                        {!isCurrent && <ArrowUpRight className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCampaign(item.id)}
                        aria-label={`Delete ${title}`}
                        className="flex items-center gap-1 text-xs text-[#64625D] hover:text-[#141413] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {lightboxItem && (
        <LightboxModal
          title={lightboxItem.title}
          subtitle={lightboxItem.subtitle}
          aspectRatio={lightboxItem.aspectRatio}
          asset={lightboxItem.asset}
          brandName={brandTitle}
          onClose={() => setLightboxItem(null)}
          onRegenerate={
            lightboxItem.mediumId
              ? () => onRegenerateMedium(lightboxItem.mediumId!)
              : onRegenerateAnchor
          }
        />
      )}
    </main>
  );
};
