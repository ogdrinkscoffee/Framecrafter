import type { ProjectFile } from '../types/editor';

export type PreviewInteractionState = 'none' | 'hover' | 'focus' | 'active' | 'disabled';

export const INTERACTIVE_PSEUDO_STATES: Array<{
  id: PreviewInteractionState;
  label: string;
  pseudo: string;
}> = [
  { id: 'none', label: 'Default', pseudo: '' },
  { id: 'hover', label: ':hover', pseudo: ':hover' },
  { id: 'focus', label: ':focus', pseudo: ':focus' },
  { id: 'active', label: ':active', pseudo: ':active' },
  { id: 'disabled', label: ':disabled', pseudo: ':disabled' },
];

export type ReactEditableValueKind = 'boolean' | 'number' | 'string' | 'expression';

export interface ReactEditableBinding {
  kind: 'prop' | 'state';
  name: string;
  setterName?: string;
  defaultValue: string;
  valueKind: ReactEditableValueKind;
  lineNumber: number;
}

export interface ReactComponentInsight {
  filePath: string;
  componentName: string;
  bindings: ReactEditableBinding[];
}

function inferValueKind(raw: string): { kind: ReactEditableValueKind; clean: string } {
  const trimmed = raw.trim();
  if (trimmed === 'true' || trimmed === 'false') {
    return { kind: 'boolean', clean: trimmed };
  }
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) {
    return { kind: 'number', clean: trimmed };
  }
  if (
    (trimmed.startsWith("'") && trimmed.endsWith("'")) ||
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith('`') && trimmed.endsWith('`'))
  ) {
    return { kind: 'string', clean: trimmed.slice(1, -1) };
  }
  return { kind: 'expression', clean: trimmed };
}

function getLineNumberAt(content: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index && i < content.length; i++) {
    if (content.charCodeAt(i) === 10) line++;
  }
  return line;
}

export function parseReactComponentInsights(files: ProjectFile[]): ReactComponentInsight[] {
  const insights: ReactComponentInsight[] = [];

  for (const file of files) {
    if (!/\.(tsx|jsx)$/i.test(file.path)) continue;
    const content = file.content;
    if (!content.trim()) continue;

    // Detect exported/top-level PascalCase component
    const compMatch =
      /(?:export\s+default\s+)?function\s+([A-Z][A-Za-z0-9_]*)\s*\(|(?:export\s+)?const\s+([A-Z][A-Za-z0-9_]*)\s*(?::\s*[^=]+)?=\s*(?:\([^)]*\)|[A-Za-z0-9_]+)\s*=>/.exec(
        content
      );
    const componentName =
      compMatch?.[1] ||
      compMatch?.[2] ||
      file.name.replace(/\.(tsx|jsx)$/i, '');

    const bindings: ReactEditableBinding[] = [];
    const seen = new Set<string>();

    // 1) Extract useState<...>(initialValue) hooks
    const stateRe =
      /\bconst\s*\[\s*([a-zA-Z_$][\w$]*)\s*,\s*([a-zA-Z_$][\w$]*)\s*\]\s*=\s*(?:React\.)?useState(?:\s*<[^>]*>)?\s*\(\s*([^)\n]+?)\s*\)/g;
    let m: RegExpExecArray | null;
    while ((m = stateRe.exec(content)) !== null) {
      const name = m[1];
      const setterName = m[2];
      const inferred = inferValueKind(m[3]);
      if (inferred.kind === 'expression') continue;
      const key = `state:${name}`;
      if (seen.has(key)) continue;
      seen.add(key);
      bindings.push({
        kind: 'state',
        name,
        setterName,
        defaultValue: inferred.clean,
        valueKind: inferred.kind,
        lineNumber: getLineNumberAt(content, m.index),
      });
    }

    // 2) Extract destructured default props in function/arrow parameter list
    const propsBlockMatch =
      /(?:function\s+[A-Z][A-Za-z0-9_]*|const\s+[A-Z][A-Za-z0-9_]*[^=]*=)\s*\(\s*\{([\s\S]{0,600}?)\}/m.exec(
        content
      );
    if (propsBlockMatch) {
      const inner = propsBlockMatch[1];
      const baseIndex = propsBlockMatch.index;
      const propDefaultRe = /([a-zA-Z_$][\w$]*)\s*=\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|true|false|-?\d+(?:\.\d+)?)/g;
      let pm: RegExpExecArray | null;
      while ((pm = propDefaultRe.exec(inner)) !== null) {
        const name = pm[1];
        const inferred = inferValueKind(pm[2]);
        const key = `prop:${name}`;
        if (seen.has(key)) continue;
        seen.add(key);
        bindings.push({
          kind: 'prop',
          name,
          defaultValue: inferred.clean,
          valueKind: inferred.kind,
          lineNumber: getLineNumberAt(content, baseIndex + pm.index),
        });
      }
    }

    if (bindings.length > 0) {
      insights.push({
        filePath: file.path,
        componentName,
        bindings,
      });
    }
  }

  return insights;
}

export function formatReactLiteral(value: string, kind: ReactEditableValueKind): string {
  if (kind === 'boolean') {
    return value === 'true' ? 'true' : 'false';
  }
  if (kind === 'number') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? String(parsed) : '0';
  }
  const escaped = value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  return `'${escaped}'`;
}

export function updateReactDefaultValueInFiles(
  files: ProjectFile[],
  edit: {
    filePath: string;
    kind: 'prop' | 'state';
    name: string;
    nextValue: string;
    valueKind: ReactEditableValueKind;
  }
): { files: ProjectFile[]; updated: boolean } {
  const escapedName = edit.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const nextLiteral = formatReactLiteral(edit.nextValue, edit.valueKind);
  let didUpdate = false;

  const nextFiles = files.map((file) => {
    if (file.path !== edit.filePath) return file;
    let nextContent = file.content;

    if (edit.kind === 'state') {
      const re = new RegExp(
        `(\\bconst\\s*\\[\\s*${escapedName}\\s*,\\s*[a-zA-Z_$][\\w$]*\\s*\\]\\s*=\\s*(?:React\\.)?useState(?:\\s*<[^>]*>)?\\s*\\(\\s*)([^)\\n]+?)(\\s*\\))`
      );
      if (re.test(nextContent)) {
        nextContent = nextContent.replace(re, `$1${nextLiteral}$3`);
        didUpdate = true;
      }
    } else {
      const re = new RegExp(
        `(\\b${escapedName}\\s*=\\s*)('(?:[^'\\\\]|\\\\.)*'|"(?:[^"\\\\]|\\\\.)*"|true|false|-?\\d+(?:\\.\\d+)?)`
      );
      if (re.test(nextContent)) {
        nextContent = nextContent.replace(re, `$1${nextLiteral}`);
        didUpdate = true;
      }
    }

    return nextContent === file.content ? file : { ...file, content: nextContent };
  });

  return { files: nextFiles, updated: didUpdate };
}
