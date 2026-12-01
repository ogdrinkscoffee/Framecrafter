import React, { useState } from 'react';
import { LayoutGrid, Sparkles } from 'lucide-react';

interface CssGridInspectorProps {
  onApplyLayoutCss: (cssCode: string, label: string) => void;
}

export const CssGridInspector: React.FC<CssGridInspectorProps> = ({
  onApplyLayoutCss,
}) => {
  const [layoutMode, setLayoutMode] = useState<'grid' | 'flex'>('grid');
  const [columns, setColumns] = useState('repeat(3, minmax(0, 1fr))');
  const [gap, setGap] = useState('24px');
  const [align, setAlign] = useState('stretch');

  const handleApply = () => {
    const css =
      layoutMode === 'grid'
        ? `.ve-layout-builder { display: grid; grid-template-columns: ${columns}; gap: ${gap}; align-items: ${align}; }`
        : `.ve-layout-builder { display: flex; flex-wrap: wrap; gap: ${gap}; align-items: ${align}; }`;
    onApplyLayoutCss(css, `Apply CSS ${layoutMode} layout`);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--studio-surface)]" data-testid="css-grid-inspector">
      <div className="px-4 py-3 border-b border-[var(--studio-border)] flex items-center justify-between shrink-0">
        <div className="min-w-0">
          <h2 className="studio-section-header">Grid &amp; Flexbox Builder</h2>
          <p className="text-[12px] text-[var(--studio-muted)] truncate mt-0.5">
            Visual responsive layout generator
          </p>
        </div>
        <LayoutGrid className="w-4 h-4 text-cyan-500 shrink-0" strokeWidth={1.5} />
      </div>

      <div className="flex-1 overflow-y-auto builder-scroll p-4 space-y-4">
        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)]">
          <button
            type="button"
            onClick={() => setLayoutMode('grid')}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              layoutMode === 'grid' ? 'bg-white dark:bg-slate-800 text-[var(--studio-text-strong)] shadow-xs' : 'text-[var(--studio-muted)]'
            }`}
          >
            CSS Grid
          </button>
          <button
            type="button"
            onClick={() => setLayoutMode('flex')}
            className={`py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              layoutMode === 'flex' ? 'bg-white dark:bg-slate-800 text-[var(--studio-text-strong)] shadow-xs' : 'text-[var(--studio-muted)]'
            }`}
          >
            Flexbox
          </button>
        </div>

        {layoutMode === 'grid' && (
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--studio-text)]">Grid Columns</label>
            <input
              type="text"
              value={columns}
              onChange={(e) => setColumns(e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)] text-[12px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
            />
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-[12px] font-medium text-[var(--studio-text)]">Gap Spacing</label>
          <select
            value={gap}
            onChange={(e) => setGap(e.target.value)}
            className="w-full h-8 px-2 rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)] text-[12px] text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
          >
            <option value="12px">Compact (12px)</option>
            <option value="16px">Normal (16px)</option>
            <option value="24px">Relaxed (24px)</option>
            <option value="32px">Spacious (32px)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[12px] font-medium text-[var(--studio-text)]">Alignment</label>
          <select
            value={align}
            onChange={(e) => setAlign(e.target.value)}
            className="w-full h-8 px-2 rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)] text-[12px] text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
          >
            <option value="stretch">Stretch</option>
            <option value="start">Start</option>
            <option value="center">Center</option>
            <option value="end">End</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleApply}
          className="w-full h-9 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[12.5px] font-semibold flex items-center justify-center gap-2 cursor-pointer studio-pressable"
        >
          <Sparkles className="w-4 h-4" />
          Apply Layout to Selection
        </button>
      </div>
    </div>
  );
};
