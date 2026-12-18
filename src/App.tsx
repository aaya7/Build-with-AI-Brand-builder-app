import { useCallback, useEffect, useRef, useState } from 'react';
import { BriefPanel } from './components/BriefPanel';
import { CampaignBoard } from './components/CampaignBoard';
import { TopBar } from './components/TopBar';
import { MEDIUM_CATALOG, STARTER_BRIEFS } from './data/mediums';
import type {
  BrandBlueprint,
  BrandCampaign,
  GeneratedAsset,
  MediumId,
  NanoBananaModel,
} from './types/brand';
import {
  deleteCampaignFromDb,
  loadCampaignsFromDb,
  saveCampaignToDb,
} from './utils/storage';

function createEmptyCampaign(): BrandCampaign {
  const defaultMediums = MEDIUM_CATALOG.filter((m) => m.defaultSelected).map((m) => m.id);
  const now = Date.now();
  return {
    id: `camp-${now}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
    updatedAt: now,
    productName: '',
    productDescription: '',
    aestheticTone: '',
    modelId: 'gemini-nano-banana-3',
    selectedMediums: defaultMediums,
    uploadedReferenceDataUrl: null,
    blueprint: null,
    anchorAsset: null,
    shots: {},
  };
}

export default function App() {
  const [campaign, setCampaign] = useState<BrandCampaign>(() => createEmptyCampaign());
  const [savedCampaigns, setSavedCampaigns] = useState<BrandCampaign[]>([]);
  const [isGeneratingBlueprint, setIsGeneratingBlueprint] = useState(false);
  const [isGeneratingAnchor, setIsGeneratingAnchor] = useState(false);
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [progressLabel, setProgressLabel] = useState<string | null>(null);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const campaignRef = useRef(campaign);
  campaignRef.current = campaign;

  useEffect(() => {
    loadCampaignsFromDb().then((items) => {
      setSavedCampaigns(items);
    });
  }, []);

  const persistCampaign = useCallback(async (updated: BrandCampaign) => {
    const stamped: BrandCampaign = { ...updated, updatedAt: Date.now() };
    await saveCampaignToDb(stamped);
    setSavedCampaigns((prev) => {
      const filtered = prev.filter((c) => c.id !== stamped.id);
      return [stamped, ...filtered].sort((a, b) => b.updatedAt - a.updatedAt);
    });
  }, []);

  const updateCampaign = useCallback((updater: (prev: BrandCampaign) => BrandCampaign) => {
    setCampaign((prev) => {
      const next = updater(prev);
      campaignRef.current = next;
      return next;
    });
  }, []);

  const shootSingleMedium = useCallback(
    async (
      mediumId: MediumId,
      targetCampaign: BrandCampaign,
      options?: { customInstruction?: string; imageSize?: '1K' | '2K' }
    ): Promise<GeneratedAsset | null> => {
      if (!targetCampaign.anchorAsset || !targetCampaign.blueprint) return null;

      updateCampaign((prev) => ({
        ...prev,
        shots: {
          ...prev.shots,
          [mediumId]: {
            mediumId,
            status: 'generating',
            asset: prev.shots[mediumId]?.asset || null,
            customInstruction: options?.customInstruction ?? prev.shots[mediumId]?.customInstruction,
          },
        },
      }));

      try {
        const directive = targetCampaign.blueprint.mediumDirectives?.find(
          (d) => d.mediumId === mediumId
        );

        const res = await fetch('/api/brand/medium', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mediumId,
            brandName: targetCampaign.blueprint.brandName,
            tagline: targetCampaign.blueprint.tagline,
            canonicalVisualSpec: targetCampaign.blueprint.canonicalVisualSpec,
            aestheticTone: targetCampaign.aestheticTone,
            directive,
            anchorBase64: targetCampaign.anchorAsset.base64,
            anchorMimeType: targetCampaign.anchorAsset.mimeType,
            customInstruction: options?.customInstruction,
            modelId: targetCampaign.modelId,
            imageSize: options?.imageSize || '1K',
          }),
        });

        const payload = (await res.json()) as { asset?: GeneratedAsset; error?: string };
        if (!res.ok || !payload.asset) {
          throw new Error(payload.error || 'Failed to render medium shot.');
        }

        const asset = payload.asset;
        updateCampaign((prev) => {
          const next: BrandCampaign = {
            ...prev,
            updatedAt: Date.now(),
            shots: {
              ...prev.shots,
              [mediumId]: {
                mediumId,
                status: 'ready',
                asset,
                customInstruction:
                  options?.customInstruction ?? prev.shots[mediumId]?.customInstruction,
              },
            },
          };
          void persistCampaign(next);
          return next;
        });
        return asset;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to render medium shot.';
        updateCampaign((prev) => ({
          ...prev,
          shots: {
            ...prev.shots,
            [mediumId]: {
              mediumId,
              status: 'error',
              asset: prev.shots[mediumId]?.asset || null,
              errorMessage: msg,
              customInstruction:
                options?.customInstruction ?? prev.shots[mediumId]?.customInstruction,
            },
          },
        }));
        return null;
      }
    },
    [persistCampaign, updateCampaign]
  );

  const runMediumBatch = useCallback(
    async (baseCampaign: BrandCampaign) => {
      if (!baseCampaign.anchorAsset || !baseCampaign.blueprint) return;
      setIsBatchRunning(true);
      const mediums = baseCampaign.selectedMediums;

      // Mark all selected mediums as generating immediately for clear visual feedback
      updateCampaign((prev) => {
        const nextShots = { ...prev.shots };
        for (const id of mediums) {
          nextShots[id] = {
            mediumId: id,
            status: 'generating',
            asset: nextShots[id]?.asset || null,
            customInstruction: nextShots[id]?.customInstruction,
          };
        }
        return { ...prev, shots: nextShots };
      });

      // Run in pairs to balance speed with API quota safety
      const concurrency = 2;
      let completed = 0;
      for (let i = 0; i < mediums.length; i += concurrency) {
        const chunk = mediums.slice(i, i + concurrency);
        setProgressLabel(
          `Shooting mediums (${Math.min(completed + 1, mediums.length)}/${mediums.length})...`
        );
        await Promise.all(
          chunk.map(async (id) => {
            await shootSingleMedium(id, campaignRef.current);
            completed += 1;
          })
        );
      }

      setProgressLabel(null);
      setIsBatchRunning(false);
    },
    [shootSingleMedium, updateCampaign]
  );

  const handleGenerateCampaign = async () => {
    setGlobalError(null);
    setIsBatchRunning(true);
    setIsGeneratingBlueprint(true);
    setProgressLabel('Drafting product blueprint...');

    try {
      const current = campaignRef.current;
      const blueprintRes = await fetch('/api/brand/blueprint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: current.productName,
          productDescription: current.productDescription,
          aestheticTone: current.aestheticTone,
          mediums: current.selectedMediums,
          referenceImageDataUrl: current.uploadedReferenceDataUrl,
        }),
      });

      const blueprintData = (await blueprintRes.json()) as {
        blueprint?: BrandBlueprint;
        error?: string;
      };
      if (!blueprintRes.ok || !blueprintData.blueprint) {
        throw new Error(blueprintData.error || 'Could not generate product blueprint.');
      }

      const blueprint = blueprintData.blueprint;
      updateCampaign((prev) => ({
        ...prev,
        blueprint,
        productName: prev.productName.trim() || blueprint.brandName,
        anchorAsset: null,
        shots: {},
      }));
      setIsGeneratingBlueprint(false);

      // Stage 2: Generate Canonical Studio Anchor
      setIsGeneratingAnchor(true);
      setProgressLabel('Shooting canonical studio anchor...');

      const anchorRes = await fetch('/api/brand/anchor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: blueprint.brandName,
          canonicalVisualSpec: blueprint.canonicalVisualSpec,
          aestheticTone: current.aestheticTone,
          referenceImageDataUrl: current.uploadedReferenceDataUrl,
          modelId: current.modelId,
        }),
      });

      const anchorData = (await anchorRes.json()) as {
        asset?: GeneratedAsset;
        error?: string;
      };
      if (!anchorRes.ok || !anchorData.asset) {
        throw new Error(anchorData.error || 'Could not generate studio anchor image.');
      }

      const withAnchor: BrandCampaign = {
        ...campaignRef.current,
        blueprint,
        anchorAsset: anchorData.asset,
        updatedAt: Date.now(),
      };
      updateCampaign(() => withAnchor);
      await persistCampaign(withAnchor);
      setIsGeneratingAnchor(false);

      // Stage 3: Shoot every selected medium anchored to that exact product shot
      await runMediumBatch(withAnchor);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Campaign generation failed.';
      setGlobalError(msg);
      setIsGeneratingBlueprint(false);
      setIsGeneratingAnchor(false);
      setIsBatchRunning(false);
      setProgressLabel(null);
    }
  };

  const handleRegenerateAnchor = async () => {
    const current = campaignRef.current;
    if (!current.blueprint) return;

    setGlobalError(null);
    setIsGeneratingAnchor(true);

    try {
      const anchorRes = await fetch('/api/brand/anchor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brandName: current.blueprint.brandName,
          canonicalVisualSpec: current.blueprint.canonicalVisualSpec,
          aestheticTone: current.aestheticTone,
          referenceImageDataUrl: current.uploadedReferenceDataUrl,
          modelId: current.modelId,
        }),
      });

      const anchorData = (await anchorRes.json()) as {
        asset?: GeneratedAsset;
        error?: string;
      };
      if (!anchorRes.ok || !anchorData.asset) {
        throw new Error(anchorData.error || 'Could not re-shoot anchor image.');
      }

      const updated: BrandCampaign = {
        ...campaignRef.current,
        anchorAsset: anchorData.asset,
        updatedAt: Date.now(),
      };
      updateCampaign(() => updated);
      await persistCampaign(updated);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : 'Failed to re-shoot anchor.');
    } finally {
      setIsGeneratingAnchor(false);
    }
  };

  const handleApplyStarter = (starterId: string) => {
    const starter = STARTER_BRIEFS.find((s) => s.id === starterId);
    if (!starter) return;
    setGlobalError(null);
    updateCampaign((prev) => ({
      ...prev,
      productName: starter.productName,
      productDescription: starter.productDescription,
      aestheticTone: starter.aestheticTone,
      uploadedReferenceDataUrl: null,
    }));
  };

  const handleToggleMedium = (id: MediumId) => {
    updateCampaign((prev) => {
      const exists = prev.selectedMediums.includes(id);
      const next = exists
        ? prev.selectedMediums.filter((m) => m !== id)
        : [...prev.selectedMediums, id];
      return { ...prev, selectedMediums: next };
    });
  };

  const handleNewCampaign = () => {
    setGlobalError(null);
    setProgressLabel(null);
    setIsBatchRunning(false);
    setIsGeneratingAnchor(false);
    setIsGeneratingBlueprint(false);
    setCampaign(createEmptyCampaign());
  };

  const handleLoadCampaign = (id: string) => {
    const found = savedCampaigns.find((c) => c.id === id);
    if (!found) return;
    setGlobalError(null);
    setCampaign(found);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteCampaign = async (id: string) => {
    await deleteCampaignFromDb(id);
    setSavedCampaigns((prev) => prev.filter((c) => c.id !== id));
    if (campaignRef.current.id === id) {
      setCampaign(createEmptyCampaign());
    }
  };

  const isAnyBusy = isBatchRunning || isGeneratingAnchor || isGeneratingBlueprint;

  return (
    <div id="studio-top" className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#141413]">
      <TopBar onNewCampaign={handleNewCampaign} savedCount={savedCampaigns.length} />

      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row">
        <BriefPanel
          productName={campaign.productName}
          productDescription={campaign.productDescription}
          aestheticTone={campaign.aestheticTone}
          selectedMediums={campaign.selectedMediums}
          modelId={campaign.modelId}
          uploadedReferenceDataUrl={campaign.uploadedReferenceDataUrl}
          isGenerating={isAnyBusy}
          progressLabel={progressLabel}
          onChangeProductName={(val) =>
            updateCampaign((prev) => ({ ...prev, productName: val }))
          }
          onChangeProductDescription={(val) =>
            updateCampaign((prev) => ({ ...prev, productDescription: val }))
          }
          onChangeAestheticTone={(val) =>
            updateCampaign((prev) => ({ ...prev, aestheticTone: val }))
          }
          onToggleMedium={handleToggleMedium}
          onChangeModel={(model: NanoBananaModel) =>
            updateCampaign((prev) => ({ ...prev, modelId: model }))
          }
          onUploadReference={(dataUrl) =>
            updateCampaign((prev) => ({ ...prev, uploadedReferenceDataUrl: dataUrl }))
          }
          onApplyStarter={handleApplyStarter}
          onGenerateCampaign={handleGenerateCampaign}
        />

        <CampaignBoard
          campaign={campaign}
          savedCampaigns={savedCampaigns}
          isGeneratingAnchor={isGeneratingAnchor}
          isGeneratingBlueprint={isGeneratingBlueprint}
          globalError={globalError}
          onRegenerateAnchor={handleRegenerateAnchor}
          onShootAllMediums={() => runMediumBatch(campaignRef.current)}
          onRegenerateMedium={(mediumId, options) =>
            void shootSingleMedium(mediumId, campaignRef.current, options)
          }
          onLoadCampaign={handleLoadCampaign}
          onDeleteCampaign={handleDeleteCampaign}
          onDismissError={() => setGlobalError(null)}
        />
      </div>
    </div>
  );
}
