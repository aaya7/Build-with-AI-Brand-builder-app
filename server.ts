import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    timeout: 180_000,
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const NO_PEOPLE_DIRECTIVE =
  'ABSOLUTE NO-PEOPLE RULE: There must be ZERO people, zero human figures, zero faces, zero hands, zero fingers, zero silhouettes, zero pedestrians, zero drivers, and zero reflections of humans anywhere in the scene or inside any printed/displayed advertisement. Every environment must be completely uninhabited.';

interface MediumPromptRecipe {
  title: string;
  aspectRatio: '16:9' | '3:4' | '1:1' | '4:3';
  sceneBuilder: (args: {
    brandName: string;
    tagline: string;
    canonicalVisualSpec: string;
    aestheticTone: string;
    headline: string;
    subline: string;
    environmentNote: string;
  }) => string;
}

const MEDIUM_RECIPES: Record<string, MediumPromptRecipe> = {
  billboard: {
    title: 'Highway Billboard',
    aspectRatio: '16:9',
    sceneBuilder: ({ brandName, tagline, canonicalVisualSpec, aestheticTone, headline, environmentNote }) =>
      `Wide-angle architectural photograph of a monumental outdoor roadside steel-truss billboard standing beside an empty, quiet desert-coastal highway overlook at golden hour twilight. On the crisp billboard canvas is a high-contrast commercial advertisement featuring the EXACT product from the reference image (${canonicalVisualSpec}), rendered large and heroically on a clean editorial layout with sharp modern typography reading "${brandName.toUpperCase()}" and "${headline || tagline}". ${environmentNote}. Visual tone: ${aestheticTone}. Realistic evening sky, subtle roadside terrain, empty asphalt road with zero cars containing people and zero pedestrians.`,
  },
  newspaper: {
    title: 'Broadsheet Newspaper',
    aspectRatio: '3:4',
    sceneBuilder: ({ brandName, tagline, canonicalVisualSpec, aestheticTone, headline, subline, environmentNote }) =>
      `Overhead editorial studio photograph of an authentic folded morning broadsheet newspaper lying flat on an empty dark walnut cafe table beside a single untouched ceramic espresso cup and soft morning window shadows. Open on the visible newsprint page is a full-page luxury print advertisement showcasing the EXACT product from the reference image (${canonicalVisualSpec}), rendered cleanly on textured off-white newsprint ink with refined newspaper editorial typography reading "${brandName}" and "${headline || tagline}" and subline "${subline}". ${environmentNote}. Tone: ${aestheticTone}. Completely empty cafe table with zero hands, zero people, and zero silhouettes.`,
  },
  social: {
    title: 'Social Feed Post',
    aspectRatio: '1:1',
    sceneBuilder: ({ brandName, canonicalVisualSpec, aestheticTone, environmentNote }) =>
      `Square 1:1 flagship brand campaign still-life photograph composed for an editorial social feed post. The EXACT product from the reference image (${canonicalVisualSpec}) stands centered as the undisputed focal hero atop a sculpted honed travertine and brushed architectural stone plinth. Dramatic, crisp directional daylight casts clean geometric shadows across a tactile minimalist backdrop tailored to ${brandName}. ${environmentNote}. Aesthetic tone: ${aestheticTone}. Pure object photography, ultra-sharp material fidelity, zero text overlays unless part of the product itself, strictly zero hands or human presence.`,
  },
  transit: {
    title: 'Transit Lightbox',
    aspectRatio: '3:4',
    sceneBuilder: ({ brandName, tagline, canonicalVisualSpec, aestheticTone, headline, environmentNote }) =>
      `Architectural street-level photograph at blue hour of a sleek matte-black steel and glass illuminated transit shelter lightbox standing along an empty, rain-slicked modernist city avenue. Inside the glowing backlit poster frame is a museum-grade vertical campaign poster showcasing the EXACT product from the reference image (${canonicalVisualSpec}) with clean Swiss-inspired typography reading "${brandName}" and "${headline || tagline}". ${environmentNote}. Visual tone: ${aestheticTone}. Reflections of warm streetlamps on wet pavement, completely deserted boulevard with zero pedestrians, zero commuters, and zero human silhouettes.`,
  },
  magazine: {
    title: 'Editorial Magazine',
    aspectRatio: '4:3',
    sceneBuilder: ({ brandName, tagline, canonicalVisualSpec, aestheticTone, headline, subline, environmentNote }) =>
      `Natural daylight studio photograph looking down at an open luxury design magazine double-page spread resting flat on a warm limestone architect desk. The right page features a full-bleed high-gloss editorial campaign photograph of the EXACT product from the reference image (${canonicalVisualSpec}), paired on the facing page with clean typographic layout reading "${brandName}" — "${headline || tagline}" and minimal column copy "${subline}". ${environmentNote}. Tone: ${aestheticTone}. Crisp paper gutter shadow, soft natural window light, zero hands or people.`,
  },
  retail: {
    title: 'Flagship Window',
    aspectRatio: '4:3',
    sceneBuilder: ({ brandName, tagline, canonicalVisualSpec, aestheticTone, environmentNote }) =>
      `Architectural dusk photograph of a minimalist flagship boutique storefront window framed in dark bronze and travertine stone. Inside the softly illuminated glass vitrine, the physical EXACT product from the reference image (${canonicalVisualSpec}) sits prominently on a monolithic architectural pedestal under precision museum spotlighting, with subtle etched window lettering "${brandName} — ${tagline}". ${environmentNote}. Tone: ${aestheticTone}. Quiet empty sidewalk outside, clean glass reflections of architecture only, zero passersby and zero reflections of people.`,
  },
  packaging: {
    title: 'Unboxing & Packaging',
    aspectRatio: '1:1',
    sceneBuilder: ({ brandName, tagline, canonicalVisualSpec, aestheticTone, environmentNote }) =>
      `High-craft 1:1 studio product photograph of bespoke luxury brand packaging on an empty oak studio table: the EXACT product from the reference image (${canonicalVisualSpec}) rests beside its custom-fitted embossed rigid presentation box and molded architectural cradle stamped subtly with "${brandName}" and "${tagline}". ${environmentNote}. Tone: ${aestheticTone}. Tactile paper grain, crisp studio side-lighting, zero hands or people.`,
  },
  poster: {
    title: 'Street Poster',
    aspectRatio: '3:4',
    sceneBuilder: ({ brandName, tagline, canonicalVisualSpec, aestheticTone, headline, environmentNote }) =>
      `Daylight architectural photograph of a large crisp vertical campaign poster neatly mounted on a smooth raw board-formed concrete gallery wall in morning sunlight. The printed poster showcases the EXACT product from the reference image (${canonicalVisualSpec}) in bold graphic composition with refined display typography "${brandName}" and "${headline || tagline}". ${environmentNote}. Tone: ${aestheticTone}. Subtle architectural shadow from an unseen roofline, empty concrete plaza, zero pedestrians or people.`,
  },
};

function sanitizeModelId(requested?: string): 'gemini-nano-banana-3' | 'gemini-3.1-flash-lite-image' {
  if (requested === 'gemini-3.1-flash-lite-image') {
    return 'gemini-3.1-flash-lite-image';
  }
  return 'gemini-nano-banana-3';
}

function extractImageFromInteraction(interaction: {
  output_image?: { data?: string; mime_type?: string };
  steps?: Array<{
    type?: string;
    content?: Array<{ type?: string; data?: string; mime_type?: string }>;
  }>;
}): { data: string; mimeType: string } | null {
  if (interaction.output_image?.data) {
    return {
      data: interaction.output_image.data,
      mimeType: interaction.output_image.mime_type || 'image/png',
    };
  }
  for (const step of interaction.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'image' && block.data) {
          return {
            data: block.data,
            mimeType: block.mime_type || 'image/png',
          };
        }
      }
    }
  }
  return null;
}

function parseDataUrl(dataUrl: string): { data: string; mimeType: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

function formatGeminiError(err: unknown): { status: number; message: string; code: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const statusMatch = raw.match(/\b(400|401|403|404|429|500|503)\b/);
  const parsedStatus = statusMatch ? Number(statusMatch[1]) : 500;

  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || parsedStatus === 403 || parsedStatus === 401) {
    return {
      status: 403,
      code: 'API_KEY_ERROR',
      message: 'API key permission issue. Please verify a valid paid API key is selected in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || parsedStatus === 429) {
    return {
      status: 429,
      code: 'QUOTA_EXCEEDED',
      message: 'Quota or rate limit reached for the Nano-Banana model. Please wait a moment or check your paid API key tier in Settings > Secrets.',
    };
  }
  return {
    status: parsedStatus >= 400 && parsedStatus < 600 ? parsedStatus : 500,
    code: 'GENERATION_FAILED',
    message: raw || 'Image generation failed.',
  };
}

async function withRetry<T>(fn: () => Promise<T>, retries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('429') || msg.includes('503') || msg.includes('500') || msg.includes('ECONNRESET');
      if (!isTransient || attempt === retries) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
    }
  }
  throw lastErr;
}

const app = express();
app.use(express.json({ limit: '30mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/brand/blueprint', async (req, res) => {
  try {
    const {
      productName,
      productDescription,
      aestheticTone,
      mediums,
      referenceImageDataUrl,
    } = req.body as {
      productName?: string;
      productDescription?: string;
      aestheticTone?: string;
      mediums?: string[];
      referenceImageDataUrl?: string | null;
    };

    if (!productDescription?.trim() && !referenceImageDataUrl) {
      res.status(400).json({ error: 'Please describe your product or upload a reference image.' });
      return;
    }

    const mediumList = Array.isArray(mediums) && mediums.length > 0 ? mediums : ['billboard', 'newspaper', 'social'];
    const promptText = `You are a senior creative director and industrial product archivist.
Analyze the product brief below and create a strict Brand Consistency Blueprint so every campaign photograph renders the EXACT SAME physical product across multiple mediums without ever changing its design.

Product Name: ${productName?.trim() || 'Infer a refined brand/product name'}
Product Description: ${productDescription?.trim() || 'Analyze the attached reference photo accurately.'}
Aesthetic Direction / Tone: ${aestheticTone?.trim() || 'Minimalist editorial luxury, tactile materials, architectural lighting'}
Target Mediums: ${mediumList.join(', ')}

CRITICAL RULES:
1. "canonicalVisualSpec" must be an exhaustive, concrete physical specification of the product (exact silhouette, proportions, materials, finishes, surface textures, colors, label/logo placement, hardware details). Describe ONLY the object itself—NEVER mention people, hands, models, or human usage.
2. All "environmentNote" values for every medium MUST describe completely uninhabited architectural or still-life scenes with ZERO people, ZERO hands, ZERO pedestrians.
3. Return valid JSON matching the schema.`;

    const parsedRef = referenceImageDataUrl ? parseDataUrl(referenceImageDataUrl) : null;
    const inputContent = parsedRef
      ? [
          { type: 'image' as const, mime_type: parsedRef.mimeType, data: parsedRef.data },
          { type: 'text' as const, text: promptText },
        ]
      : promptText;

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: 'gemini-2.5-flash',
        input: inputContent,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              brandName: { type: 'string' },
              tagline: { type: 'string' },
              canonicalVisualSpec: { type: 'string' },
              materialFinishNotes: { type: 'string' },
              palette: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    hex: { type: 'string' },
                    role: { type: 'string' },
                  },
                  required: ['name', 'hex', 'role'],
                },
              },
              mediumDirectives: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    mediumId: { type: 'string' },
                    headline: { type: 'string' },
                    subline: { type: 'string' },
                    environmentNote: { type: 'string' },
                  },
                  required: ['mediumId', 'headline', 'subline', 'environmentNote'],
                },
              },
            },
            required: [
              'brandName',
              'tagline',
              'canonicalVisualSpec',
              'materialFinishNotes',
              'palette',
              'mediumDirectives',
            ],
          },
        },
      })
    );

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      throw new Error('Blueprint generation returned empty output.');
    }
    const blueprint = JSON.parse(rawText);
    res.json({ blueprint });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

app.post('/api/brand/anchor', async (req, res) => {
  try {
    const {
      brandName,
      canonicalVisualSpec,
      aestheticTone,
      referenceImageDataUrl,
      modelId,
    } = req.body as {
      brandName: string;
      canonicalVisualSpec: string;
      aestheticTone?: string;
      referenceImageDataUrl?: string | null;
      modelId?: string;
    };

    if (!canonicalVisualSpec?.trim()) {
      res.status(400).json({ error: 'Canonical visual specification is required.' });
      return;
    }

    const selectedModel = sanitizeModelId(modelId);
    const parsedRef = referenceImageDataUrl ? parseDataUrl(referenceImageDataUrl) : null;

    const anchorPrompt = parsedRef
      ? `Studio product anchor photograph. Re-photograph and standardize the EXACT product shown in the reference image (${brandName}: ${canonicalVisualSpec}) centered at a clean three-quarter commercial product angle on a seamless warm light-stone neutral studio backdrop (#F2F0EB). Soft diffused architectural studio lighting, razor-sharp material and label detail, natural soft contact shadow underneath. ${NO_PEOPLE_DIRECTIVE}`
      : `Studio product anchor photograph of ${brandName}: ${canonicalVisualSpec}. Centered at a clean three-quarter commercial product angle on a seamless warm light-stone neutral studio backdrop (#F2F0EB). Aesthetic tone: ${aestheticTone || 'minimalist architectural luxury'}. Soft diffused architectural studio lighting, crisp edges, authentic material textures, subtle natural contact shadow beneath the product, no text overlays or badges around the frame. ${NO_PEOPLE_DIRECTIVE}`;

    const inputPayload = parsedRef
      ? [
          { type: 'image' as const, data: parsedRef.data, mime_type: parsedRef.mimeType },
          { type: 'text' as const, text: anchorPrompt },
        ]
      : anchorPrompt;

    const responseFormat =
      selectedModel === 'gemini-nano-banana-3'
        ? { type: 'image' as const, aspect_ratio: '1:1' as const, image_size: '1K' as const }
        : { type: 'image' as const, aspect_ratio: '1:1' as const };

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: selectedModel,
        input: inputPayload,
        response_format: responseFormat,
        store: false,
      })
    );

    const img = extractImageFromInteraction(interaction as never);
    if (!img) {
      throw new Error('Nano-Banana did not return an anchor image.');
    }

    res.json({
      asset: {
        dataUrl: `data:${img.mimeType};base64,${img.data}`,
        base64: img.data,
        mimeType: img.mimeType,
        modelUsed: selectedModel,
        imageSize: '1K',
        promptUsed: anchorPrompt,
        updatedAt: Date.now(),
      },
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

app.post('/api/brand/medium', async (req, res) => {
  try {
    const {
      mediumId,
      brandName,
      tagline,
      canonicalVisualSpec,
      aestheticTone,
      directive,
      anchorBase64,
      anchorMimeType,
      customInstruction,
      modelId,
      imageSize,
    } = req.body as {
      mediumId: string;
      brandName: string;
      tagline: string;
      canonicalVisualSpec: string;
      aestheticTone?: string;
      directive?: { headline?: string; subline?: string; environmentNote?: string };
      anchorBase64: string;
      anchorMimeType: string;
      customInstruction?: string;
      modelId?: string;
      imageSize?: '1K' | '2K';
    };

    const recipe = MEDIUM_RECIPES[mediumId];
    if (!recipe) {
      res.status(400).json({ error: `Unsupported medium: ${mediumId}` });
      return;
    }
    if (!anchorBase64 || !anchorMimeType) {
      res.status(400).json({ error: 'Anchor product image is required to maintain consistency.' });
      return;
    }

    const selectedModel = sanitizeModelId(modelId);
    const requestedSize = imageSize === '2K' && selectedModel === 'gemini-nano-banana-3' ? '2K' : '1K';

    const baseScene = recipe.sceneBuilder({
      brandName: brandName || 'Brand',
      tagline: tagline || '',
      canonicalVisualSpec,
      aestheticTone: aestheticTone || 'minimalist luxury editorial',
      headline: directive?.headline || tagline || brandName,
      subline: directive?.subline || '',
      environmentNote: directive?.environmentNote || '',
    });

    const consistencyPrompt = `PRODUCT CONSISTENCY LOCK: You are photographing or displaying the EXACT physical product shown in the attached studio reference image. Preserve its exact silhouette, proportions, materials, surface finishes, colors, and markings with zero redesigns or substitutions.

MEDIUM ART DIRECTION (${recipe.title}):
${baseScene}
${customInstruction?.trim() ? `\nART DIRECTOR REFINEMENT NOTE: ${customInstruction.trim()}` : ''}

${NO_PEOPLE_DIRECTIVE}`;

    const responseFormat =
      selectedModel === 'gemini-nano-banana-3'
        ? { type: 'image' as const, aspect_ratio: recipe.aspectRatio, image_size: requestedSize }
        : { type: 'image' as const, aspect_ratio: recipe.aspectRatio };

    const interaction = await withRetry(() =>
      ai.interactions.create({
        model: selectedModel,
        input: [
          {
            type: 'image',
            data: anchorBase64,
            mime_type: anchorMimeType,
          },
          {
            type: 'text',
            text: consistencyPrompt,
          },
        ],
        response_format: responseFormat,
        store: false,
      })
    );

    const img = extractImageFromInteraction(interaction as never);
    if (!img) {
      throw new Error(`Nano-Banana did not return an image for ${recipe.title}.`);
    }

    res.json({
      asset: {
        dataUrl: `data:${img.mimeType};base64,${img.data}`,
        base64: img.data,
        mimeType: img.mimeType,
        modelUsed: selectedModel,
        imageSize: requestedSize,
        promptUsed: consistencyPrompt,
        updatedAt: Date.now(),
      },
    });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message, code: formatted.code });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*path}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Brand Builder studio running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
