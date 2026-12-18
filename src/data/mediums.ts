import type { MediumDefinition } from '../types/brand';

export const MEDIUM_CATALOG: MediumDefinition[] = [
  {
    id: 'billboard',
    title: 'Highway Billboard',
    subtitle: 'Monumental roadside steel truss at twilight',
    aspectRatio: '16:9',
    defaultSelected: true,
  },
  {
    id: 'newspaper',
    title: 'Broadsheet Newspaper',
    subtitle: 'Full-page morning print ad on walnut table',
    aspectRatio: '3:4',
    defaultSelected: true,
  },
  {
    id: 'social',
    title: 'Social Feed Post',
    subtitle: 'Square studio still-life on sculpted stone',
    aspectRatio: '1:1',
    defaultSelected: true,
  },
  {
    id: 'transit',
    title: 'Transit Lightbox',
    subtitle: 'Illuminated street kiosk on empty avenue',
    aspectRatio: '3:4',
    defaultSelected: true,
  },
  {
    id: 'magazine',
    title: 'Editorial Magazine',
    subtitle: 'Double-page spread on limestone desk',
    aspectRatio: '4:3',
    defaultSelected: false,
  },
  {
    id: 'retail',
    title: 'Flagship Window',
    subtitle: 'Dusk gallery vitrine on monolithic pedestal',
    aspectRatio: '4:3',
    defaultSelected: false,
  },
  {
    id: 'packaging',
    title: 'Unboxing & Packaging',
    subtitle: 'Embossed rigid box and molded pulp cradle',
    aspectRatio: '1:1',
    defaultSelected: false,
  },
  {
    id: 'poster',
    title: 'Street Poster',
    subtitle: 'Architectural concrete gallery wall print',
    aspectRatio: '3:4',
    defaultSelected: false,
  },
];

export interface StarterProductBrief {
  id: string;
  label: string;
  productName: string;
  productDescription: string;
  aestheticTone: string;
}

export const STARTER_BRIEFS: StarterProductBrief[] = [
  {
    id: 'solis-kettle',
    label: 'Solis Pour-Over Kettle',
    productName: 'Solis K-01',
    productDescription:
      'An architectural electric pour-over gooseneck kettle with a matte terracotta stoneware body, slender brushed brass spout, stepped obsidian base dial, and turned walnut lid finial.',
    aestheticTone: 'Warm architectural minimalism, tactile stone and brass shadows',
  },
  {
    id: 'kuro-monitor',
    label: 'Kuro Desk Speaker',
    productName: 'Kuro M2 Studio',
    productDescription:
      'A compact desktop reference monitor milled from bead-blasted anodized obsidian aluminum with a recessed spun-copper acoustic waveguide and vertical fluted heat-sink grille.',
    aestheticTone: 'Brutalist acoustic precision, moody graphite and warm copper light',
  },
  {
    id: 'vespera-elixir',
    label: 'Vespera Glass Vessel',
    productName: 'Vespera No. 04',
    productDescription:
      'A heavy-bottomed frosted amber apothecary glass fragrance bottle with an asymmetric travertine stone cap and a minimal cream cotton paper label stamped in crisp black serif ink.',
    aestheticTone: 'Editorial botanical monograph, diffused morning light and travertine',
  },
];
