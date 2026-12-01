import type { ProjectFile } from '../types/editor';
import { createPageHtmlTemplate } from './htmlSync';

export interface SitePageInfo {
  path: string;
  name: string;
  title: string;
  isIndex: boolean;
  hasHeader: boolean;
  hasFooter: boolean;
}

export function normalizeHtmlPageFilename(rawName: string): string {
  const cleaned = rawName
    .trim()
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/[^a-zA-Z0-9/_-]/g, '-')
    .replace(/\/+/g, '/');
  if (!cleaned) return 'page.html';
  return /\.(html|htm)$/i.test(cleaned) ? cleaned : `${cleaned}.html`;
}

export function listSiteHtmlPages(files: ProjectFile[]): SitePageInfo[] {
  return files
    .filter((f) => /\.(html|htm)$/i.test(f.path))
    .map((f) => {
      const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(f.content);
      const title = titleMatch ? titleMatch[1].trim() : f.name;
      return {
        path: f.path,
        name: f.name,
        title: title || f.name,
        isIndex: /(?:^|\/)index\.html?$/i.test(f.path),
        hasHeader: /<header\b[^>]*>[\s\S]*?<\/header>/i.test(f.content),
        hasFooter: /<footer\b[^>]*>[\s\S]*?<\/footer>/i.test(f.content),
      };
    })
    .sort((a, b) => {
      if (a.isIndex !== b.isIndex) return a.isIndex ? -1 : 1;
      return a.path.localeCompare(b.path);
    });
}

export function createNewPageInProjectFiles(
  files: ProjectFile[],
  rawFilename: string,
  cssPath?: string | null
): { files: ProjectFile[]; createdPath: string | null; error?: string } {
  const pagePath = normalizeHtmlPageFilename(rawFilename);
  if (files.some((f) => f.path.toLowerCase() === pagePath.toLowerCase())) {
    return { files, createdPath: null, error: `Page "${pagePath}" already exists.` };
  }
  const titleBase = pagePath
    .replace(/\.(html|htm)$/i, '')
    .split('/')
    .pop()!
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const html = createPageHtmlTemplate(titleBase, cssPath);
  const nextFiles = [
    ...files,
    {
      path: pagePath,
      name: pagePath.split('/').pop() || pagePath,
      content: html,
      type: 'html' as const,
    },
  ].sort((a, b) => a.path.localeCompare(b.path));

  return { files: nextFiles, createdPath: pagePath };
}

export function duplicatePageInProjectFiles(
  files: ProjectFile[],
  sourcePath: string,
  rawTargetPath?: string
): { files: ProjectFile[]; createdPath: string | null; error?: string } {
  const source = files.find((f) => f.path === sourcePath);
  if (!source) {
    return { files, createdPath: null, error: `Source page "${sourcePath}" not found.` };
  }

  let candidate = rawTargetPath
    ? normalizeHtmlPageFilename(rawTargetPath)
    : sourcePath.replace(/\.(html|htm)$/i, '-copy.$1');

  if (!rawTargetPath) {
    let idx = 2;
    while (files.some((f) => f.path.toLowerCase() === candidate.toLowerCase())) {
      candidate = sourcePath.replace(/\.(html|htm)$/i, `-copy-${idx}.$1`);
      idx++;
    }
  } else if (files.some((f) => f.path.toLowerCase() === candidate.toLowerCase())) {
    return { files, createdPath: null, error: `Page "${candidate}" already exists.` };
  }

  const nextFiles = [
    ...files,
    {
      path: candidate,
      name: candidate.split('/').pop() || candidate,
      content: source.content,
      type: 'html' as const,
    },
  ].sort((a, b) => a.path.localeCompare(b.path));

  return { files: nextFiles, createdPath: candidate };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function renamePageInProjectFiles(
  files: ProjectFile[],
  oldPath: string,
  rawNextFilename: string
): { files: ProjectFile[]; nextPath: string | null; error?: string } {
  const oldFile = files.find((f) => f.path === oldPath);
  if (!oldFile) {
    return { files, nextPath: null, error: `Page "${oldPath}" not found.` };
  }
  const nextPath = normalizeHtmlPageFilename(rawNextFilename);
  if (nextPath === oldPath) {
    return { files, nextPath: oldPath };
  }
  if (files.some((f) => f.path.toLowerCase() === nextPath.toLowerCase())) {
    return { files, nextPath: null, error: `Page "${nextPath}" already exists.` };
  }

  const oldEscaped = escapeRegExp(oldPath);
  const oldBaseEscaped = escapeRegExp(oldPath.split('/').pop() || oldPath);
  const hrefRe = new RegExp(`(\\bhref\\s*=\\s*["'])(?:\\.\\/)?(?:${oldEscaped}|${oldBaseEscaped})(["'#?])`, 'gi');
  const veValRe = new RegExp(`(\\bdata-ve-value\\s*=\\s*["'])(?:\\.\\/)?(?:${oldEscaped}|${oldBaseEscaped})(["'])`, 'gi');

  const nextFiles = files
    .map((f) => {
      let nextContent = f.content;
      if (f.type === 'html') {
        nextContent = nextContent.replace(hrefRe, `$1${nextPath}$2`).replace(veValRe, `$1${nextPath}$2`);
      }
      if (f.path === oldPath) {
        return {
          ...f,
          path: nextPath,
          name: nextPath.split('/').pop() || nextPath,
          content: nextContent,
        };
      }
      return nextContent === f.content ? f : { ...f, content: nextContent };
    })
    .sort((a, b) => a.path.localeCompare(b.path));

  return { files: nextFiles, nextPath };
}

export function deletePageFromProjectFiles(
  files: ProjectFile[],
  targetPath: string
): { files: ProjectFile[]; deleted: boolean; fallbackHtmlPath: string | null; error?: string } {
  const htmlFiles = files.filter((f) => /\.(html|htm)$/i.test(f.path));
  if (htmlFiles.length <= 1) {
    return {
      files,
      deleted: false,
      fallbackHtmlPath: htmlFiles[0]?.path ?? null,
      error: 'Cannot delete the only HTML page in the project.',
    };
  }
  if (!files.some((f) => f.path === targetPath)) {
    return {
      files,
      deleted: false,
      fallbackHtmlPath: htmlFiles[0]?.path ?? null,
      error: 'Target page not found.',
    };
  }

  const nextFiles = files.filter((f) => f.path !== targetPath);
  const remainingHtml = listSiteHtmlPages(nextFiles);
  return {
    files: nextFiles,
    deleted: true,
    fallbackHtmlPath: remainingHtml[0]?.path ?? null,
  };
}

export function syncSharedHeaderFooterAcrossPages(
  files: ProjectFile[],
  sourcePath: string,
  options: { syncHeader: boolean; syncFooter: boolean }
): { files: ProjectFile[]; updatedCount: number } {
  const sourceFile = files.find((f) => f.path === sourcePath);
  if (!sourceFile) return { files, updatedCount: 0 };

  const headerMatch = options.syncHeader
    ? /<header\b[^>]*>[\s\S]*?<\/header>/i.exec(sourceFile.content)
    : null;
  const footerMatch = options.syncFooter
    ? /<footer\b[^>]*>[\s\S]*?<\/footer>/i.exec(sourceFile.content)
    : null;

  if (!headerMatch && !footerMatch) {
    return { files, updatedCount: 0 };
  }

  let updatedCount = 0;
  const nextFiles = files.map((file) => {
    if (file.path === sourcePath || !/\.(html|htm)$/i.test(file.path)) return file;
    let nextHtml = file.content;

    if (headerMatch) {
      const headerHtml = headerMatch[0];
      if (/<header\b[^>]*>[\s\S]*?<\/header>/i.test(nextHtml)) {
        nextHtml = nextHtml.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i, () => headerHtml);
      } else if (/<body\b[^>]*>/i.test(nextHtml)) {
        nextHtml = nextHtml.replace(/(<body\b[^>]*>)/i, `$1\n    ${headerHtml}`);
      }
    }

    if (footerMatch) {
      const footerHtml = footerMatch[0];
      if (/<footer\b[^>]*>[\s\S]*?<\/footer>/i.test(nextHtml)) {
        nextHtml = nextHtml.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/i, () => footerHtml);
      } else if (/<\/body>/i.test(nextHtml)) {
        nextHtml = nextHtml.replace(/<\/body>/i, `    ${footerHtml}\n  </body>`);
      }
    }

    if (nextHtml !== file.content) {
      updatedCount++;
      return { ...file, content: nextHtml };
    }
    return file;
  });

  return { files: nextFiles, updatedCount };
}
