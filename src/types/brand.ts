export type NanoBananaModel = 'gemini-nano-banana-3' | 'gemini-3.1-flash-lite-image';

export type MediumId =
  | 'billboard'
  | 'newspaper'
  | 'social'
  | 'transit'
  | 'magazine'
  | 'retail'
  | 'packaging'
  | 'poster';

export type AspectRatioOption = '16:9' | '3:4' | '1:1' | '4:3';

export interface MediumDefinition {
  id: MediumId;
  title: string;
  subtitle: string;
  aspectRatio: AspectRatioOption;
  defaultSelected: boolean;
}

export interface BrandColorSwatch {
  name: string;
  hex: string;
  role: string;
}

export interface MediumCopyDirective {
  mediumId: MediumId;
  headline: string;
  subline: string;
  environmentNote: string;
}

export interface BrandBlueprint {
  brandName: string;
  tagline: string;
  canonicalVisualSpec: string;
  materialFinishNotes: string;
  palette: BrandColorSwatch[];
  mediumDirectives: MediumCopyDirective[];
}

export interface GeneratedAsset {
  dataUrl: string;
  base64: string;
  mimeType: string;
  modelUsed: NanoBananaModel;
  imageSize: '1K' | '2K';
  promptUsed: string;
  updatedAt: number;
}

export interface MediumShotState {
  mediumId: MediumId;
  status: 'idle' | 'generating' | 'ready' | 'error';
  asset: GeneratedAsset | null;
  errorMessage?: string;
  customInstruction?: string;
}

export interface BrandCampaign {
  id: string;
  createdAt: number;
  updatedAt: number;
  productName: string;
  productDescription: string;
  aestheticTone: string;
  modelId: NanoBananaModel;
  selectedMediums: MediumId[];
  uploadedReferenceDataUrl: string | null;
  blueprint: BrandBlueprint | null;
  anchorAsset: GeneratedAsset | null;
  shots: Partial<Record<MediumId, MediumShotState>>;
}
