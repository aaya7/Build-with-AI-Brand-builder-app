import { MEDIUM_CATALOG } from '../data/mediums';
import type { BrandCampaign, MediumId } from '../types/brand';

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function slugifyFilename(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'brand-asset'
  );
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function exportCampaignLookbook(campaign: BrandCampaign): void {
  const brandTitle = campaign.blueprint?.brandName || campaign.productName || 'Brand Campaign';
  const tagline = campaign.blueprint?.tagline || '';
  const spec = campaign.blueprint?.canonicalVisualSpec || campaign.productDescription;
  const paletteHtml = (campaign.blueprint?.palette || [])
    .map(
      (swatch) => `
      <div style="display:flex;align-items:center;gap:10px;border:1px solid #e4e2dc;padding:10px 14px;background:#fff;">
        <div style="width:24px;height:24px;background:${escapeHtml(swatch.hex)};border:1px solid rgba(0,0,0,0.12);"></div>
        <div>
          <div style="font-size:12px;font-weight:600;color:#141413;">${escapeHtml(swatch.name)}</div>
          <div style="font-size:11px;font-family:monospace;color:#64625d;">${escapeHtml(swatch.hex)} · ${escapeHtml(swatch.role)}</div>
        </div>
      </div>`
    )
    .join('');

  const mediumCardsHtml = campaign.selectedMediums
    .map((mId: MediumId) => {
      const def = MEDIUM_CATALOG.find((m) => m.id === mId);
      const shot = campaign.shots[mId];
      if (!def || !shot?.asset?.dataUrl) return '';
      return `
      <article style="background:#fff;border:1px solid #e4e2dc;padding:18px;break-inside:avoid;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px;font-size:12px;color:#64625d;">
          <strong style="color:#141413;font-size:14px;">${escapeHtml(def.title)}</strong>
          <span style="font-family:monospace;">${escapeHtml(def.aspectRatio)} · ${escapeHtml(shot.asset.imageSize)}</span>
        </div>
        <img src="${shot.asset.dataUrl}" alt="${escapeHtml(def.title)}" style="width:100%;height:auto;display:block;border:1px solid #efede7;" />
      </article>`;
    })
    .filter(Boolean)
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(brandTitle)} — Campaign Lookbook</title>
</head>
<body style="margin:0;background:#f7f6f2;color:#141413;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:48px 32px;">
  <main style="max-width:1120px;margin:0 auto;">
    <header style="border-bottom:1px solid #d6d3cb;padding-bottom:28px;margin-bottom:36px;">
      <div style="font-size:12px;color:#64625d;margin-bottom:10px;">Brand Builder Campaign Lookbook · Zero-People Verified</div>
      <h1 style="margin:0 0 8px 0;font-size:40px;line-height:1.1;letter-spacing:-0.02em;">${escapeHtml(brandTitle)}</h1>
      ${tagline ? `<p style="margin:0;font-size:18px;color:#64625d;">${escapeHtml(tagline)}</p>` : ''}
    </header>

    <section style="display:grid;grid-template-columns:280px 1fr;gap:32px;margin-bottom:44px;align-items:start;">
      ${
        campaign.anchorAsset?.dataUrl
          ? `<div style="background:#fff;border:1px solid #e4e2dc;padding:16px;">
              <div style="font-size:11px;color:#64625d;margin-bottom:10px;">Canonical Product Anchor · 1:1</div>
              <img src="${campaign.anchorAsset.dataUrl}" alt="${escapeHtml(brandTitle)} anchor" style="width:100%;height:auto;display:block;" />
            </div>`
          : ''
      }
      <div>
        <h2 style="margin:0 0 10px 0;font-size:16px;">Canonical Product Specification</h2>
        <p style="margin:0 0 20px 0;font-size:14px;line-height:1.65;color:#3f3e3a;">${escapeHtml(spec)}</p>
        <div style="display:flex;flex-wrap:wrap;gap:12px;">${paletteHtml}</div>
      </div>
    </section>

    <section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:24px;">
      ${mediumCardsHtml}
    </section>
  </main>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  downloadDataUrl(url, `${slugifyFilename(brandTitle)}-lookbook.html`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
