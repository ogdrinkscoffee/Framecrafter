import React, { useCallback, useMemo, useState } from 'react';
import {
  BarChart3,
  Blocks,
  Braces,
  ChevronDown,
  ChevronRight,
  Code2,
  Cpu,
  Copy,
  Download,
  FileCode2,
  FileImage,
  FilePlus2,
  FileText,
  Folder,
  FolderOpen,
  Globe,
  Palette,
  PanelLeftClose,
  Pencil,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { ProjectFile, SampleTemplate } from '../types/editor';
import { searchProjectFiles } from '../utils/fileSearch';
import {
  buildProjectFileTree,
  getFileBadgeStyle,
  type FileTreeNode,
} from '../utils/fileTree';
import { listSiteHtmlPages } from '../utils/sitePages';
import { HoverIconButton } from './StudioPrimitives';

interface FileExplorerProps {
  widthPx: number;
  onCollapse: () => void;
  files: ProjectFile[];
  activeFilePath: string | null;
  entryHtmlPath: string | null;
  /** Repository-relative root of the active platform target ('' = repo root). */
  targetRootPath?: string;
  templates: SampleTemplate[];
  activeTemplateId: string | null;
  onSelectFile: (path: string) => void;
  onOpenCodeEditor: (path: string, lineNumber?: number) => void;
  onDownloadFile: (file: ProjectFile) => void;
  onCreateFile: (filename: string) => void;
  onLoadTemplate: (templateId: string) => void;
  onOpenComponentLibrary?: () => void;
  onOpenProjectStats?: () => void;
  onSwitchPage?: (pagePath: string) => void;
  onCreatePage?: (rawFilename: string) => { ok: boolean; error?: string } | void;
  onDuplicatePage?: (sourcePath: string) => void;
  onRenamePage?: (oldPath: string, nextFilename: string) => { ok: boolean; error?: string } | void;
  onDeletePage?: (targetPath: string) => void;
  onSyncHeaderFooterPages?: (
    sourcePath: string,
    options: { syncHeader: boolean; syncFooter: boolean }
  ) => void;
}

export const FileExplorer: React.FC<FileExplorerProps> = ({
  widthPx,
  onCollapse,
  files,
  activeFilePath,
  entryHtmlPath,
  targetRootPath = '',
  templates,
  activeTemplateId,
  onSelectFile,
  onOpenCodeEditor,
  onDownloadFile,
  onCreateFile,
  onLoadTemplate,
  onOpenComponentLibrary,
  onOpenProjectStats,
  onSwitchPage,
  onCreatePage,
  onDuplicatePage,
  onRenamePage,
  onDeletePage,
  onSyncHeaderFooterPages,
}) => {
  const [sidebarTab, setSidebarTab] = useState<'files' | 'pages'>('files');
  const [isCreating, setIsCreating] = useState(false);
  const [newFilename, setNewFilename] = useState('');
  const [newPageName, setNewPageName] = useState('');
  const [pageError, setPageError] = useState<string | null>(null);
  const [renamingPagePath, setRenamingPagePath] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [syncHeaderOpt, setSyncHeaderOpt] = useState(true);
  const [syncFooterOpt, setSyncFooterOpt] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedFolders, setCollapsedFolders] = useState<Record<string, boolean>>({});

  const scopePrefix = targetRootPath.replace(/\/+$/, '');

  // Re-root the tree at the target folder while leaving the workspace map untouched.
  const scopedFiles = useMemo(() => {
    if (!scopePrefix) return files;
    const prefix = `${scopePrefix}/`;
    return files
      .filter((file) => file.path.startsWith(prefix))
      .map((file) => ({ ...file, path: file.path.slice(prefix.length) }));
  }, [files, scopePrefix]);

  const toFullPath = useCallback(
    (path: string) => (scopePrefix ? `${scopePrefix}/${path}` : path),
    [scopePrefix]
  );
  const toScopedPath = useCallback(
    (path: string | null) => {
      if (!path || !scopePrefix) return path;
      const prefix = `${scopePrefix}/`;
      return path.startsWith(prefix) ? path.slice(prefix.length) : path;
    },
    [scopePrefix]
  );

  const scopedActiveFilePath = toScopedPath(activeFilePath);
  const scopedEntryHtmlPath = toScopedPath(entryHtmlPath);

  const handleSelectFile = useCallback(
    (path: string) => onSelectFile(toFullPath(path)),
    [onSelectFile, toFullPath]
  );
  const handleOpenCodeEditor = useCallback(
    (path: string, lineNumber?: number) => onOpenCodeEditor(toFullPath(path), lineNumber),
    [onOpenCodeEditor, toFullPath]
  );
  const handleDownloadFile = useCallback(
    (file: ProjectFile) => onDownloadFile({ ...file, path: toFullPath(file.path) }),
    [onDownloadFile, toFullPath]
  );

  const searchResults = useMemo(
    () => searchProjectFiles(scopedFiles, searchQuery),
    [scopedFiles, searchQuery]
  );

  const fileTree = useMemo(() => buildProjectFileTree(scopedFiles), [scopedFiles]);
  const sitePages = useMemo(() => listSiteHtmlPages(scopedFiles), [scopedFiles]);

  const isSearching = searchQuery.trim().length > 0;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFilename.trim();
    if (!trimmed) return;
    onCreateFile(toFullPath(trimmed));
    setNewFilename('');
    setIsCreating(false);
  };

  const handleCreatePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPageError(null);
    const trimmed = newPageName.trim();
    if (!trimmed) return;
    if (onCreatePage) {
      const res = onCreatePage(toFullPath(trimmed));
      if (res && !res.ok && res.error) {
        setPageError(res.error);
        return;
      }
    }
    setNewPageName('');
  };

  const handleRenameSubmit = (e: React.FormEvent, oldScopedPath: string) => {
    e.preventDefault();
    setPageError(null);
    const trimmed = renameDraft.trim();
    if (!trimmed) {
      setRenamingPagePath(null);
      return;
    }
    if (onRenamePage) {
      const res = onRenamePage(toFullPath(oldScopedPath), toFullPath(trimmed));
      if (res && !res.ok && res.error) {
        setPageError(res.error);
        return;
      }
    }
    setRenamingPagePath(null);
  };

  const toggleFolder = (folderPath: string) => {
    setCollapsedFolders((prev) => ({ ...prev, [folderPath]: !prev[folderPath] }));
  };

  return (
    <aside
      data-testid="left-sidebar"
      style={{ width: `${widthPx}px` }}
      className="shrink-0 border border-[var(--studio-border)] rounded-[14px] bg-[var(--studio-surface)] studio-panel-shadow flex flex-col min-h-0 overflow-hidden"
    >
      {/* Header */}
      <div className="h-9 px-3 border-b border-[var(--studio-border)] flex items-center justify-between gap-2 shrink-0">
        <span className="studio-section-header truncate">
          {sidebarTab === 'pages' ? 'Site Pages' : 'Project Files'}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {onOpenComponentLibrary && (
            <HoverIconButton
              size="xs"
              onClick={onOpenComponentLibrary}
              label="Library"
              ariaLabel="Open Component Library drawer"
              title="Open Component Library Drawer"
              tone="accent"
              icon={<Blocks className="w-3.5 h-3.5" strokeWidth={1.4} />}
            />
          )}
          <HoverIconButton
            size="xs"
            onClick={() => {
              setSidebarTab('files');
              setIsCreating((prev) => !prev);
            }}
            label="New File"
            ariaLabel="Create new file"
            title="New File"
            active={isCreating}
            tone="accent"
            icon={<FilePlus2 className="w-3.5 h-3.5" strokeWidth={1.4} />}
          />
          <HoverIconButton
            size="xs"
            onClick={onCollapse}
            label="Hide"
            ariaLabel="Collapse Project Files sidebar"
            title="Collapse Project Files (Ctrl+B)"
            icon={<PanelLeftClose className="w-3.5 h-3.5" strokeWidth={1.4} />}
          />
        </div>
      </div>

      {/* [Files | Pages] Segmented Bar */}
      <div className="px-2.5 py-1.5 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] shrink-0">
        <div
          role="tablist"
          aria-label="Explorer View Switcher"
          className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[var(--studio-bg)] border border-[var(--studio-border)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sidebarTab === 'files'}
            onClick={() => setSidebarTab('files')}
            className={`h-6 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              sidebarTab === 'files'
                ? 'bg-[var(--studio-elevated)] text-[var(--studio-text-strong)] shadow-xs'
                : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
            }`}
          >
            Files ({scopedFiles.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sidebarTab === 'pages'}
            onClick={() => setSidebarTab('pages')}
            data-testid="explorer-pages-tab"
            className={`h-6 rounded-md text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              sidebarTab === 'pages'
                ? 'bg-[var(--studio-elevated)] text-[var(--studio-text-strong)] shadow-xs'
                : 'text-[var(--studio-muted)] hover:text-[var(--studio-text)]'
            }`}
          >
            Pages ({sitePages.length})
          </button>
        </div>
      </div>

      {sidebarTab === 'files' ? (
        <>
          {/* Global Search Input */}
          <div className="px-2.5 py-2 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] shrink-0">
            <div className="relative flex items-center">
              <Search
                className="w-3.5 h-3.5 text-[var(--studio-muted-soft)] absolute left-2.5 pointer-events-none"
                strokeWidth={1.4}
              />
              <input
                type="text"
                aria-label="Search files or content"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search files or code..."
                className="w-full h-7 bg-[var(--studio-input)] hover:bg-[var(--studio-hover)]/50 border border-[var(--studio-border)] rounded-md pl-7.5 pr-7 text-[12px] text-[var(--studio-text)] placeholder:text-[var(--studio-muted-soft)] focus:outline-none focus:border-[var(--studio-accent)] focus:ring-1 focus:ring-[var(--studio-accent)]/60 transition-colors"
              />
              {isSearching && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-1.5 p-0.5 rounded text-[var(--studio-muted)] hover:text-[var(--studio-text-strong)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.4} />
                </button>
              )}
            </div>
          </div>

          {/* New File Input */}
          {isCreating && (
            <form
              onSubmit={handleCreateSubmit}
              className="px-2.5 py-2 border-b border-[var(--studio-border)] bg-[var(--studio-bg)] flex items-center gap-1.5"
            >
              <input
                type="text"
                value={newFilename}
                onChange={(e) => setNewFilename(e.target.value)}
                placeholder="e.g. src/notes.css"
                autoFocus
                className="flex-1 min-w-0 h-7 bg-[var(--studio-elevated)] border border-[var(--studio-border-strong)] rounded-md px-2 text-[12px] font-mono-tabular text-[var(--studio-text)] placeholder:text-[var(--studio-muted-soft)] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/60"
              />
              <button
                type="submit"
                className="h-7 px-2.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-[11.5px] font-semibold text-white shrink-0 studio-pressable cursor-pointer"
              >
                Add
              </button>
            </form>
          )}

          {/* File Tree / Search Results */}
          <div className="flex-1 overflow-y-auto builder-scroll px-2 py-2 space-y-0.5">
            {scopedFiles.length === 0 ? (
              <div className="px-2 py-6 text-xs text-[var(--studio-muted-soft)] text-center">
                No files loaded. Upload a folder or pick a template below.
              </div>
            ) : isSearching ? (
              searchResults.length === 0 ? (
                <div className="px-2 py-6 text-xs text-[var(--studio-muted-soft)] text-center">
                  No matches for &ldquo;{searchQuery.trim()}&rdquo;
                </div>
              ) : (
                searchResults.map(({ file, lineMatches, totalLineMatches }) => {
                  const isActive = file.path === scopedActiveFilePath;
                  const isEntry = file.path === scopedEntryHtmlPath;
                  return (
                    <div key={file.path} className="space-y-0.5">
                      <FileRow
                        file={file}
                        label={file.path}
                        isActive={isActive}
                        isEntry={isEntry}
                        matchCount={totalLineMatches}
                        onSelect={() => {
                          handleSelectFile(file.path);
                          handleOpenCodeEditor(file.path, lineMatches[0]?.lineNumber);
                        }}
                        onDoubleClick={() => handleOpenCodeEditor(file.path)}
                        onDownload={() => handleDownloadFile(file)}
                      />

                      {lineMatches.length > 0 && (
                        <div className="ml-3 pl-2.5 border-l border-[var(--studio-border)] pb-1 space-y-0.5">
                          {lineMatches.map((match) => (
                            <button
                              key={`${file.path}-L${match.lineNumber}`}
                              type="button"
                              onClick={() => handleOpenCodeEditor(file.path, match.lineNumber)}
                              className="w-full text-left flex items-baseline gap-1.5 px-1.5 py-1 rounded-md text-[11px] text-[var(--studio-muted)] hover:text-[var(--studio-text-strong)] hover:bg-[var(--studio-hover)]/70 transition-colors cursor-pointer"
                            >
                              <span className="font-mono-tabular text-indigo-600 dark:text-indigo-400 shrink-0">
                                L{match.lineNumber}
                              </span>
                              <span className="truncate font-mono-tabular">{match.lineText}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )
            ) : (
              fileTree.map((node) => (
                <TreeNodeBranch
                  key={node.path}
                  node={node}
                  activeFilePath={scopedActiveFilePath}
                  entryHtmlPath={scopedEntryHtmlPath}
                  collapsedFolders={collapsedFolders}
                  onToggleFolder={toggleFolder}
                  onSelectFile={handleSelectFile}
                  onOpenCodeEditor={handleOpenCodeEditor}
                  onDownloadFile={handleDownloadFile}
                />
              ))
            )}
          </div>
        </>
      ) : (
        /* Pages Route Builder View */
        <div className="flex-1 flex flex-col min-h-0">
          <form
            onSubmit={handleCreatePageSubmit}
            className="p-2.5 border-b border-[var(--studio-border)] space-y-1.5 bg-[var(--studio-surface)] shrink-0"
          >
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={newPageName}
                onChange={(e) => {
                  setNewPageName(e.target.value);
                  if (pageError) setPageError(null);
                }}
                placeholder="pricing.html"
                aria-label="New page filename"
                className="flex-1 min-w-0 h-7 px-2 rounded-md bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12px] font-mono text-[var(--studio-text)] placeholder:text-[var(--studio-muted-soft)] focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="h-7 px-2.5 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-[11.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                New Page
              </button>
            </div>
            {pageError && (
              <div className="text-[11px] text-rose-500" role="alert">
                {pageError}
              </div>
            )}
          </form>

          <div className="flex-1 overflow-y-auto builder-scroll p-2 space-y-1.5">
            {sitePages.length === 0 ? (
              <div className="py-6 text-center text-[11.5px] text-[var(--studio-muted-soft)]">
                No HTML pages found. Create one above.
              </div>
            ) : (
              sitePages.map((page) => {
                const isActivePage = page.path === scopedEntryHtmlPath;
                const isRenaming = renamingPagePath === page.path;
                return (
                  <div
                    key={page.path}
                    className={`rounded-lg border p-2 space-y-1.5 transition-colors ${
                      isActivePage
                        ? 'bg-indigo-500/12 border-indigo-500/45'
                        : 'bg-[var(--studio-elevated)] border-[var(--studio-border)]'
                    }`}
                  >
                    {isRenaming ? (
                      <form
                        onSubmit={(e) => handleRenameSubmit(e, page.path)}
                        className="flex items-center gap-1"
                      >
                        <input
                          type="text"
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          autoFocus
                          aria-label={`Rename ${page.path}`}
                          className="flex-1 min-w-0 h-6 px-1.5 rounded bg-[var(--studio-input)] border border-indigo-500 text-[11.5px] font-mono text-[var(--studio-text)] focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="h-6 px-2 rounded bg-indigo-600 text-white text-[10.5px] font-medium cursor-pointer"
                        >
                          Save
                        </button>
                      </form>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSwitchPage?.(toFullPath(page.path))}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--studio-text-strong)] truncate">
                            <Globe className="w-3 h-3 text-indigo-500 shrink-0" />
                            <span className="truncate">{page.title}</span>
                          </div>
                          <div className="text-[11px] font-mono-tabular text-[var(--studio-muted)] truncate mt-0.5">
                            /{page.path} {isActivePage ? '· Active' : ''}
                          </div>
                        </button>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-1 pt-1 border-t border-[var(--studio-border-subtle)] text-[10.5px]">
                      <span className="text-[var(--studio-muted-soft)] truncate">
                        {page.hasHeader ? 'Header' : 'No header'} · {page.hasFooter ? 'Footer' : 'No footer'}
                      </span>
                      <div className="flex items-center gap-0.5 shrink-0">
                        {onDuplicatePage && (
                          <button
                            type="button"
                            onClick={() => onDuplicatePage(toFullPath(page.path))}
                            title={`Duplicate ${page.path}`}
                            aria-label={`Duplicate ${page.path}`}
                            className="p-1 rounded hover:bg-[var(--studio-hover)] text-[var(--studio-muted)] hover:text-[var(--studio-text-strong)] cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        )}
                        {onRenamePage && (
                          <button
                            type="button"
                            onClick={() => {
                              setRenamingPagePath(page.path);
                              setRenameDraft(page.path);
                            }}
                            title={`Rename ${page.path}`}
                            aria-label={`Rename ${page.path}`}
                            className="p-1 rounded hover:bg-[var(--studio-hover)] text-[var(--studio-muted)] hover:text-[var(--studio-text-strong)] cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                        {onDeletePage && sitePages.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeletePage(toFullPath(page.path))}
                            title={`Delete ${page.path}`}
                            aria-label={`Delete ${page.path}`}
                            className="p-1 rounded hover:bg-rose-500/15 text-[var(--studio-muted)] hover:text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {onSyncHeaderFooterPages && sitePages.length > 1 && scopedEntryHtmlPath && (
            <div className="p-2.5 border-t border-[var(--studio-border)] bg-[var(--studio-bg)] space-y-2 shrink-0">
              <div className="flex items-center gap-3 text-[11px] text-[var(--studio-muted)]">
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncHeaderOpt}
                    onChange={(e) => setSyncHeaderOpt(e.target.checked)}
                    className="rounded border-[var(--studio-border)]"
                  />
                  <span>Header</span>
                </label>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncFooterOpt}
                    onChange={(e) => setSyncFooterOpt(e.target.checked)}
                    className="rounded border-[var(--studio-border)]"
                  />
                  <span>Footer</span>
                </label>
              </div>
              <button
                type="button"
                disabled={!syncHeaderOpt && !syncFooterOpt}
                onClick={() =>
                  onSyncHeaderFooterPages(toFullPath(scopedEntryHtmlPath), {
                    syncHeader: syncHeaderOpt,
                    syncFooter: syncFooterOpt,
                  })
                }
                className="w-full h-7 px-2.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-elevated)] hover:bg-[var(--studio-hover)] text-[11px] font-medium text-[var(--studio-text-strong)] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45"
              >
                <RefreshCw className="w-3 h-3 text-indigo-500" />
                <span>Sync to All Pages</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Starter Templates Section */}
      <div className="border-t border-[var(--studio-border)] p-2.5 space-y-2 shrink-0 bg-[var(--studio-surface)]">
        <div className="studio-section-header px-0.5">Starter Templates</div>
        <div className="space-y-1.5">
          {templates.map((tpl) => {
            const isCurrent = tpl.id === activeTemplateId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onLoadTemplate(tpl.id)}
                className={`group w-full text-left p-2 rounded-lg border studio-card-highlight studio-pressable cursor-pointer flex items-center gap-2 ${
                  isCurrent
                    ? 'bg-[var(--studio-elevated)] border-indigo-500/45 text-[var(--studio-text-strong)]'
                    : 'bg-[var(--studio-elevated)]/60 border-[var(--studio-border)] text-[var(--studio-text)] hover:bg-[var(--studio-hover)]/70 hover:border-[var(--studio-border-strong)]'
                }`}
              >
                <TemplateWireframeThumb templateId={tpl.id} active={isCurrent} />
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-semibold text-[var(--studio-text-strong)] truncate">
                    {tpl.name}
                  </div>
                  <div className="text-[11px] text-[var(--studio-muted)] line-clamp-1 mt-0.5">
                    {tpl.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="pt-0.5 px-0.5 flex items-center justify-between text-[11px] text-[var(--studio-muted-soft)] font-mono-tabular">
          {onOpenProjectStats ? (
            <button
              type="button"
              onClick={onOpenProjectStats}
              title="View Project Statistics"
              className="inline-flex items-center gap-1 text-[var(--studio-muted)] hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors cursor-pointer"
            >
              <BarChart3 className="w-3 h-3" strokeWidth={1.5} />
              <span>
                {files.length} {files.length === 1 ? 'file' : 'files'}
              </span>
            </button>
          ) : (
            <span>
              {files.length} {files.length === 1 ? 'file' : 'files'}
            </span>
          )}
          <span className="truncate max-w-[140px]" title={entryHtmlPath ?? 'no html entry'}>
            {entryHtmlPath ?? 'no html entry'}
          </span>
        </div>
      </div>
    </aside>
  );
};

interface TreeNodeBranchProps {
  node: FileTreeNode;
  activeFilePath: string | null;
  entryHtmlPath: string | null;
  collapsedFolders: Record<string, boolean>;
  onToggleFolder: (folderPath: string) => void;
  onSelectFile: (path: string) => void;
  onOpenCodeEditor: (path: string) => void;
  onDownloadFile: (file: ProjectFile) => void;
}

const TreeNodeBranch: React.FC<TreeNodeBranchProps> = ({
  node,
  activeFilePath,
  entryHtmlPath,
  collapsedFolders,
  onToggleFolder,
  onSelectFile,
  onOpenCodeEditor,
  onDownloadFile,
}) => {
  if (node.kind === 'file') {
    return (
      <FileRow
        file={node.file}
        label={node.name}
        isActive={node.file.path === activeFilePath}
        isEntry={node.file.path === entryHtmlPath}
        onSelect={() => onSelectFile(node.file.path)}
        onDoubleClick={() => onOpenCodeEditor(node.file.path)}
        onDownload={() => onDownloadFile(node.file)}
      />
    );
  }

  const isCollapsed = Boolean(collapsedFolders[node.path]);

  return (
    <div className="space-y-0.5">
      <button
        type="button"
        onClick={() => onToggleFolder(node.path)}
        aria-expanded={!isCollapsed}
        className="w-full h-7 flex items-center gap-1.5 px-2 rounded-md text-[12px] font-medium text-[var(--studio-text)] hover:bg-[var(--studio-elevated)] transition-colors cursor-pointer text-left"
      >
        {isCollapsed ? (
          <ChevronRight className="w-3.5 h-3.5 text-[var(--studio-muted-soft)] shrink-0" strokeWidth={1.4} />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-[var(--studio-muted-soft)] shrink-0" strokeWidth={1.4} />
        )}
        {isCollapsed ? (
          <Folder className="w-3.5 h-3.5 text-[var(--studio-muted)] shrink-0" strokeWidth={1.4} />
        ) : (
          <FolderOpen className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" strokeWidth={1.4} />
        )}
        <span className="truncate">{node.name}</span>
      </button>

      {!isCollapsed && (
        <div className="ml-3.5 pl-2 border-l border-[var(--studio-border)] space-y-0.5">
          {node.children.map((child) => (
            <TreeNodeBranch
              key={child.path}
              node={child}
              activeFilePath={activeFilePath}
              entryHtmlPath={entryHtmlPath}
              collapsedFolders={collapsedFolders}
              onToggleFolder={onToggleFolder}
              onSelectFile={onSelectFile}
              onOpenCodeEditor={onOpenCodeEditor}
              onDownloadFile={onDownloadFile}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface FileRowProps {
  file: ProjectFile;
  label: string;
  isActive: boolean;
  isEntry: boolean;
  matchCount?: number;
  onSelect: () => void;
  onDoubleClick: () => void;
  onDownload: () => void;
}

const FileRow: React.FC<FileRowProps> = ({
  file,
  label,
  isActive,
  isEntry,
  matchCount,
  onSelect,
  onDoubleClick,
  onDownload,
}) => {
  const badge = getFileBadgeStyle(file.path, file.type);

  return (
    <div
      className={`group h-7 flex items-center justify-between rounded-md px-2 transition-colors ${
        isActive
          ? 'bg-indigo-500/14 text-[var(--studio-text-strong)] ring-1 ring-indigo-500/35'
          : 'text-[var(--studio-text)] hover:bg-[var(--studio-elevated)] hover:text-[var(--studio-text-strong)]'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        onDoubleClick={onDoubleClick}
        className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
        title={`${file.path} (click to select, double-click to edit code)`}
      >
        <FileExtensionIcon path={file.path} type={file.type} />
        <span className="text-[12px] font-medium truncate">{label}</span>
        {typeof matchCount === 'number' && matchCount > 0 ? (
          <span className="text-[10px] font-mono-tabular text-indigo-600 dark:text-indigo-300 shrink-0 ml-auto">
            {matchCount}
          </span>
        ) : isEntry ? (
          <span className="text-[10px] font-mono-tabular font-semibold text-indigo-600 dark:text-indigo-300 shrink-0 ml-auto">
            entry
          </span>
        ) : (
          <span
            className={`text-[10px] font-mono-tabular shrink-0 ml-auto opacity-75 group-hover:opacity-100 ${badge.textColorClass}`}
          >
            {badge.shortLabel}
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={onDownload}
        aria-label={`Download ${file.name}`}
        title={`Download ${file.name}`}
        className="opacity-0 group-hover:opacity-100 focus:opacity-100 ml-1 p-1 rounded text-[var(--studio-muted)] hover:text-[var(--studio-text-strong)] hover:bg-[var(--studio-hover)] transition-opacity shrink-0 cursor-pointer"
      >
        <Download className="w-3 h-3" strokeWidth={1.4} />
      </button>
    </div>
  );
};

function FileExtensionIcon({ path, type }: { path: string; type: ProjectFile['type'] }) {
  const badge = getFileBadgeStyle(path, type);
  switch (badge.category) {
    case 'react':
      return <Sparkles className={`w-3.5 h-3.5 ${badge.textColorClass} shrink-0`} strokeWidth={1.4} />;
    case 'script':
      return <FileCode2 className={`w-3.5 h-3.5 ${badge.textColorClass} shrink-0`} strokeWidth={1.4} />;
    case 'style':
      return <Palette className={`w-3.5 h-3.5 ${badge.textColorClass} shrink-0`} strokeWidth={1.4} />;
    case 'json':
      return <Braces className={`w-3.5 h-3.5 ${badge.textColorClass} shrink-0`} strokeWidth={1.4} />;
    case 'html':
      return <Code2 className={`w-3.5 h-3.5 ${badge.textColorClass} shrink-0`} strokeWidth={1.4} />;
    case 'image':
      return <FileImage className={`w-3.5 h-3.5 ${badge.textColorClass} shrink-0`} strokeWidth={1.4} />;
    case 'native':
      return <Cpu className={`w-3.5 h-3.5 ${badge.textColorClass} shrink-0`} strokeWidth={1.4} />;
    default:
      return <FileText className={`w-3.5 h-3.5 ${badge.textColorClass} shrink-0`} strokeWidth={1.4} />;
  }
}

function TemplateWireframeThumb({ templateId, active }: { templateId: string; active: boolean }) {
  if (templateId === 'pulse-dashboard') {
    return (
      <div
        aria-hidden="true"
        className={`w-11 h-8 rounded-md border shrink-0 overflow-hidden bg-[var(--studio-bg)] p-1 flex flex-col gap-0.5 transition-colors ${
          active ? 'border-indigo-500/60' : 'border-[var(--studio-border)] group-hover:border-[var(--studio-border-strong)]'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="w-3 h-0.5 rounded-full bg-indigo-500/80" />
          <span className="w-2 h-0.5 rounded-full bg-cyan-500/70" />
        </div>
        <div className="grid grid-cols-3 gap-0.5">
          <span className="h-2 rounded-[2px] bg-indigo-500/30 border border-indigo-400/40" />
          <span className="h-2 rounded-[2px] bg-cyan-500/25 border border-cyan-400/40" />
          <span className="h-2 rounded-[2px] bg-emerald-500/25 border border-emerald-400/40" />
        </div>
        <div className="space-y-0.5">
          <div className="h-0.5 w-full rounded-full bg-[var(--studio-muted-soft)]/50" />
          <div className="h-0.5 w-4/5 rounded-full bg-[var(--studio-muted-soft)]/35" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`w-11 h-8 rounded-md border shrink-0 overflow-hidden bg-[var(--studio-bg)] p-1 flex flex-col justify-between transition-colors ${
        active ? 'border-indigo-500/60' : 'border-[var(--studio-border)] group-hover:border-[var(--studio-border-strong)]'
      }`}
    >
      <div className="flex flex-col items-center gap-0.5 pt-0.5">
        <span className="w-5 h-0.5 rounded-full bg-violet-500/80" />
        <span className="w-7 h-0.5 rounded-full bg-[var(--studio-muted-soft)]/50" />
      </div>
      <div className="grid grid-cols-3 gap-0.5">
        <span className="h-2 rounded-[2px] bg-[var(--studio-hover)] border border-[var(--studio-border)]" />
        <span className="h-2 rounded-[2px] bg-indigo-500/30 border border-indigo-400/40" />
        <span className="h-2 rounded-[2px] bg-[var(--studio-hover)] border border-[var(--studio-border)]" />
      </div>
    </div>
  );
}
