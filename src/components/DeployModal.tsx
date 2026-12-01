import React, { useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Globe,
  Loader2,
  Rocket,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { ProjectFile } from '../types/editor';
import { describeFetchError, fetchWithTimeout } from '../utils/fetchWithTimeout';
import type { DeployStaticFile } from '../utils/serverValidation';
import { useModalFocus } from '../utils/useModalFocus';

type DeployProviderTab = 'github-pages' | 'netlify' | 'vercel' | 'bundle';

interface DeployModalProps {
  isOpen: boolean;
  onClose: () => void;
  files: ProjectFile[];
  projectName: string;
  connectedRepoUrl?: string;
  githubSessionToken?: string;
  githubPat?: string;
}

function stripVeAttributesFromHtml(html: string): string {
  return html.replace(/\sdata-ve-(?:id|rt|selected|hover|drop)\s*=\s*(?:"[^"]*"|'[^']*')/gi, '');
}

function buildStaticDeployBundle(files: ProjectFile[]): DeployStaticFile[] {
  const out: DeployStaticFile[] = [];
  for (const file of files) {
    const cleanPath = file.path.replace(/\\/g, '/').replace(/^\/+/, '');
    if (
      !cleanPath ||
      cleanPath.startsWith('.git/') ||
      cleanPath.startsWith('node_modules/')
    ) {
      continue;
    }

    if (file.content.startsWith('data:') && file.content.includes(';base64,')) {
      const b64 = file.content.split(';base64,')[1] || '';
      out.push({ path: cleanPath, content: b64, encoding: 'base64' });
      continue;
    }

    const content =
      file.type === 'html' ? stripVeAttributesFromHtml(file.content) : file.content;
    out.push({ path: cleanPath, content, encoding: 'utf8' });
  }
  return out;
}

export const DeployModal: React.FC<DeployModalProps> = ({
  isOpen,
  onClose,
  files,
  projectName,
  connectedRepoUrl = '',
  githubSessionToken = '',
  githubPat = '',
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  useModalFocus(isOpen, modalRef);

  const defaultSlug = useMemo(
    () =>
      (projectName || 'framecraft-site')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'framecraft-site',
    [projectName]
  );

  const [provider, setProvider] = useState<DeployProviderTab>('github-pages');
  const [ghRepoUrl, setGhRepoUrl] = useState(connectedRepoUrl);
  const [ghBranch, setGhBranch] = useState('gh-pages');
  const [ghToken, setGhToken] = useState('');
  const [ghMessage, setGhMessage] = useState('Deploy site from Framecraft');

  const [netlifySiteName, setNetlifySiteName] = useState(defaultSlug);
  const [netlifySiteId, setNetlifySiteId] = useState('');
  const [netlifyToken, setNetlifyToken] = useState('');

  const [vercelProjectName, setVercelProjectName] = useState(defaultSlug);
  const [vercelToken, setVercelToken] = useState('');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successResult, setSuccessResult] = useState<{
    deployUrl?: string;
    inspectorUrl?: string;
    details?: string;
  } | null>(null);

  const deployFiles = useMemo(() => buildStaticDeployBundle(files), [files]);

  if (!isOpen) return null;

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessResult(null);

    if (deployFiles.length === 0) {
      setErrorMsg('No deployable project files found.');
      return;
    }

    if (provider === 'bundle') {
      setBusy(true);
      try {
        const zip = new JSZip();
        for (const item of deployFiles) {
          if (item.encoding === 'base64') {
            zip.file(item.path, item.content, { base64: true });
          } else {
            zip.file(item.path, item.content);
          }
        }
        const blob = await zip.generateAsync({ type: 'blob' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${defaultSlug}-dist.zip`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        setSuccessResult({
          details: `Exported ${deployFiles.length} production files to ${defaultSlug}-dist.zip`,
        });
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to build static ZIP bundle.');
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    try {
      let endpoint = '/api/deploy/github-pages';
      let payload: Record<string, unknown> = {};
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      if (provider === 'github-pages') {
        endpoint = '/api/deploy/github-pages';
        if (githubSessionToken) {
          headers.Authorization = `Bearer ${githubSessionToken}`;
        }
        const effectiveToken = ghToken.trim() || githubPat.trim();
        payload = {
          repoUrl: (ghRepoUrl || connectedRepoUrl).trim(),
          branch: ghBranch.trim() || 'gh-pages',
          commitMessage: ghMessage.trim() || 'Deploy site from Framecraft',
          files: deployFiles,
          ...(effectiveToken ? { token: effectiveToken } : {}),
        };
      } else if (provider === 'netlify') {
        endpoint = '/api/deploy/netlify';
        payload = {
          token: netlifyToken.trim(),
          siteName: netlifySiteName.trim() || defaultSlug,
          ...(netlifySiteId.trim() ? { siteId: netlifySiteId.trim() } : {}),
          files: deployFiles,
        };
      } else if (provider === 'vercel') {
        endpoint = '/api/deploy/vercel';
        payload = {
          token: vercelToken.trim(),
          projectName: vercelProjectName.trim() || defaultSlug,
          files: deployFiles,
        };
      }

      const response = await fetchWithTimeout(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      const json = (await response.json().catch(() => null)) as {
        ok?: boolean;
        deployUrl?: string;
        inspectorUrl?: string;
        details?: string;
        error?: string;
      } | null;

      if (!response.ok || !json?.ok) {
        setErrorMsg(json?.error || `Deployment failed with HTTP ${response.status}.`);
      } else {
        setSuccessResult({
          deployUrl: json.deployUrl,
          inspectorUrl: json.inspectorUrl,
          details: json.details || 'Deployment completed cleanly.',
        });
      }
    } catch (err) {
      setErrorMsg(describeFetchError(err, 'Cloud deployment failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="fc-deploy-modal-title"
        className="w-full max-w-xl rounded-xl border border-[var(--studio-border)] bg-[var(--studio-surface)] shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="px-5 py-3.5 border-b border-[var(--studio-border)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Rocket className="w-4 h-4 text-indigo-500 shrink-0" />
            <h2
              id="fc-deploy-modal-title"
              className="text-[14px] font-semibold text-[var(--studio-text-strong)] truncate"
            >
              Publish & Cloud Deployment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close deploy dialog"
            className="p-1.5 rounded-md text-[var(--studio-muted)] hover:text-[var(--studio-text-strong)] hover:bg-[var(--studio-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Provider Tabs */}
        <div className="px-5 pt-3 pb-2 border-b border-[var(--studio-border)] flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'github-pages', label: 'GitHub Pages' },
              { id: 'netlify', label: 'Netlify' },
              { id: 'vercel', label: 'Vercel' },
              { id: 'bundle', label: 'Static Bundle (dist.zip)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setProvider(tab.id);
                setErrorMsg(null);
                setSuccessResult(null);
              }}
              className={`px-3 py-1.5 rounded-md text-[12px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                provider === tab.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-[var(--studio-elevated)] text-[var(--studio-muted)] hover:text-[var(--studio-text)] border border-[var(--studio-border)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handlePublish} className="p-5 space-y-4">
          <div className="text-[11.5px] text-[var(--studio-muted)] flex items-center justify-between">
            <span>
              Prepared bundle: <strong className="font-mono-tabular text-[var(--studio-text-strong)]">{deployFiles.length}</strong> production files
            </span>
            <span className="text-[11px] text-[var(--studio-muted-soft)]">
              Editor annotations stripped cleanly
            </span>
          </div>

          {provider === 'github-pages' && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="fc-deploy-gh-repo"
                  className="block text-[11.5px] font-medium text-[var(--studio-text)] mb-1"
                >
                  GitHub Repository (owner/repo or URL)
                </label>
                <input
                  id="fc-deploy-gh-repo"
                  type="text"
                  value={ghRepoUrl || connectedRepoUrl}
                  onChange={(e) => setGhRepoUrl(e.target.value)}
                  placeholder="username/my-website"
                  required
                  className="w-full h-9 px-3 rounded-lg bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12.5px] text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="fc-deploy-gh-branch"
                    className="block text-[11.5px] font-medium text-[var(--studio-text)] mb-1"
                  >
                    Pages Branch
                  </label>
                  <input
                    id="fc-deploy-gh-branch"
                    type="text"
                    value={ghBranch}
                    onChange={(e) => setGhBranch(e.target.value)}
                    placeholder="gh-pages"
                    className="w-full h-9 px-3 rounded-lg bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12.5px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="fc-deploy-gh-token"
                    className="block text-[11.5px] font-medium text-[var(--studio-text)] mb-1"
                  >
                    Access Token (optional if signed in)
                  </label>
                  <input
                    id="fc-deploy-gh-token"
                    type="password"
                    value={ghToken}
                    onChange={(e) => setGhToken(e.target.value)}
                    placeholder={githubSessionToken ? 'Using connected session' : 'ghp_...'}
                    autoComplete="off"
                    className="w-full h-9 px-3 rounded-lg bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12.5px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="fc-deploy-gh-msg"
                  className="block text-[11.5px] font-medium text-[var(--studio-text)] mb-1"
                >
                  Commit Message
                </label>
                <input
                  id="fc-deploy-gh-msg"
                  type="text"
                  value={ghMessage}
                  onChange={(e) => setGhMessage(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12.5px] text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          {provider === 'netlify' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="fc-deploy-netlify-name"
                    className="block text-[11.5px] font-medium text-[var(--studio-text)] mb-1"
                  >
                    Netlify Site Slug
                  </label>
                  <input
                    id="fc-deploy-netlify-name"
                    type="text"
                    value={netlifySiteName}
                    onChange={(e) => setNetlifySiteName(e.target.value)}
                    placeholder="my-framecraft-site"
                    required
                    className="w-full h-9 px-3 rounded-lg bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12.5px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label
                    htmlFor="fc-deploy-netlify-id"
                    className="block text-[11.5px] font-medium text-[var(--studio-text)] mb-1"
                  >
                    Existing Site ID (optional)
                  </label>
                  <input
                    id="fc-deploy-netlify-id"
                    type="text"
                    value={netlifySiteId}
                    onChange={(e) => setNetlifySiteId(e.target.value)}
                    placeholder="Create new if blank"
                    className="w-full h-9 px-3 rounded-lg bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12.5px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="fc-deploy-netlify-token"
                  className="block text-[11.5px] font-medium text-[var(--studio-text)] mb-1"
                >
                  Netlify Personal Access Token (kept in memory only)
                </label>
                <input
                  id="fc-deploy-netlify-token"
                  type="password"
                  value={netlifyToken}
                  onChange={(e) => setNetlifyToken(e.target.value)}
                  placeholder="nfp_..."
                  autoComplete="off"
                  required
                  className="w-full h-9 px-3 rounded-lg bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12.5px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          {provider === 'vercel' && (
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="fc-deploy-vercel-name"
                  className="block text-[11.5px] font-medium text-[var(--studio-text)] mb-1"
                >
                  Vercel Project Name
                </label>
                <input
                  id="fc-deploy-vercel-name"
                  type="text"
                  value={vercelProjectName}
                  onChange={(e) => setVercelProjectName(e.target.value)}
                  placeholder="my-framecraft-app"
                  required
                  className="w-full h-9 px-3 rounded-lg bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12.5px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label
                  htmlFor="fc-deploy-vercel-token"
                  className="block text-[11.5px] font-medium text-[var(--studio-text)] mb-1"
                >
                  Vercel Access Token (kept in memory only)
                </label>
                <input
                  id="fc-deploy-vercel-token"
                  type="password"
                  value={vercelToken}
                  onChange={(e) => setVercelToken(e.target.value)}
                  placeholder="vercel_..."
                  autoComplete="off"
                  required
                  className="w-full h-9 px-3 rounded-lg bg-[var(--studio-input)] border border-[var(--studio-border)] text-[12.5px] font-mono text-[var(--studio-text)] focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
          )}

          {provider === 'bundle' && (
            <div className="p-3.5 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-elevated)] space-y-1.5 text-[12px] text-[var(--studio-text)]">
              <div className="flex items-center gap-2 font-medium text-[var(--studio-text-strong)]">
                <Globe className="w-4 h-4 text-indigo-500 shrink-0" />
                <span>Static Hosting Archive ({defaultSlug}-dist.zip)</span>
              </div>
              <p className="text-[11.5px] text-[var(--studio-muted)] leading-relaxed">
                Packages your HTML pages, stylesheets, JavaScript modules, and media assets into a
                clean archive ready for Cloudflare Pages, AWS S3, or any static host.
              </p>
            </div>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-[12px] text-rose-500 flex items-start gap-2"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successResult && (
            <div
              role="status"
              className="p-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-[12px] text-emerald-600 dark:text-emerald-300 space-y-1.5"
            >
              <div className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successResult.details}</span>
              </div>
              {(successResult.deployUrl || successResult.inspectorUrl) && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {successResult.deployUrl && (
                    <a
                      href={successResult.deployUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline font-medium"
                    >
                      <span>Open Live Site</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  {successResult.inspectorUrl && (
                    <a
                      href={successResult.inspectorUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 underline"
                    >
                      <span>View Build Inspector</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-[var(--studio-border)] bg-[var(--studio-elevated)] hover:bg-[var(--studio-hover)] text-[12.5px] font-medium text-[var(--studio-text)] cursor-pointer"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={busy}
              className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[12.5px] font-medium inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {busy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : provider === 'bundle' ? (
                <Download className="w-3.5 h-3.5" />
              ) : (
                <Rocket className="w-3.5 h-3.5" />
              )}
              <span>
                {busy
                  ? 'Deploying...'
                  : provider === 'bundle'
                    ? 'Download Static ZIP'
                    : 'Deploy Site'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
