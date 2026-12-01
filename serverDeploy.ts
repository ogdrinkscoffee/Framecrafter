import crypto from 'node:crypto';
import { sanitizeGitHubToken } from './serverGithub.ts';
import { parseGitHubRepoUrl } from './src/utils/githubSync.ts';
import type { DeployStaticFile } from './src/utils/serverValidation.ts';

const GITHUB_API_BASE = 'https://api.github.com';
const NETLIFY_API_BASE = 'https://api.netlify.com/api/v1';
const VERCEL_API_BASE = 'https://api.vercel.com';

export interface CloudDeployResult {
  ok: boolean;
  provider: 'github-pages' | 'netlify' | 'vercel';
  deployUrl?: string;
  inspectorUrl?: string;
  details?: string;
  requiresAuth?: boolean;
  error?: string;
}

function fileContentToBuffer(file: DeployStaticFile): Buffer {
  return file.encoding === 'base64'
    ? Buffer.from(file.content, 'base64')
    : Buffer.from(file.content, 'utf8');
}

function buildGitHubHeaders(token: string): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'User-Agent': 'Framecraft-Studio',
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

export async function deployToGitHubPages(params: {
  repoUrl: string;
  branch: string;
  commitMessage?: string;
  token: string;
  files: DeployStaticFile[];
}): Promise<CloudDeployResult> {
  const parsed = parseGitHubRepoUrl(params.repoUrl);
  if (parsed.ok === false) {
    return { ok: false, provider: 'github-pages', error: parsed.error || 'Invalid GitHub repository URL.' };
  }

  const authToken = sanitizeGitHubToken(params.token);
  if (!authToken) {
    return {
      ok: false,
      provider: 'github-pages',
      requiresAuth: true,
      error: 'Connect GitHub or provide a Personal Access Token with repo write access.',
    };
  }

  const { owner, repo } = parsed.data;
  const headers = buildGitHubHeaders(authToken);

  const repoRes = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}`, { headers });
  const repoJson = (await repoRes.json().catch(() => null)) as {
    full_name?: string;
    message?: string;
  } | null;

  if (repoRes.status === 401) {
    return {
      ok: false,
      provider: 'github-pages',
      requiresAuth: true,
      error: 'GitHub rejected your token. Reconnect GitHub or use a token with repo access.',
    };
  }
  if (!repoRes.ok) {
    return {
      ok: false,
      provider: 'github-pages',
      error: repoJson?.message || `Unable to access ${owner}/${repo} (HTTP ${repoRes.status}).`,
    };
  }

  const targetBranch = params.branch.trim() || 'gh-pages';

  // Ensure .nojekyll exists so paths starting with _ deploy untouched
  const deployFiles = [...params.files];
  if (!deployFiles.some((f) => f.path === '.nojekyll')) {
    deployFiles.push({ path: '.nojekyll', content: '', encoding: 'utf8' });
  }

  const treeEntries: Array<{
    path: string;
    mode: '100644';
    type: 'blob';
    sha: string;
  }> = [];

  for (const file of deployFiles) {
    const blobRes = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/git/blobs`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        content: file.encoding === 'base64' ? file.content : Buffer.from(file.content, 'utf8').toString('base64'),
        encoding: 'base64',
      }),
    });
    const blobJson = (await blobRes.json().catch(() => null)) as { sha?: string; message?: string } | null;
    if (!blobRes.ok || !blobJson?.sha) {
      return {
        ok: false,
        provider: 'github-pages',
        error: blobJson?.message || `Failed uploading blob for ${file.path}.`,
      };
    }
    treeEntries.push({
      path: file.path,
      mode: '100644',
      type: 'blob',
      sha: blobJson.sha,
    });
  }

  // Build fresh root static tree so deleted pages don't linger on gh-pages
  const treeRes = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/git/trees`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ tree: treeEntries }),
  });
  const treeJson = (await treeRes.json().catch(() => null)) as { sha?: string; message?: string } | null;
  if (!treeRes.ok || !treeJson?.sha) {
    return {
      ok: false,
      provider: 'github-pages',
      error: treeJson?.message || 'Failed creating static deployment tree on GitHub.',
    };
  }

  const refRes = await fetch(
    `${GITHUB_API_BASE}/repos/${owner}/${repo}/git/ref/heads/${encodeURIComponent(targetBranch)}`,
    { headers }
  );
  const existingRef = refRes.ok
    ? ((await refRes.json().catch(() => null)) as { object?: { sha?: string } } | null)
    : null;
  const parentSha = existingRef?.object?.sha;

  const commitRes = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/git/commits`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      message: params.commitMessage || 'Deploy static bundle from Framecraft',
      tree: treeJson.sha,
      parents: parentSha ? [parentSha] : [],
    }),
  });
  const commitJson = (await commitRes.json().catch(() => null)) as {
    sha?: string;
    html_url?: string;
    message?: string;
  } | null;

  if (!commitRes.ok || !commitJson?.sha) {
    return {
      ok: false,
      provider: 'github-pages',
      error: commitJson?.message || 'Failed creating deployment commit on GitHub.',
    };
  }

  const updateRefRes = parentSha
    ? await fetch(
        `${GITHUB_API_BASE}/repos/${owner}/${repo}/git/refs/heads/${encodeURIComponent(targetBranch)}`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ sha: commitJson.sha, force: true }),
        }
      )
    : await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/git/refs`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          ref: `refs/heads/${targetBranch}`,
          sha: commitJson.sha,
        }),
      });

  if (!updateRefRes.ok) {
    const errJson = (await updateRefRes.json().catch(() => null)) as { message?: string } | null;
    return {
      ok: false,
      provider: 'github-pages',
      error: errJson?.message || `Failed updating ${targetBranch} branch on GitHub.`,
    };
  }

  // Ensure GitHub Pages points at targetBranch if not yet configured
  let pagesHtmlUrl = `https://${owner.toLowerCase()}.github.io/${repo}/`;
  const pagesRes = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/pages`, { headers });
  if (pagesRes.status === 404) {
    const createPagesRes = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}/pages`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        source: { branch: targetBranch, path: '/' },
      }),
    });
    const createdPages = (await createPagesRes.json().catch(() => null)) as { html_url?: string } | null;
    if (createdPages?.html_url) {
      pagesHtmlUrl = createdPages.html_url;
    }
  } else if (pagesRes.ok) {
    const pagesData = (await pagesRes.json().catch(() => null)) as { html_url?: string } | null;
    if (pagesData?.html_url) {
      pagesHtmlUrl = pagesData.html_url;
    }
  }

  return {
    ok: true,
    provider: 'github-pages',
    deployUrl: pagesHtmlUrl,
    inspectorUrl:
      commitJson.html_url || `https://github.com/${owner}/${repo}/tree/${encodeURIComponent(targetBranch)}`,
    details: `Published ${deployFiles.length - 1} files to ${owner}/${repo} (${targetBranch}). GitHub Pages builds typically go live within 30–60s.`,
  };
}

export async function deployToNetlify(params: {
  token: string;
  siteId?: string;
  siteName: string;
  files: DeployStaticFile[];
}): Promise<CloudDeployResult> {
  const authHeaders = {
    Authorization: `Bearer ${params.token}`,
    'Content-Type': 'application/json',
  };

  let targetSiteId = params.siteId?.trim() || '';
  if (!targetSiteId) {
    const uniqueSuffix = crypto.randomBytes(2).toString('hex');
    const createSiteRes = await fetch(`${NETLIFY_API_BASE}/sites`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        name: `${params.siteName}-${uniqueSuffix}`.slice(0, 62),
      }),
    });
    const siteJson = (await createSiteRes.json().catch(() => null)) as {
      id?: string;
      message?: string;
    } | null;
    if (createSiteRes.status === 401) {
      return {
        ok: false,
        provider: 'netlify',
        requiresAuth: true,
        error: 'Netlify rejected the provided Personal Access Token.',
      };
    }
    if (!createSiteRes.ok || !siteJson?.id) {
      return {
        ok: false,
        provider: 'netlify',
        error: siteJson?.message || `Failed creating Netlify site (HTTP ${createSiteRes.status}).`,
      };
    }
    targetSiteId = siteJson.id;
  }

  const fileDigests: Record<string, string> = {};
  const bufferBySha = new Map<string, Buffer>();
  const pathBySha = new Map<string, string[]>();

  for (const file of params.files) {
    const buf = fileContentToBuffer(file);
    const sha1 = crypto.createHash('sha1').update(buf).digest('hex');
    const netlifyPath = `/${file.path}`;
    fileDigests[netlifyPath] = sha1;
    bufferBySha.set(sha1, buf);
    const existing = pathBySha.get(sha1) ?? [];
    existing.push(netlifyPath);
    pathBySha.set(sha1, existing);
  }

  const deployRes = await fetch(`${NETLIFY_API_BASE}/sites/${encodeURIComponent(targetSiteId)}/deploys`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({ files: fileDigests }),
  });

  const deployJson = (await deployRes.json().catch(() => null)) as {
    id?: string;
    required?: string[];
    ssl_url?: string;
    url?: string;
    admin_url?: string;
    message?: string;
  } | null;

  if (deployRes.status === 401) {
    return {
      ok: false,
      provider: 'netlify',
      requiresAuth: true,
      error: 'Netlify token rejected or lacks deploy permissions for this site.',
    };
  }
  if (!deployRes.ok || !deployJson?.id) {
    return {
      ok: false,
      provider: 'netlify',
      error: deployJson?.message || `Netlify deploy creation failed (HTTP ${deployRes.status}).`,
    };
  }

  const requiredShas = Array.isArray(deployJson.required) ? deployJson.required : [];
  for (const sha of requiredShas) {
    const buf = bufferBySha.get(sha);
    const paths = pathBySha.get(sha);
    if (!buf || !paths || paths.length === 0) continue;

    for (const netlifyPath of paths) {
      const encodedFilePath = netlifyPath
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/');
      const uploadRes = await fetch(
        `${NETLIFY_API_BASE}/deploys/${encodeURIComponent(deployJson.id)}/files${encodedFilePath}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${params.token}`,
            'Content-Type': 'application/octet-stream',
          },
          body: new Uint8Array(buf),
        }
      );
      if (!uploadRes.ok) {
        return {
          ok: false,
          provider: 'netlify',
          error: `Netlify file upload failed for ${netlifyPath} (HTTP ${uploadRes.status}).`,
        };
      }
    }
  }

  return {
    ok: true,
    provider: 'netlify',
    deployUrl: deployJson.ssl_url || deployJson.url,
    inspectorUrl: deployJson.admin_url,
    details: `Uploaded ${requiredShas.length} changed asset(s) across ${params.files.length} files to Netlify.`,
  };
}

export async function deployToVercel(params: {
  token: string;
  projectName: string;
  files: DeployStaticFile[];
}): Promise<CloudDeployResult> {
  const payloadFiles = params.files.map((file) => {
    const buf = fileContentToBuffer(file);
    return {
      file: file.path,
      data: buf.toString('base64'),
      encoding: 'base64',
    };
  });

  const res = await fetch(`${VERCEL_API_BASE}/v13/deployments`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: params.projectName,
      target: 'production',
      projectSettings: { framework: null },
      files: payloadFiles,
    }),
  });

  const json = (await res.json().catch(() => null)) as {
    url?: string;
    inspectorUrl?: string;
    error?: { message?: string; code?: string };
  } | null;

  if (res.status === 401 || res.status === 403) {
    return {
      ok: false,
      provider: 'vercel',
      requiresAuth: true,
      error: json?.error?.message || 'Vercel rejected the provided Access Token.',
    };
  }

  if (!res.ok || !json?.url) {
    return {
      ok: false,
      provider: 'vercel',
      error: json?.error?.message || `Vercel deployment failed (HTTP ${res.status}).`,
    };
  }

  const liveUrl = json.url.startsWith('http') ? json.url : `https://${json.url}`;
  return {
    ok: true,
    provider: 'vercel',
    deployUrl: liveUrl,
    inspectorUrl: json.inspectorUrl,
    details: `Deployed ${params.files.length} files to Vercel production deployment.`,
  };
}
