export type TailwindCategory =
  | 'Layout'
  | 'Spacing'
  | 'Typography'
  | 'Colors'
  | 'Borders'
  | 'Effects';

export interface TailwindClassToken {
  cls: string;
  category: TailwindCategory;
  description: string;
  swatchHex?: string;
}

export const TAILWIND_CATEGORIES: TailwindCategory[] = [
  'Layout',
  'Spacing',
  'Typography',
  'Colors',
  'Borders',
  'Effects',
];

export const TAILWIND_CLASS_CATALOG: TailwindClassToken[] = [
  // Layout
  { cls: 'flex', category: 'Layout', description: 'display: flex' },
  { cls: 'inline-flex', category: 'Layout', description: 'display: inline-flex' },
  { cls: 'grid', category: 'Layout', description: 'display: grid' },
  { cls: 'block', category: 'Layout', description: 'display: block' },
  { cls: 'inline-block', category: 'Layout', description: 'display: inline-block' },
  { cls: 'hidden', category: 'Layout', description: 'display: none' },
  { cls: 'flex-col', category: 'Layout', description: 'flex-direction: column' },
  { cls: 'flex-row', category: 'Layout', description: 'flex-direction: row' },
  { cls: 'flex-wrap', category: 'Layout', description: 'flex-wrap: wrap' },
  { cls: 'items-center', category: 'Layout', description: 'align-items: center' },
  { cls: 'items-start', category: 'Layout', description: 'align-items: flex-start' },
  { cls: 'items-end', category: 'Layout', description: 'align-items: flex-end' },
  { cls: 'justify-center', category: 'Layout', description: 'justify-content: center' },
  { cls: 'justify-between', category: 'Layout', description: 'justify-content: space-between' },
  { cls: 'justify-start', category: 'Layout', description: 'justify-content: flex-start' },
  { cls: 'justify-end', category: 'Layout', description: 'justify-content: flex-end' },
  { cls: 'grid-cols-1', category: 'Layout', description: '1 equal grid column' },
  { cls: 'grid-cols-2', category: 'Layout', description: '2 equal grid columns' },
  { cls: 'grid-cols-3', category: 'Layout', description: '3 equal grid columns' },
  { cls: 'grid-cols-4', category: 'Layout', description: '4 equal grid columns' },
  { cls: 'relative', category: 'Layout', description: 'position: relative' },
  { cls: 'absolute', category: 'Layout', description: 'position: absolute' },
  { cls: 'sticky', category: 'Layout', description: 'position: sticky' },
  { cls: 'w-full', category: 'Layout', description: 'width: 100%' },
  { cls: 'w-auto', category: 'Layout', description: 'width: auto' },
  { cls: 'max-w-md', category: 'Layout', description: 'max-width: 28rem' },
  { cls: 'max-w-2xl', category: 'Layout', description: 'max-width: 42rem' },
  { cls: 'max-w-5xl', category: 'Layout', description: 'max-width: 64rem' },
  { cls: 'max-w-7xl', category: 'Layout', description: 'max-width: 80rem' },
  { cls: 'h-full', category: 'Layout', description: 'height: 100%' },
  { cls: 'min-h-screen', category: 'Layout', description: 'min-height: 100vh' },
  { cls: 'overflow-hidden', category: 'Layout', description: 'overflow: hidden' },
  // Spacing
  { cls: 'p-0', category: 'Spacing', description: 'padding: 0px' },
  { cls: 'p-2', category: 'Spacing', description: 'padding: 0.5rem' },
  { cls: 'p-4', category: 'Spacing', description: 'padding: 1rem' },
  { cls: 'p-6', category: 'Spacing', description: 'padding: 1.5rem' },
  { cls: 'p-8', category: 'Spacing', description: 'padding: 2rem' },
  { cls: 'px-3', category: 'Spacing', description: 'padding-inline: 0.75rem' },
  { cls: 'px-4', category: 'Spacing', description: 'padding-inline: 1rem' },
  { cls: 'px-6', category: 'Spacing', description: 'padding-inline: 1.5rem' },
  { cls: 'py-2', category: 'Spacing', description: 'padding-block: 0.5rem' },
  { cls: 'py-3', category: 'Spacing', description: 'padding-block: 0.75rem' },
  { cls: 'py-4', category: 'Spacing', description: 'padding-block: 1rem' },
  { cls: 'py-8', category: 'Spacing', description: 'padding-block: 2rem' },
  { cls: 'm-0', category: 'Spacing', description: 'margin: 0px' },
  { cls: 'm-4', category: 'Spacing', description: 'margin: 1rem' },
  { cls: 'mx-auto', category: 'Spacing', description: 'margin-inline: auto' },
  { cls: 'my-4', category: 'Spacing', description: 'margin-block: 1rem' },
  { cls: 'mt-4', category: 'Spacing', description: 'margin-top: 1rem' },
  { cls: 'mb-4', category: 'Spacing', description: 'margin-bottom: 1rem' },
  { cls: 'gap-2', category: 'Spacing', description: 'gap: 0.5rem' },
  { cls: 'gap-3', category: 'Spacing', description: 'gap: 0.75rem' },
  { cls: 'gap-4', category: 'Spacing', description: 'gap: 1rem' },
  { cls: 'gap-6', category: 'Spacing', description: 'gap: 1.5rem' },
  { cls: 'gap-8', category: 'Spacing', description: 'gap: 2rem' },
  { cls: 'space-y-3', category: 'Spacing', description: 'vertical child spacing 0.75rem' },
  { cls: 'space-y-4', category: 'Spacing', description: 'vertical child spacing 1rem' },
  // Typography
  { cls: 'text-xs', category: 'Typography', description: 'font-size: 0.75rem' },
  { cls: 'text-sm', category: 'Typography', description: 'font-size: 0.875rem' },
  { cls: 'text-base', category: 'Typography', description: 'font-size: 1rem' },
  { cls: 'text-lg', category: 'Typography', description: 'font-size: 1.125rem' },
  { cls: 'text-xl', category: 'Typography', description: 'font-size: 1.25rem' },
  { cls: 'text-2xl', category: 'Typography', description: 'font-size: 1.5rem' },
  { cls: 'text-3xl', category: 'Typography', description: 'font-size: 1.875rem' },
  { cls: 'text-4xl', category: 'Typography', description: 'font-size: 2.25rem' },
  { cls: 'font-normal', category: 'Typography', description: 'font-weight: 400' },
  { cls: 'font-medium', category: 'Typography', description: 'font-weight: 500' },
  { cls: 'font-semibold', category: 'Typography', description: 'font-weight: 600' },
  { cls: 'font-bold', category: 'Typography', description: 'font-weight: 700' },
  { cls: 'text-left', category: 'Typography', description: 'text-align: left' },
  { cls: 'text-center', category: 'Typography', description: 'text-align: center' },
  { cls: 'text-right', category: 'Typography', description: 'text-align: right' },
  { cls: 'tracking-tight', category: 'Typography', description: 'letter-spacing: -0.025em' },
  { cls: 'tracking-wide', category: 'Typography', description: 'letter-spacing: 0.025em' },
  { cls: 'leading-tight', category: 'Typography', description: 'line-height: 1.25' },
  { cls: 'leading-relaxed', category: 'Typography', description: 'line-height: 1.625' },
  { cls: 'uppercase', category: 'Typography', description: 'text-transform: uppercase' },
  // Colors
  { cls: 'bg-white', category: 'Colors', description: 'background: #ffffff', swatchHex: '#ffffff' },
  { cls: 'bg-slate-50', category: 'Colors', description: 'background: #f8fafc', swatchHex: '#f8fafc' },
  { cls: 'bg-slate-100', category: 'Colors', description: 'background: #f1f5f9', swatchHex: '#f1f5f9' },
  { cls: 'bg-slate-900', category: 'Colors', description: 'background: #0f172a', swatchHex: '#0f172a' },
  { cls: 'bg-indigo-600', category: 'Colors', description: 'background: #4f46e5', swatchHex: '#4f46e5' },
  { cls: 'bg-blue-600', category: 'Colors', description: 'background: #2563eb', swatchHex: '#2563eb' },
  { cls: 'bg-emerald-600', category: 'Colors', description: 'background: #059669', swatchHex: '#059669' },
  { cls: 'bg-rose-600', category: 'Colors', description: 'background: #e11d48', swatchHex: '#e11d48' },
  { cls: 'bg-amber-500', category: 'Colors', description: 'background: #f59e0b', swatchHex: '#f59e0b' },
  { cls: 'bg-transparent', category: 'Colors', description: 'background: transparent' },
  { cls: 'text-white', category: 'Colors', description: 'color: #ffffff', swatchHex: '#ffffff' },
  { cls: 'text-slate-900', category: 'Colors', description: 'color: #0f172a', swatchHex: '#0f172a' },
  { cls: 'text-slate-600', category: 'Colors', description: 'color: #475569', swatchHex: '#475569' },
  { cls: 'text-indigo-600', category: 'Colors', description: 'color: #4f46e5', swatchHex: '#4f46e5' },
  { cls: 'text-emerald-600', category: 'Colors', description: 'color: #059669', swatchHex: '#059669' },
  { cls: 'text-rose-600', category: 'Colors', description: 'color: #e11d48', swatchHex: '#e11d48' },
  { cls: 'border-slate-200', category: 'Colors', description: 'border-color: #e2e8f0', swatchHex: '#e2e8f0' },
  { cls: 'border-slate-700', category: 'Colors', description: 'border-color: #334155', swatchHex: '#334155' },
  { cls: 'border-indigo-500', category: 'Colors', description: 'border-color: #6366f1', swatchHex: '#6366f1' },
  // Borders
  { cls: 'border', category: 'Borders', description: 'border-width: 1px' },
  { cls: 'border-2', category: 'Borders', description: 'border-width: 2px' },
  { cls: 'border-0', category: 'Borders', description: 'border-width: 0px' },
  { cls: 'rounded-none', category: 'Borders', description: 'border-radius: 0px' },
  { cls: 'rounded-md', category: 'Borders', description: 'border-radius: 0.375rem' },
  { cls: 'rounded-lg', category: 'Borders', description: 'border-radius: 0.5rem' },
  { cls: 'rounded-xl', category: 'Borders', description: 'border-radius: 0.75rem' },
  { cls: 'rounded-2xl', category: 'Borders', description: 'border-radius: 1rem' },
  { cls: 'rounded-full', category: 'Borders', description: 'border-radius: 9999px' },
  // Effects
  { cls: 'shadow-none', category: 'Effects', description: 'box-shadow: none' },
  { cls: 'shadow-sm', category: 'Effects', description: 'subtle drop shadow' },
  { cls: 'shadow-md', category: 'Effects', description: 'medium card shadow' },
  { cls: 'shadow-lg', category: 'Effects', description: 'elevated panel shadow' },
  { cls: 'shadow-xl', category: 'Effects', description: 'high elevation shadow' },
  { cls: 'opacity-50', category: 'Effects', description: 'opacity: 0.5' },
  { cls: 'opacity-75', category: 'Effects', description: 'opacity: 0.75' },
  { cls: 'opacity-100', category: 'Effects', description: 'opacity: 1' },
  { cls: 'backdrop-blur-md', category: 'Effects', description: 'backdrop-filter: blur(12px)' },
  { cls: 'transition-all', category: 'Effects', description: 'smooth CSS transitions' },
  { cls: 'duration-200', category: 'Effects', description: 'transition-duration: 200ms' },
  { cls: 'hover:scale-105', category: 'Effects', description: 'scale 1.05 on hover' },
  { cls: 'hover:opacity-90', category: 'Effects', description: '90% opacity on hover' },
  { cls: 'cursor-pointer', category: 'Effects', description: 'cursor: pointer' },
];

export function parseClassList(className: string): string[] {
  if (!className) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of className.trim().split(/\s+/)) {
    const clean = part.trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
  }
  return out;
}

function splitVariantPrefix(cls: string): { variants: string; utility: string } {
  const idx = cls.lastIndexOf(':');
  if (idx === -1) return { variants: '', utility: cls };
  return { variants: cls.slice(0, idx + 1), utility: cls.slice(idx + 1) };
}

export function getTailwindConflictGroup(cls: string): string | null {
  const { variants, utility } = splitVariantPrefix(cls.trim());
  if (!utility) return null;

  let group: string | null = null;
  if (/^(block|inline-block|inline|flex|inline-flex|grid|inline-grid|hidden|table)$/.test(utility)) {
    group = 'display';
  } else if (/^(static|fixed|absolute|relative|sticky)$/.test(utility)) {
    group = 'position';
  } else if (/^flex-(row|col|row-reverse|col-reverse)$/.test(utility)) {
    group = 'flex-direction';
  } else if (/^flex-(wrap|nowrap|wrap-reverse)$/.test(utility)) {
    group = 'flex-wrap';
  } else if (/^items-(start|end|center|baseline|stretch)$/.test(utility)) {
    group = 'align-items';
  } else if (/^justify-(start|end|center|between|around|evenly)$/.test(utility)) {
    group = 'justify-content';
  } else if (/^grid-cols-/.test(utility)) {
    group = 'grid-cols';
  } else if (/^(p|px|py|pt|pr|pb|pl)-/.test(utility)) {
    group = utility.slice(0, utility.indexOf('-'));
  } else if (/^(m|mx|my|mt|mr|mb|ml)-/.test(utility)) {
    group = utility.slice(0, utility.indexOf('-'));
  } else if (/^gap-/.test(utility)) {
    group = 'gap';
  } else if (/^w-/.test(utility)) {
    group = 'width';
  } else if (/^max-w-/.test(utility)) {
    group = 'max-width';
  } else if (/^h-/.test(utility)) {
    group = 'height';
  } else if (/^text-(xs|sm|base|lg|xl|\dxl|\[.+\])$/.test(utility)) {
    group = 'font-size';
  } else if (/^text-(left|center|right|justify|start|end)$/.test(utility)) {
    group = 'text-align';
  } else if (/^text-/.test(utility)) {
    group = 'text-color';
  } else if (/^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(utility)) {
    group = 'font-weight';
  } else if (/^bg-/.test(utility)) {
    group = 'bg-color';
  } else if (/^rounded(?:-|$)/.test(utility)) {
    group = 'border-radius';
  } else if (/^border(?:-\d+)?$/.test(utility)) {
    group = 'border-width';
  } else if (/^border-/.test(utility)) {
    group = 'border-color';
  } else if (/^shadow(?:-|$)/.test(utility)) {
    group = 'box-shadow';
  } else if (/^opacity-/.test(utility)) {
    group = 'opacity';
  } else if (/^leading-/.test(utility)) {
    group = 'line-height';
  } else if (/^tracking-/.test(utility)) {
    group = 'letter-spacing';
  }

  return group ? `${variants}${group}` : null;
}

export function findTailwindClassConflicts(
  existingClasses: string[],
  candidateClass: string
): string[] {
  const candidateGroup = getTailwindConflictGroup(candidateClass);
  if (!candidateGroup) return [];
  return existingClasses.filter(
    (cls) => cls !== candidateClass && getTailwindConflictGroup(cls) === candidateGroup
  );
}

export function applyTailwindClassChange(
  currentClassName: string,
  action: { type: 'add' | 'remove' | 'replace-conflicts'; token: string }
): string {
  const list = parseClassList(currentClassName);
  const cleanToken = action.token.trim();
  if (!cleanToken) return list.join(' ');

  if (action.type === 'remove') {
    return list.filter((c) => c !== cleanToken).join(' ');
  }

  if (action.type === 'replace-conflicts') {
    const conflicts = new Set(findTailwindClassConflicts(list, cleanToken));
    const filtered = list.filter((c) => !conflicts.has(c) && c !== cleanToken);
    filtered.push(cleanToken);
    return filtered.join(' ');
  }

  if (!list.includes(cleanToken)) {
    list.push(cleanToken);
  }
  return list.join(' ');
}

export function searchTailwindCatalog(
  query: string,
  category: TailwindCategory | 'All' = 'All'
): TailwindClassToken[] {
  const q = query.trim().toLowerCase();
  return TAILWIND_CLASS_CATALOG.filter((item) => {
    if (category !== 'All' && item.category !== category) return false;
    if (!q) return true;
    return (
      item.cls.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });
}
