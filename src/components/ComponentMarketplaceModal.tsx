import React, { useState } from 'react';
import { Blocks, Download, Search, Star, X } from 'lucide-react';
import type { ProjectFile } from '../types/editor';

interface ComponentMarketplaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComponent: (files: ProjectFile[], title: string) => void;
}

const MARKETPLACE_ITEMS: Array<{ id: string; name: string; category: string; stars: number; description: string; files: ProjectFile[] }> = [
  {
    id: 'm1',
    name: 'SaaS Pricing Calculator',
    category: 'Marketing',
    stars: 142,
    description: 'Interactive monthly/annual billing toggle with feature comparison matrix.',
    files: [
      {
        path: 'src/PricingCalculator.tsx',
        name: 'PricingCalculator.tsx',
        type: 'other' as const,
        content: 'import React, { useState } from "react";\nexport default function PricingCalculator() {\n  const [annual, setAnnual] = useState(true);\n  return (\n    <div className="p-8 max-w-4xl mx-auto">\n      <h2 className="text-3xl font-bold mb-4">Simple, transparent pricing</h2>\n      <button onClick={() => setAnnual(!annual)} className="px-4 py-2 bg-indigo-600 text-white rounded mb-6">\n        Billing: {annual ? "Annual (20% off)" : "Monthly"}\n      </button>\n      <div className="grid grid-cols-2 gap-6">\n        <div className="p-6 border rounded-xl">Pro Plan: ${annual ? "24" : "29"}/mo</div>\n        <div className="p-6 border rounded-xl">Enterprise: Custom</div>\n      </div>\n    </div>\n  );\n}\n',
      },
    ],
  },
  {
    id: 'm2',
    name: 'Kanban Task Board',
    category: 'Productivity',
    stars: 289,
    description: 'Drag-and-drop style columns with status badges and task items.',
    files: [
      {
        path: 'src/KanbanBoard.tsx',
        name: 'KanbanBoard.tsx',
        type: 'other' as const,
        content: 'import React from "react";\nexport default function KanbanBoard() {\n  return (\n    <div className="p-8 grid grid-cols-3 gap-4">\n      <div className="p-4 bg-slate-800 rounded-lg"><h3 className="font-bold text-white mb-3">Backlog</h3></div>\n      <div className="p-4 bg-slate-800 rounded-lg"><h3 className="font-bold text-white mb-3">In Progress</h3></div>\n      <div className="p-4 bg-slate-800 rounded-lg"><h3 className="font-bold text-white mb-3">Done</h3></div>\n    </div>\n  );\n}\n',
      },
    ],
  },
];

export const ComponentMarketplaceModal: React.FC<ComponentMarketplaceModalProps> = ({
  isOpen,
  onClose,
  onImportComponent,
}) => {
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const filtered = MARKETPLACE_ITEMS.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-[var(--studio-surface)] border border-[var(--studio-border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-5 py-4 border-b border-[var(--studio-border)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Blocks className="w-5 h-5 text-indigo-500" />
            <h2 className="text-base font-bold text-[var(--studio-text-strong)]">Component Marketplace</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close marketplace"
            className="p-1.5 rounded-lg text-[var(--studio-muted)] hover:text-[var(--studio-text-strong)] hover:bg-[var(--studio-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[var(--studio-border)] bg-[var(--studio-elevated)] shrink-0">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-[var(--studio-muted-soft)] absolute left-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search community components & templates..."
              className="w-full h-9 bg-[var(--studio-input)] border border-[var(--studio-border)] rounded-lg pl-9 pr-3 text-xs text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto builder-scroll p-4 space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-elevated)] flex items-center justify-between gap-4 studio-card-highlight"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-[var(--studio-text-strong)] truncate">{item.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-medium">
                    {item.category}
                  </span>
                  <span className="text-xs text-amber-500 flex items-center gap-0.5">
                    <Star className="w-3 h-3 fill-amber-500" /> {item.stars}
                  </span>
                </div>
                <p className="text-xs text-[var(--studio-muted)] leading-relaxed">{item.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onImportComponent(item.files, item.name);
                  onClose();
                }}
                className="h-8 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium flex items-center gap-1.5 shrink-0 cursor-pointer studio-pressable"
              >
                <Download className="w-3.5 h-3.5" />
                Import
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
