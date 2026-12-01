import * as prettier from 'prettier/standalone';
import parserHtml from 'prettier/plugins/html';
import parserCss from 'prettier/plugins/postcss';
import parserBabel from 'prettier/plugins/babel';
import parserEstree from 'prettier/plugins/estree';
import parserTypeScript from 'prettier/plugins/typescript';

export async function formatProjectCode(
  filePath: string,
  content: string
): Promise<{ formatted: string; changed: boolean; error?: string }> {
  const lower = filePath.toLowerCase();
  let parser: 'html' | 'css' | 'scss' | 'babel' | 'typescript' | 'json' | null = null;

  if (lower.endsWith('.html') || lower.endsWith('.htm') || lower.endsWith('.svg')) {
    parser = 'html';
  } else if (lower.endsWith('.css')) {
    parser = 'css';
  } else if (lower.endsWith('.scss')) {
    parser = 'scss';
  } else if (lower.endsWith('.ts') || lower.endsWith('.tsx')) {
    parser = 'typescript';
  } else if (lower.endsWith('.js') || lower.endsWith('.jsx') || lower.endsWith('.mjs')) {
    parser = 'babel';
  } else if (lower.endsWith('.json')) {
    parser = 'json';
  }

  if (!parser) {
    return { formatted: content, changed: false, error: 'Formatting is supported for HTML, CSS, JS/TS, and JSON files.' };
  }

  try {
    const formatted = await prettier.format(content, {
      parser,
      plugins: [parserHtml, parserCss, parserBabel, parserEstree, parserTypeScript],
      tabWidth: 2,
      singleQuote: true,
      semi: true,
      printWidth: 100,
    });
    return {
      formatted,
      changed: formatted !== content,
    };
  } catch (err) {
    return {
      formatted: content,
      changed: false,
      error: err instanceof Error ? err.message : 'Unable to format file due to syntax errors.',
    };
  }
}
