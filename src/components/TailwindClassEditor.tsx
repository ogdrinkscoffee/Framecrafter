import React, { useMemo, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import {
  TAILWIND_CATEGORIES,
  type TailwindCategory,
  applyTailwindClassChange,
  findTailwindClassConflicts,
  parseClassList,
  searchTailwindCatalog,
} from '../utils/tailwindCatalog';

interface TailwindClassEditorProps {
  classNameValue: string;
  onCommitClassName: (nextClassName: string, label: string) => void;
}

export const TailwindClassEditor: React.FC<TailwindClassEditorProps> = ({
  classNameValue,
  onCommitClassName,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<TailwindCategory | 'All'>('All');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const tokens = useMemo(() => parseClassList(classNameValue), [classNameValue]);

  const suggestions = useMemo(() => {
    return searchTailwindCatalog(query, category).slice(0, 24);
  }, [query, category]);

  const trimmedQuery = query.trim();
  const customConflicts = useMemo(
    () => (trimmedQuery ? findTailwindClassConflicts(tokens, trimmedQuery) : []),
    [tokens, trimmedQuery]
  );

  const handleAddToken = (token: string) => {
    const clean = token.trim();
    if (!clean) return;
    const conflicts = findTailwindClassConflicts(tokens, clean);
    const next = applyTailwindClassChange(classNameValue, {
      type: 'replace-conflicts',
      token: clean,
    });
    const label =
      conflicts.length > 0
        ? `Class ${clean} (replaced ${conflicts.join(', ')})`
        : `Add class ${clean}`;
    onCommitClassName(next, label);
    setQuery('');
  };

  const handleRemoveToken = (token: string) => {
    const next = applyTailwindClassChange(classNameValue, {
      type: 'remove',
      token,
    });
    onCommitClassName(next, `Remove class ${token}`);
  };

  return (
    <div className="space-y-2" data-testid="tailwind-class-editor">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-[var(--studio-muted)]">
          Utility Classes
        </span>
        <span className="text-[11px] font-mono-tabular text-[var(--studio-muted-soft)]">
          {tokens.length} applied
        </span>
      </div>

      {/* Active class chips */}
      <div className="min-h-[34px] p-1.5 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-input)] flex flex-wrap gap-1">
        {tokens.length === 0 ? (
          <span className="text-[11px] text-[var(--studio-muted-soft)] px-1 py-0.5">
            No classes applied yet
          </span>
        ) : (
          tokens.map((cls) => (
            <span
              key={cls}
              className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded bg-[var(--studio-elevated)] border border-[var(--studio-border)] text-[11px] font-mono text-[var(--studio-text-strong)]"
            >
              <span>{cls}</span>
              <button
                type="button"
                onClick={() => handleRemoveToken(cls)}
                aria-label={`Remove class ${cls}`}
                className="p-0.5 rounded hover:bg-[var(--studio-hover)] text-[var(--studio-muted)] hover:text-rose-500 cursor-pointer"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </span>
          ))
        )}
      </div>

      {/* Combobox input */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[var(--studio-muted-soft)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onFocus={() => setDropdownOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!dropdownOpen) setDropdownOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && trimmedQuery) {
              e.preventDefault();
              handleAddToken(trimmedQuery);
            } else if (e.key === 'Escape') {
              setDropdownOpen(false);
            }
          }}
          placeholder="Add class (e.g. p-6, flex, bg-indigo-600)..."
          aria-label="Search or add Tailwind class"
          className="w-full h-7 pl-8 pr-16 rounded-md bg-[var(--studio-input)] border border-[var(--studio-border)] text-[11.5px] font-mono text-[var(--studio-text)] placeholder:text-[var(--studio-muted-soft)] focus:outline-none focus:border-indigo-500"
        />
        {trimmedQuery ? (
          <button
            type="button"
            onClick={() => handleAddToken(trimmedQuery)}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-5 px-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[10.5px] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-2.5 h-2.5" />
            <span>Add</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setDropdownOpen((v) => !v)}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[10.5px] font-medium text-[var(--studio-muted)] hover:text-[var(--studio-text)] px-1 cursor-pointer"
          >
            {dropdownOpen ? 'Hide' : 'Browse'}
          </button>
        )}
      </div>

      {/* Category & Suggestion Browser */}
      {dropdownOpen && (
        <div className="rounded-lg border border-[var(--studio-border)] bg-[var(--studio-elevated)] overflow-hidden">
          <div className="flex items-center gap-1 p-1 border-b border-[var(--studio-border)] overflow-x-auto builder-scroll">
            {(['All', ...TAILWIND_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2 py-0.5 rounded text-[10.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  category === cat
                    ? 'bg-indigo-600 text-white'
                    : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)] hover:bg-[var(--studio-hover)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {trimmedQuery && customConflicts.length > 0 && (
            <div className="px-2.5 py-1.5 text-[10.5px] bg-amber-500/10 border-b border-[var(--studio-border)] text-amber-600 dark:text-amber-300">
              Press Enter to apply <span className="font-mono font-semibold">{trimmedQuery}</span>{' '}
              (replaces {customConflicts.join(', ')})
            </div>
          )}

          <div className="max-h-44 overflow-y-auto builder-scroll divide-y divide-[var(--studio-border)]">
            {suggestions.length === 0 ? (
              <div className="px-3 py-2.5 text-[11px] text-[var(--studio-muted-soft)]">
                No catalog match. Press Enter to add &ldquo;{trimmedQuery}&rdquo; directly.
              </div>
            ) : (
              suggestions.map((item) => {
                const isApplied = tokens.includes(item.cls);
                const conflicts = findTailwindClassConflicts(tokens, item.cls);
                return (
                  <button
                    key={item.cls}
                    type="button"
                    onClick={() => (isApplied ? handleRemoveToken(item.cls) : handleAddToken(item.cls))}
                    className="w-full px-2.5 py-1.5 text-left hover:bg-[var(--studio-hover)] flex items-center justify-between gap-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {item.swatchHex && (
                        <span
                          className="w-3 h-3 rounded-sm border border-black/15 shrink-0"
                          style={{ backgroundColor: item.swatchHex }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-mono text-[11.5px] text-[var(--studio-text-strong)] truncate">
                        {item.cls}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-[10.5px]">
                      {isApplied ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                          Active
                        </span>
                      ) : conflicts.length > 0 ? (
                        <span className="text-amber-600 dark:text-amber-400">
                          Replaces {conflicts[0]}
                        </span>
                      ) : (
                        <span className="text-[var(--studio-muted-soft)] truncate max-w-[120px]">
                          {item.description}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
