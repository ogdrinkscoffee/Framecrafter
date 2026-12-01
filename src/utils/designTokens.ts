import type { CssVariableEntry } from '../types/editor';
import { updateRootCssVariable } from './cssVariables';

export const COLOR_SHADE_STOPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
export type ColorShadeStop = (typeof COLOR_SHADE_STOPS)[number];

export interface DesignSystemPreset {
  id: string;
  name: string;
  tagline: string;
  tokens: Record<string, string>;
}

export const DESIGN_SYSTEM_PRESETS: DesignSystemPreset[] = [
  {
    id: 'nordic-cobalt',
    name: 'Nordic Cobalt',
    tagline: 'Crisp slate canvas + electric cobalt accent',
    tokens: {
      '--bg-canvas': '#f8fafc',
      '--bg-surface': '#ffffff',
      '--text-primary': '#0f172a',
      '--text-muted': '#475569',
      '--accent-color': '#2563eb',
      '--accent-hover': '#1d4ed8',
      '--border-subtle': '#e2e8f0',
      '--radius-card': '12px',
      '--font-sans': '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    },
  },
  {
    id: 'emerald-studio',
    name: 'Emerald Studio',
    tagline: 'Pure studio neutral + vibrant emerald highlight',
    tokens: {
      '--bg-canvas': '#fafafa',
      '--bg-surface': '#ffffff',
      '--text-primary': '#111827',
      '--text-muted': '#4b5563',
      '--accent-color': '#059669',
      '--accent-hover': '#047857',
      '--border-subtle': '#e5e7eb',
      '--radius-card': '10px',
      '--font-sans': '"Manrope", -apple-system, BlinkMacSystemFont, sans-serif',
    },
  },
  {
    id: 'midnight-indigo',
    name: 'Midnight Indigo',
    tagline: 'Deep obsidian surface + luminous indigo accent',
    tokens: {
      '--bg-canvas': '#090d16',
      '--bg-surface': '#111827',
      '--text-primary': '#f8fafc',
      '--text-muted': '#94a3b8',
      '--accent-color': '#6366f1',
      '--accent-hover': '#818cf8',
      '--border-subtle': '#1e293b',
      '--radius-card': '14px',
      '--font-sans': '"Bricolage Grotesque", -apple-system, BlinkMacSystemFont, sans-serif',
    },
  },
  {
    id: 'monochrome-ink',
    name: 'Monochrome Ink',
    tagline: 'High-contrast editorial paper + stark charcoal',
    tokens: {
      '--bg-canvas': '#ffffff',
      '--bg-surface': '#f4f4f5',
      '--text-primary': '#18181b',
      '--text-muted': '#52525b',
      '--accent-color': '#18181b',
      '--accent-hover': '#3f3f46',
      '--border-subtle': '#d4d4d8',
      '--radius-card': '6px',
      '--font-sans': '"Archivo", -apple-system, BlinkMacSystemFont, sans-serif',
    },
  },
];

function normalizeHex(input: string): string {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(cleaned)) {
    return (
      cleaned[0] + cleaned[0] + cleaned[1] + cleaned[1] + cleaned[2] + cleaned[2]
    ).toLowerCase();
  }
  if (/^[0-9a-f]{6}$/i.test(cleaned)) {
    return cleaned.toLowerCase();
  }
  return '2563eb';
}

function hexToRgb(hex: string): [number, number, number] {
  const full = normalizeHex(hex);
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  ratioB: number
): string {
  const toHex = (v: number) =>
    Math.max(0, Math.min(255, Math.round(v)))
      .toString(16)
      .padStart(2, '0');
  const r = a[0] + (b[0] - a[0]) * ratioB;
  const g = a[1] + (b[1] - a[1]) * ratioB;
  const bl = a[2] + (b[2] - a[2]) * ratioB;
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}

export function generateColorScaleFromHex(baseHex: string): Record<ColorShadeStop, string> {
  const base = hexToRgb(baseHex);
  const white: [number, number, number] = [255, 255, 255];
  const deep: [number, number, number] = [9, 13, 22];

  return {
    50: mixRgb(base, white, 0.92),
    100: mixRgb(base, white, 0.82),
    200: mixRgb(base, white, 0.65),
    300: mixRgb(base, white, 0.45),
    400: mixRgb(base, white, 0.22),
    500: `#${normalizeHex(baseHex)}`,
    600: mixRgb(base, deep, 0.16),
    700: mixRgb(base, deep, 0.34),
    800: mixRgb(base, deep, 0.52),
    900: mixRgb(base, deep, 0.7),
  };
}

export function applyDesignSystemPresetToCss(css: string, presetId: string): string {
  const preset = DESIGN_SYSTEM_PRESETS.find((p) => p.id === presetId);
  if (!preset) return css;
  let nextCss = css;
  for (const [name, value] of Object.entries(preset.tokens)) {
    nextCss = updateRootCssVariable(nextCss, name, value);
  }
  return nextCss;
}

export function exportDesignTokens(
  variables: CssVariableEntry[],
  format: 'css' | 'tailwind' | 'json'
): string {
  if (format === 'css') {
    if (variables.length === 0) return ':root {\n}\n';
    const lines = variables.map((v) => `  ${v.name}: ${v.value};`);
    return `:root {\n${lines.join('\n')}\n}\n`;
  }

  if (format === 'tailwind') {
    const lines = variables.map((v) => {
      const cleanName = v.name.replace(/^--/, '');
      const twKey = v.kind === 'color' && !cleanName.startsWith('color-')
        ? `--color-${cleanName}`
        : v.kind === 'font' && !cleanName.startsWith('font-')
          ? `--font-${cleanName}`
          : `--${cleanName}`;
      return `  ${twKey}: ${v.value};`;
    });
    return `@theme {\n${lines.join('\n')}\n}\n`;
  }

  const jsonObj: Record<string, { value: string; type: string }> = {};
  for (const v of variables) {
    const cleanKey = v.name.replace(/^--/, '');
    jsonObj[cleanKey] = {
      value: v.value,
      type: v.kind === 'length' ? 'dimension' : v.kind,
    };
  }
  return JSON.stringify(jsonObj, null, 2);
}
