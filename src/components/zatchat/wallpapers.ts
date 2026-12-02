export interface WallpaperOption {
  id: string;
  name: string;
  category: 'solid' | 'gradient' | 'pattern';
  preview: string;
  css: string;
}

export const ZATCHAT_WALLPAPERS: WallpaperOption[] = [
  {
    id: 'solid-ivory',
    name: 'Ivory Cream',
    category: 'solid',
    preview: '#f8f5f0',
    css: '#f8f5f0',
  },
  {
    id: 'solid-white',
    name: 'Clean White',
    category: 'solid',
    preview: '#ffffff',
    css: '#ffffff',
  },
  {
    id: 'solid-sage',
    name: 'Sage Mint',
    category: 'solid',
    preview: '#e5ebe3',
    css: '#e5ebe3',
  },
  {
    id: 'solid-dusty-blue',
    name: 'Dusty Blue',
    category: 'solid',
    preview: '#e2e9f0',
    css: '#e2e9f0',
  },
  {
    id: 'solid-lavender',
    name: 'Soft Lavender',
    category: 'solid',
    preview: '#f0eaf4',
    css: '#f0eaf4',
  },
  {
    id: 'solid-charcoal',
    name: 'Dark Charcoal',
    category: 'solid',
    preview: '#1e293b',
    css: '#1e293b',
  },
  {
    id: 'grad-sunset',
    name: 'MILO Sunset',
    category: 'gradient',
    preview: 'linear-gradient(135deg, #fff1eb 0%, #ace0f9 100%)',
    css: 'linear-gradient(135deg, #fff1eb 0%, #ace0f9 100%)',
  },
  {
    id: 'grad-peach',
    name: 'Warm Peach',
    category: 'gradient',
    preview: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    css: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
  },
  {
    id: 'grad-aurora',
    name: 'Aurora Night',
    category: 'gradient',
    preview: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)',
    css: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #312e81 100%)',
  },
];
