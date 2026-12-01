import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Palette, Plus, Sparkles, SwatchBook, Trash2 } from 'lucide-react';
import { parseRootCssVariables } from '../utils/cssVariables';
import {
  COLOR_SHADE_STOPS,
  DESIGN_SYSTEM_PRESETS,
  exportDesignTokens,
  generateColorScaleFromHex,
} from '../utils/designTokens';
import { cssColorToHex } from '../utils/htmlSync';

interface GlobalStylesPanelProps {
  cssPath: string | null;
  cssContent: string;
  onPreviewRootVar: (name: string, value: string) => void;
  onCommitRootVar: (name: string, value: string, label: string) => void;
  onBatchUpdateRootVars?: (tokens: Record<string, string>, label: string) => void;
  onDeleteRootVar: (name: string) => void;
}

const FONT_STACK_PRESETS = [
  { label: 'Plus Jakarta Sans', value: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif' },
  { label: 'Manrope', value: '"Manrope", -apple-system, BlinkMacSystemFont, sans-serif' },
  { label: 'Bricolage Grotesque', value: '"Bricolage Grotesque", -apple-system, BlinkMacSystemFont, sans-serif' },
  { label: 'System Sans', value: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
  { label: 'Georgia Serif', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Monospace', value: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace' },
];

export const GlobalStylesPanel: React.FC<GlobalStylesPanelProps> = ({
  cssPath,
  cssContent,
  onPreviewRootVar,
  onCommitRootVar,
  onBatchUpdateRootVars,
  onDeleteRootVar,
}) => {
  const variables = useMemo(() => parseRootCssVariables(cssContent), [cssContent]);
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [newVarName, setNewVarName] = useState('');
  const [newVarValue, setNewVarValue] = useState('#2563eb');
  const [rampBaseHex, setRampBaseHex] = useState('#2563eb');
  const [rampPrefix, setRampPrefix] = useState('brand');
  const [exportFormat, setExportFormat] = useState<'css' | 'tailwind' | 'json'>('css');
  const [showExporter, setShowExporter] = useState(false);
  const [copiedTokens, setCopiedTokens] = useState(false);
  const commitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const next: Record<string, string> = {};
    for (const v of variables) {
      next[v.name] = v.value;
    }
    setDraftValues(next);
  }, [variables]);

  useEffect(() => {
    return () => {
      if (commitTimerRef.current !== null) {
        window.clearTimeout(commitTimerRef.current);
      }
    };
  }, []);

  const colorScale = useMemo(() => generateColorScaleFromHex(rampBaseHex), [rampBaseHex]);
  const exportedOutput = useMemo(
    () => exportDesignTokens(variables, exportFormat),
    [variables, exportFormat]
  );

  const scheduleColorCommit = (name: string, value: string) => {
    setDraftValues((prev) => ({ ...prev, [name]: value }));
    onPreviewRootVar(name, value);
    if (commitTimerRef.current !== null) {
      window.clearTimeout(commitTimerRef.current);
    }
    commitTimerRef.current = window.setTimeout(() => {
      onCommitRootVar(name, value, `Update ${name}`);
      commitTimerRef.current = null;
    }, 180);
  };

  const applyBatchTokens = (tokens: Record<string, string>, label: string) => {
    for (const [name, value] of Object.entries(tokens)) {
      onPreviewRootVar(name, value);
    }
    if (onBatchUpdateRootVars) {
      onBatchUpdateRootVars(tokens, label);
    } else {
      for (const [name, value] of Object.entries(tokens)) {
        onCommitRootVar(name, value, label);
      }
    }
  };

  const handleApplyShadeRamp = () => {
    const cleanPrefix =
      rampPrefix
        .trim()
        .toLowerCase()
        .replace(/^--+/, '')
        .replace(/[^a-z0-9-]+/g, '-') || 'brand';
    const tokens: Record<string, string> = {};
    for (const stop of COLOR_SHADE_STOPS) {
      tokens[`--${cleanPrefix}-${stop}`] = colorScale[stop];
    }
    applyBatchTokens(tokens, `Generate --${cleanPrefix} 50-900 color scale`);
  };

  const handleAddVar = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = newVarName.trim();
    if (!raw || !newVarValue.trim()) return;
    const normalized = raw.startsWith('--') ? raw : `--${raw}`;
    onPreviewRootVar(normalized, newVarValue.trim());
    onCommitRootVar(normalized, newVarValue.trim(), `Add ${normalized}`);
    setNewVarName('');
  };

  const handleCopyExport = async () => {
    try {
      await navigator.clipboard.writeText(exportedOutput);
      setCopiedTokens(true);
      window.setTimeout(() => setCopiedTokens(false), 1800);
    } catch {
      // Ignore clipboard failures in restricted environments
    }
  };

  const handleDownloadExport = () => {
    const ext = exportFormat === 'json' ? 'json' : 'css';
    const blob = new Blob([exportedOutput], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `design-tokens.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-[var(--studio-surface)]">
      <div className="px-4 py-3 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] flex items-center justify-between shrink-0">
        <div className="min-w-0">
          <h2 className="studio-section-header">Design System Studio</h2>
          <p className="text-[12px] text-[var(--studio-muted)] font-mono-tabular truncate mt-0.5">
            {cssPath || 'styles.css (will be created)'}
          </p>
        </div>
        <Palette className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" strokeWidth={1.5} />
      </div>

      <div className="flex-1 overflow-y-auto builder-scroll p-3.5 space-y-4">
        {/* Curated Theme Presets */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="studio-section-header flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              Theme Presets
            </h3>
            <span className="text-[10.5px] text-[var(--studio-muted-soft)]">One-click palette</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {DESIGN_SYSTEM_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyBatchTokens(preset.tokens, `Apply ${preset.name} theme`)}
                title={preset.tagline}
                className="p-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-elevated)] hover:bg-[var(--studio-hover)] hover:border-indigo-500/50 text-left space-y-1.5 cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-1">
                  {[
                    preset.tokens['--bg-canvas'],
                    preset.tokens['--accent-color'],
                    preset.tokens['--text-primary'],
                  ].map((swatch, idx) => (
                    <span
                      key={idx}
                      className="w-3 h-3 rounded-sm border border-black/15"
                      style={{ backgroundColor: swatch }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <div className="text-[11.5px] font-semibold text-[var(--studio-text-strong)] truncate">
                  {preset.name}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 50-900 Color Scale Ramp Generator */}
        <section className="p-2.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-elevated)] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="studio-section-header flex items-center gap-1.5">
              <SwatchBook className="w-3.5 h-3.5 text-cyan-500" />
              50–900 Color Scale
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <label
              className="relative w-7 h-7 rounded-md border border-[var(--studio-border-strong)] shrink-0 overflow-hidden cursor-pointer"
              style={{ backgroundColor: rampBaseHex }}
              title="Pick base 500 color"
            >
              <input
                type="color"
                aria-label="Base 500 color for scale generator"
                value={rampBaseHex}
                onChange={(e) => setRampBaseHex(e.target.value)}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </label>
            <input
              type="text"
              aria-label="Token prefix name"
              value={rampPrefix}
              onChange={(e) => setRampPrefix(e.target.value)}
              placeholder="brand"
              className="flex-1 min-w-0 h-7 px-2 rounded-md bg-[var(--studio-input)] border border-[var(--studio-border)] text-[11.5px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={handleApplyShadeRamp}
              className="h-7 px-2.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
            >
              Generate
            </button>
          </div>
          <div className="grid grid-cols-10 gap-0.5 pt-0.5">
            {COLOR_SHADE_STOPS.map((stop) => (
              <div
                key={stop}
                title={`--${rampPrefix}-${stop}: ${colorScale[stop]}`}
                className="h-5 rounded-[3px] border border-black/10"
                style={{ backgroundColor: colorScale[stop] }}
              />
            ))}
          </div>
        </section>

        {/* Active :root Tokens List */}
        {variables.length === 0 ? (
          <div className="rounded-xl border border-[var(--studio-border)] bg-[var(--studio-elevated)] studio-card-highlight p-4 text-center space-y-1.5">
            <p className="text-[12.5px] font-medium text-[var(--studio-text)]">No :root CSS variables found</p>
            <p className="text-[11.5px] text-[var(--studio-muted)] leading-relaxed">
              Apply a preset above or add a CSS custom property below to define global design tokens.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {variables.map((entry) => {
              const val = draftValues[entry.name] ?? entry.value;
              const hex = entry.kind === 'color' ? cssColorToHex(val) || '#3b82f6' : '';

              return (
                <div
                  key={entry.name}
                  className="p-2.5 rounded-xl border border-[var(--studio-border)] bg-[var(--studio-elevated)] studio-card-highlight space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`cssvar-${entry.name}`}
                      className="text-[12px] font-mono-tabular font-medium text-cyan-700 dark:text-cyan-300 truncate"
                      title={entry.name}
                    >
                      {entry.name}
                    </label>
                    <button
                      type="button"
                      onClick={() => onDeleteRootVar(entry.name)}
                      aria-label={`Delete variable ${entry.name}`}
                      title={`Delete ${entry.name}`}
                      className="p-1 rounded-md text-[var(--studio-muted-soft)] hover:text-red-500 dark:hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>

                  {entry.kind === 'color' ? (
                    <div className="flex items-center gap-2 rounded-lg bg-[var(--studio-bg)] border border-[var(--studio-border)] px-2 py-1 focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500/60">
                      <label
                        className="relative w-5 h-5 rounded-md border border-[var(--studio-border-strong)] shrink-0 overflow-hidden cursor-pointer shadow-xs"
                        style={{ backgroundColor: hex }}
                        title="Pick color"
                      >
                        <input
                          type="color"
                          aria-label={`${entry.name} color picker`}
                          value={hex}
                          onChange={(e) => scheduleColorCommit(entry.name, e.target.value)}
                          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        />
                      </label>
                      <input
                        id={`cssvar-${entry.name}`}
                        type="text"
                        value={val}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setDraftValues((prev) => ({ ...prev, [entry.name]: nextVal }));
                          onPreviewRootVar(entry.name, nextVal);
                        }}
                        onBlur={() => {
                          if (val !== entry.value) {
                            onCommitRootVar(entry.name, val, `Update ${entry.name}`);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            onCommitRootVar(entry.name, val, `Update ${entry.name}`);
                          }
                        }}
                        className="flex-1 min-w-0 bg-transparent text-[12px] font-mono-tabular text-[var(--studio-text)] focus:outline-none"
                      />
                    </div>
                  ) : entry.kind === 'font' ? (
                    <div className="space-y-1.5">
                      <select
                        aria-label={`${entry.name} font preset`}
                        value={FONT_STACK_PRESETS.some((p) => p.value === val) ? val : '__custom__'}
                        onChange={(e) => {
                          if (e.target.value === '__custom__') return;
                          const nextVal = e.target.value;
                          setDraftValues((prev) => ({ ...prev, [entry.name]: nextVal }));
                          onPreviewRootVar(entry.name, nextVal);
                          onCommitRootVar(entry.name, nextVal, `Update ${entry.name}`);
                        }}
                        className="w-full rounded-lg bg-[var(--studio-bg)] border border-[var(--studio-border)] px-2 py-1.5 text-[12px] text-[var(--studio-text)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60"
                      >
                        {FONT_STACK_PRESETS.map((preset) => (
                          <option key={preset.label} value={preset.value}>
                            {preset.label}
                          </option>
                        ))}
                        {!FONT_STACK_PRESETS.some((p) => p.value === val) && (
                          <option value="__custom__">Custom Stack</option>
                        )}
                      </select>
                      <input
                        id={`cssvar-${entry.name}`}
                        type="text"
                        value={val}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setDraftValues((prev) => ({ ...prev, [entry.name]: nextVal }));
                          onPreviewRootVar(entry.name, nextVal);
                        }}
                        onBlur={() => {
                          if (val !== entry.value) {
                            onCommitRootVar(entry.name, val, `Update ${entry.name}`);
                          }
                        }}
                        className="w-full rounded-lg bg-[var(--studio-bg)] border border-[var(--studio-border)] px-2 py-1 text-[11.5px] font-mono-tabular text-[var(--studio-text-secondary)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60"
                      />
                    </div>
                  ) : (
                    <input
                      id={`cssvar-${entry.name}`}
                      type="text"
                      value={val}
                      onChange={(e) => {
                        const nextVal = e.target.value;
                        setDraftValues((prev) => ({ ...prev, [entry.name]: nextVal }));
                        onPreviewRootVar(entry.name, nextVal);
                      }}
                      onBlur={() => {
                        if (val !== entry.value) {
                          onCommitRootVar(entry.name, val, `Update ${entry.name}`);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          onCommitRootVar(entry.name, val, `Update ${entry.name}`);
                        }
                      }}
                      className="w-full rounded-lg bg-[var(--studio-bg)] border border-[var(--studio-border)] px-2 py-1.5 text-[12px] font-mono-tabular text-[var(--studio-text)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60"
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Export Tokens Drawer */}
        <section className="pt-3 border-t border-[var(--studio-border)] space-y-2">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setShowExporter((v) => !v)}
              className="studio-section-header hover:text-[var(--studio-text-strong)] cursor-pointer"
            >
              Export Design Tokens {showExporter ? '▾' : '▸'}
            </button>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleCopyExport}
                className="h-6 px-2 rounded border border-[var(--studio-border)] bg-[var(--studio-elevated)] hover:bg-[var(--studio-hover)] text-[10.5px] font-medium text-[var(--studio-text)] inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedTokens ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>{copiedTokens ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadExport}
                aria-label="Download exported tokens"
                className="h-6 px-2 rounded border border-[var(--studio-border)] bg-[var(--studio-elevated)] hover:bg-[var(--studio-hover)] text-[10.5px] font-medium text-[var(--studio-text)] inline-flex items-center gap-1 cursor-pointer"
              >
                <Download className="w-3 h-3" />
              </button>
            </div>
          </div>

          {showExporter && (
            <div className="space-y-1.5">
              <div className="grid grid-cols-3 gap-1">
                {(
                  [
                    { id: 'css', label: 'CSS :root' },
                    { id: 'tailwind', label: 'Tailwind @theme' },
                    { id: 'json', label: 'JSON' },
                  ] as const
                ).map((fmt) => (
                  <button
                    key={fmt.id}
                    type="button"
                    onClick={() => setExportFormat(fmt.id)}
                    className={`h-6 rounded text-[10.5px] font-medium cursor-pointer ${
                      exportFormat === fmt.id
                        ? 'bg-indigo-600 text-white'
                        : 'bg-[var(--studio-elevated)] border border-[var(--studio-border)] text-[var(--studio-muted)]'
                    }`}
                  >
                    {fmt.label}
                  </button>
                ))}
              </div>
              <pre className="p-2 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-bg)] text-[10.5px] font-mono text-[var(--studio-text)] max-h-36 overflow-auto builder-scroll">
                {exportedOutput}
              </pre>
            </div>
          )}
        </section>

        {/* Add Variable Form */}
        <form
          onSubmit={handleAddVar}
          className="pt-3.5 border-t border-[var(--studio-border)] space-y-2.5"
        >
          <div className="studio-section-header">Add :root Variable</div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              aria-label="New CSS variable name"
              value={newVarName}
              onChange={(e) => setNewVarName(e.target.value)}
              placeholder="--brand-gold"
              className="rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)] studio-card-highlight px-2.5 py-1.5 text-[12px] font-mono-tabular text-[var(--studio-text)] placeholder:text-[var(--studio-muted-soft)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60"
            />
            <input
              type="text"
              aria-label="New CSS variable value"
              value={newVarValue}
              onChange={(e) => setNewVarValue(e.target.value)}
              placeholder="#f59e0b"
              className="rounded-lg bg-[var(--studio-elevated)] border border-[var(--studio-border)] studio-card-highlight px-2.5 py-1.5 text-[12px] font-mono-tabular text-[var(--studio-text)] placeholder:text-[var(--studio-muted-soft)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60"
            />
          </div>
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-gradient-to-b from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 border border-indigo-400/30 shadow-[0_0_16px_rgba(99,102,241,0.3),inset_0_1px_0_rgba(255,255,255,0.2)] text-[12px] font-semibold text-white transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
            Add Global Variable
          </button>
        </form>
      </div>
    </div>
  );
};
