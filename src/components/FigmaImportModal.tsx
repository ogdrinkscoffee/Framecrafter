import React, { useState } from 'react';
import { Code, FileUp, Sparkles, X } from 'lucide-react';
import type { ProjectFile } from '../types/editor';

interface FigmaImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportSvg: (svgContent: string, title: string) => void;
}

export const FigmaImportModal: React.FC<FigmaImportModalProps> = ({
  isOpen,
  onClose,
  onImportSvg,
}) => {
  const [svgInput, setSvgInput] = useState('');
  const [title, setTitle] = useState('FigmaImportComponent');

  if (!isOpen) return null;

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!svgInput.trim()) return;
    onImportSvg(svgInput.trim(), title.trim() || 'FigmaImportComponent');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-[var(--studio-surface)] border border-[var(--studio-border)] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-[var(--studio-border)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <FileUp className="w-5 h-5 text-indigo-500" />
            <h2 className="text-base font-bold text-[var(--studio-text-strong)]">Figma &amp; SVG Design Importer</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close importer"
            className="p-1.5 rounded-lg text-[var(--studio-muted)] hover:text-[var(--studio-text-strong)] hover:bg-[var(--studio-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleImport} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--studio-text)]">Component / Page Name</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-8 px-2.5 rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)] text-xs text-[var(--studio-text)] focus:outline-none focus:border-indigo-500 font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[var(--studio-text)]">Paste SVG Markup or Figma Copy Code</label>
            <textarea
              rows={8}
              value={svgInput}
              onChange={(e) => setSvgInput(e.target.value)}
              placeholder="<svg viewBox='0 0 24 24'>...</svg>"
              className="w-full p-2.5 rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)] text-xs font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500 resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-[var(--studio-border)] text-xs font-medium text-[var(--studio-text)] hover:bg-[var(--studio-hover)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer studio-pressable"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Convert &amp; Import to Canvas
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
