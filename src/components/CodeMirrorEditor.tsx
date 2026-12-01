import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Compartment, EditorState } from '@codemirror/state';
import {
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
} from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import {
  bracketMatching,
  defaultHighlightStyle,
  foldGutter,
  foldKeymap,
  syntaxHighlighting,
} from '@codemirror/language';
import { autocompletion, closeBrackets } from '@codemirror/autocomplete';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { oneDark } from '@codemirror/theme-one-dark';
import { Check, Loader2, Sparkles } from 'lucide-react';
import type { StudioThemeId } from '../types/editor';
import { formatProjectCode } from '../utils/codeFormatter';

interface CodeMirrorEditorProps {
  filePath: string;
  content: string;
  studioTheme: StudioThemeId;
  jumpToLine?: { path: string; line: number; endLine?: number } | null;
  onChange: (filePath: string, nextContent: string) => void;
}

function getLanguageConfig(filePath: string): { label: string; ext: () => ReturnType<typeof html> } {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('.html') || lower.endsWith('.htm') || lower.endsWith('.svg')) {
    return { label: lower.endsWith('.svg') ? 'SVG / XML' : 'HTML', ext: () => html() };
  }
  if (lower.endsWith('.css') || lower.endsWith('.scss')) {
    return { label: lower.endsWith('.scss') ? 'SCSS' : 'CSS', ext: () => css() };
  }
  if (lower.endsWith('.json')) {
    return { label: 'JSON', ext: () => json() };
  }
  if (lower.endsWith('.tsx')) {
    return { label: 'TSX', ext: () => javascript({ jsx: true, typescript: true }) };
  }
  if (lower.endsWith('.ts')) {
    return { label: 'TypeScript', ext: () => javascript({ jsx: false, typescript: true }) };
  }
  if (lower.endsWith('.jsx')) {
    return { label: 'JSX', ext: () => javascript({ jsx: true, typescript: false }) };
  }
  if (lower.endsWith('.js') || lower.endsWith('.mjs')) {
    return { label: 'JavaScript', ext: () => javascript({ jsx: false, typescript: false }) };
  }
  return { label: 'Text', ext: () => html() };
}

function createStudioThemeExtension(isDark: boolean) {
  return EditorView.theme(
    {
      '&': {
        height: '100%',
        backgroundColor: 'var(--studio-bg)',
        color: 'var(--studio-text)',
        fontSize: '12.5px',
      },
      '.cm-scroller': {
        fontFamily: '"JetBrains Mono", "Fira Code", "IBM Plex Mono", ui-monospace, monospace',
        lineHeight: '1.6',
        overflow: 'auto',
      },
      '.cm-content': {
        padding: '14px 0',
      },
      '.cm-gutters': {
        backgroundColor: 'var(--studio-surface)',
        color: 'var(--studio-muted-soft)',
        borderRight: '1px solid var(--studio-border)',
        minWidth: '46px',
      },
      '.cm-activeLineGutter': {
        backgroundColor: 'var(--studio-hover)',
        color: 'var(--studio-text-strong)',
      },
      '.cm-activeLine': {
        backgroundColor: isDark ? 'rgba(148, 163, 184, 0.08)' : 'rgba(15, 23, 42, 0.04)',
      },
      '.cm-cursor': {
        borderLeftColor: 'var(--studio-text-strong)',
      },
      '&.cm-focused': {
        outline: 'none',
      },
    },
    { dark: isDark }
  );
}

export const CodeMirrorEditor: React.FC<CodeMirrorEditorProps> = ({
  filePath,
  content,
  studioTheme,
  jumpToLine,
  onChange,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompRef = useRef(new Compartment());
  const langCompRef = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  const filePathRef = useRef(filePath);
  const lastEmittedRef = useRef<string>(content);

  const [cursorPos, setCursorPos] = useState<{ line: number; col: number }>({ line: 1, col: 1 });
  const [formatting, setFormatting] = useState(false);
  const [formatNotice, setFormatNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const isDark = studioTheme === 'obsidian' || studioTheme === 'slate';
  const langMeta = useMemo(() => getLanguageConfig(filePath), [filePath]);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    filePathRef.current = filePath;
    setFormatNotice(null);
  }, [filePath]);

  useEffect(() => {
    if (!hostRef.current) return;

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.selectionSet || update.docChanged) {
        const head = update.state.selection.main.head;
        const lineObj = update.state.doc.lineAt(head);
        setCursorPos({
          line: lineObj.number,
          col: head - lineObj.from + 1,
        });
      }
      if (update.docChanged) {
        const nextDoc = update.state.doc.toString();
        lastEmittedRef.current = nextDoc;
        onChangeRef.current(filePathRef.current, nextDoc);
      }
    });

    const state = EditorState.create({
      doc: content,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightActiveLine(),
        history(),
        foldGutter(),
        bracketMatching(),
        closeBrackets(),
        autocompletion(),
        highlightSelectionMatches(),
        keymap.of([
          ...defaultKeymap,
          ...historyKeymap,
          ...searchKeymap,
          ...foldKeymap,
          indentWithTab,
        ]),
        langCompRef.current.of(langMeta.ext()),
        themeCompRef.current.of([
          isDark ? oneDark : syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          createStudioThemeExtension(isDark),
        ]),
        updateListener,
      ],
    });

    const view = new EditorView({
      state,
      parent: hostRef.current,
    });
    viewRef.current = view;
    lastEmittedRef.current = content;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // Mount editor instance once and reconfigure via compartments below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reconfigure language extension when file changes
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: langCompRef.current.reconfigure(langMeta.ext()),
    });
  }, [langMeta]);

  // Reconfigure theme dynamically when studioTheme toggles
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompRef.current.reconfigure([
        isDark ? oneDark : syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        createStudioThemeExtension(isDark),
      ]),
    });
  }, [isDark]);

  // Sync incoming document changes (file switches, visual edits, history undo/redo)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (content === currentDoc || content === lastEmittedRef.current) return;
    lastEmittedRef.current = content;
    view.dispatch({
      changes: { from: 0, to: currentDoc.length, insert: content },
    });
  }, [content, filePath]);

  // Jump to line when triggered from Inspector "Locate in Code" or Find & Replace
  useEffect(() => {
    const view = viewRef.current;
    if (!view || !jumpToLine || jumpToLine.path !== filePath) return;
    const totalLines = view.state.doc.lines;
    const targetLine = Math.max(1, Math.min(totalLines, jumpToLine.line));
    const lineInfo = view.state.doc.line(targetLine);
    const endLineInfo =
      jumpToLine.endLine && jumpToLine.endLine >= targetLine
        ? view.state.doc.line(Math.min(totalLines, jumpToLine.endLine))
        : lineInfo;

    view.dispatch({
      selection: { anchor: lineInfo.from, head: endLineInfo.to },
      effects: EditorView.scrollIntoView(lineInfo.from, { y: 'center' }),
    });
    view.focus();
  }, [jumpToLine, filePath]);

  const handleFormatCode = async () => {
    const view = viewRef.current;
    if (!view || formatting) return;
    setFormatting(true);
    setFormatNotice(null);
    const current = view.state.doc.toString();
    const res = await formatProjectCode(filePath, current);
    setFormatting(false);

    if (res.error) {
      setFormatNotice({ kind: 'err', text: res.error });
      return;
    }

    if (res.changed) {
      lastEmittedRef.current = res.formatted;
      view.dispatch({
        changes: { from: 0, to: current.length, insert: res.formatted },
      });
      onChange(filePath, res.formatted);
      setFormatNotice({ kind: 'ok', text: 'Formatted with Prettier' });
    } else {
      setFormatNotice({ kind: 'ok', text: 'Already formatted' });
    }
    window.setTimeout(() => setFormatNotice(null), 2600);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[var(--studio-bg)]" data-code-editor="true">
      <div className="h-9 shrink-0 px-3.5 border-b border-[var(--studio-border)] bg-[var(--studio-surface)] flex items-center justify-between gap-3 text-xs text-[var(--studio-muted)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-mono-tabular text-[12px] text-[var(--studio-text-strong)] truncate">
            {filePath}
            {jumpToLine && jumpToLine.path === filePath
              ? ` · Line ${jumpToLine.line}${
                  jumpToLine.endLine && jumpToLine.endLine !== jumpToLine.line
                    ? `–${jumpToLine.endLine}`
                    : ''
                }`
              : ''}
          </span>
          <span aria-hidden="true" className="text-[var(--studio-border-strong)]">·</span>
          <span className="text-[11px] font-medium text-[var(--studio-muted)] whitespace-nowrap shrink-0">
            {langMeta.label}
          </span>
          <span aria-hidden="true" className="text-[var(--studio-border-strong)]">·</span>
          <span className="font-mono-tabular text-[11px] text-[var(--studio-muted-soft)] whitespace-nowrap shrink-0">
            Ln {cursorPos.line}, Col {cursorPos.col}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {formatNotice && (
            <span
              className={`text-[11px] truncate max-w-[200px] ${
                formatNotice.kind === 'err'
                  ? 'text-rose-500'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
              role="status"
            >
              {formatNotice.text}
            </span>
          )}
          <button
            type="button"
            onClick={handleFormatCode}
            disabled={formatting}
            aria-label={`Format ${filePath}`}
            className="h-6 px-2.5 rounded-md border border-[var(--studio-border)] bg-[var(--studio-elevated)] hover:bg-[var(--studio-hover)] text-[11.5px] font-medium text-[var(--studio-text-strong)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
          >
            {formatting ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : formatNotice?.kind === 'ok' ? (
              <Check className="w-3 h-3 text-emerald-500" />
            ) : (
              <Sparkles className="w-3 h-3 text-indigo-500" />
            )}
            <span>Format</span>
          </button>
        </div>
      </div>

      <div
        ref={hostRef}
        data-code-editor="true"
        data-testid="codemirror-host"
        aria-label={`Code editor for ${filePath}`}
        className="flex-1 min-h-0 overflow-hidden"
      />
    </div>
  );
};
