#!/usr/bin/env node
/**
 * Nordi5ke (N5K-dev) Portfolio — Zero-Dependency Live GitHub Sync Script
 * ======================================================================
 * Reads data/projects.config.json, fetches real metadata, releases, commits,
 * and dynamic repo content (PROJECT_STATUS.md, README.md, package.json) from
 * GitHub REST API, and writes:
 *   - data/portfolio-live.json
 *   - data/portfolio-fallback.js (for offline / file:// viewing)
 *
 * Requires Node.js >= 18 (native fetch, 0 npm dependencies).
 * Usage:
 *   node scripts/sync-portfolio.mjs
 *   node scripts/sync-portfolio.mjs --dry-run
 *   node scripts/sync-portfolio.mjs --force
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(ROOT, 'data', 'projects.config.json');
const LIVE_JSON_PATH = path.join(ROOT, 'data', 'portfolio-live.json');
const FALLBACK_JS_PATH = path.join(ROOT, 'data', 'portfolio-fallback.js');

const args = new Set(process.argv.slice(2));
const DRY_RUN = args.has('--dry-run');
const FORCE = args.has('--force');
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const GH_API = 'https://api.github.com';

function buildHeaders(accept = 'application/vnd.github+json') {
  const headers = {
    Accept: accept,
    'User-Agent': 'n5k-portfolio-sync/1.0 (+https://github.com/N5K-dev)',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  return headers;
}

async function ghFetchJson(endpoint) {
  const url = `${GH_API}${endpoint}`;
  try {
    const res = await fetch(url, {
      headers: buildHeaders('application/vnd.github+json'),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      return { ok: false, status: res.status, data: null };
    }
    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, error: err.message, data: null };
  }
}

async function ghFetchRawFile(owner, repo, filePath, ref = 'main') {
  const encodedPath = filePath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  const url = `${GH_API}/repos/${owner}/${repo}/contents/${encodedPath}?ref=${encodeURIComponent(ref)}`;
  try {
    const res = await fetch(url, {
      headers: buildHeaders('application/vnd.github.raw+json'),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      return null;
    }
    return await res.text();
  } catch {
    return null;
  }
}

function parseIntLoose(raw) {
  if (!raw) return null;
  const cleaned = String(raw).replace(/[.,\s]/g, '');
  const n = Number.parseInt(cleaned, 10);
  return Number.isFinite(n) ? n : null;
}

function sanitizeTextSnippet(md, maxLen = 280) {
  if (!md || typeof md !== 'string') return '';
  const cleaned = md
    .replace(/\r\n/g, '\n')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/^[#>*\-\s]+/gm, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/\n{2,}/g, ' · ')
    .replace(/\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

function normalizeVersion(v) {
  if (!v || typeof v !== 'string') return null;
  const trimmed = v.trim();
  if (/^\d+\.\d+/.test(trimmed)) return `v${trimmed}`;
  return trimmed;
}

/**
 * Dynamic extractor for FGC Open Scorebars (PROJECT_STATUS.md + live designs + README.md + package.json)
 * Priority:
 *   1) PROJECT_STATUS.md from GitHub (authoritative inventory when present in repo)
 *   2) Safe static counting from remote catalog files (game-presets.js, vs-designs.js, results-designs.js, etc.)
 *   3) README.md (only when newer than fallback or when PROJECT_STATUS.md is absent and static count unavailable)
 *   4) localFallback audited snapshot (graceful degradation, never invents numbers)
 */
function parseFgcMetrics({ statusMd, readmeMd, pkgJson, codeFiles, fallbackMetrics }) {
  const fallbackMap = new Map((fallbackMetrics || []).map((m) => [m.key, m]));
  const src = statusMd || '';
  const alt = readmeMd || '';

  const matchNumber = (patterns, text) => {
    if (!text) return null;
    for (const rx of patterns) {
      const m = text.match(rx);
      if (m && m[1]) {
        const val = parseIntLoose(m[1]);
        if (val !== null) return val;
      }
    }
    return null;
  };

  // 1) Parse authoritative PROJECT_STATUS.md first (when available on GitHub)
  const fromStatus = {
    scorebars: matchNumber([/\*\*(\d+)\s+Scorebars\*\*/i, /Scorebar OBS[^:\n]*:\s*(\d+)\s+diseños/i], src),
    gameProfiles: matchNumber([/en\s+\*\*(\d+)\s+perfiles de juego\*\*/i, /en\s+(\d+)\s+juegos/i], src),
    vsDesigns: matchNumber([/\*\*(\d+)\s+diseños VS Splash/i, /VS Splash OBS[^:\n]*:\s*(\d+)\s+diseños/i], src),
    teamBattleDesigns: matchNumber([/\*\*(\d+)\s+diseños Team Battle/i, /\*\*(\d+)\s+arquitecturas de placa\*\*/i], src),
    bracketsDesigns: matchNumber([/\*\*(\d+)\s+diseños de Brackets\*\*/i, /Brackets[^|\n]*\|\s*`VERIFICADO`\s*\|\s*(\d+)\s+diseños/i], src),
    resultsDesigns: matchNumber([/\*\*(\d+)\s+diseños de Results\*\*/i, /Resultados[^|\n]*\|\s*`VERIFICADO`\s*\|\s*(\d+)\s+diseños/i], src),
    endpoints: matchNumber([/(\d+)\s+endpoints\s+`?\/api\/\*/i], src),
    sfx: matchNumber([/(\d+)\s+SFX integrados/i], src),
    characterPacks: matchNumber([/StreamHelperAssets`?\s*\(\+?(\d+)\s+juegos\)/i], src),
  };

  // 2) Safe static inspection of live remote source files on GitHub (no eval/vm)
  const fromCode = {};
  if (codeFiles?.gamePresets) {
    const profilesBlock = codeFiles.gamePresets.split(/const\s+GAME_PROFILES\s*=\s*\{/)[1]?.split(/const\s+[A-Z0-9_]+\s*=/)[0] || '';
    const profileIds = profilesBlock.match(/assetGameId\s*:/g);
    if (profileIds?.length) fromCode.gameProfiles = profileIds.length;
  }
  if (codeFiles?.resultsDesigns) {
    const resIds = codeFiles.resultsDesigns.match(/\bid\s*:\s*['"]res-[a-z0-9-]+['"]/g);
    if (resIds?.length) fromCode.resultsDesigns = resIds.length;
  }
  if (codeFiles?.vsDesigns) {
    const vsBlock = codeFiles.vsDesigns.split(/const\s+VS_DESIGNS\s*=\s*\[/)[1] || '';
    const vsIds = vsBlock.match(/\bid\s*:\s*['"][a-z0-9-]+['"]\s*,\s*name\s*:/g);
    const tbIds = codeFiles.tbDesigns ? codeFiles.tbDesigns.match(/\bid\s*:\s*['"][a-z0-9-]+['"]\s*,\s*name\s*:/g) : null;
    if (vsIds?.length) {
      fromCode.vsDesigns = vsIds.length + (tbIds?.length || 0);
    }
  }
  if (codeFiles?.bracketsDesigns) {
    const bkBlock = codeFiles.bracketsDesigns.split(/const\s+BRACKET_DESIGNS\s*=\s*\[/)[1] || '';
    const bkIds = bkBlock.match(/\bid\s*:\s*['"]bk-[a-z0-9-]+['"]/g);
    if (bkIds?.length) fromCode.bracketsDesigns = bkIds.length;
  }

  // 3) Parse README.md as secondary fallback (guard against stale README numbers when PROJECT_STATUS.md is not yet tracked)
  const fromReadme = {
    scorebars: matchNumber([/\*\*(\d+)\s+built-in designs\b/i, /(\d+)\s+diseños nativos/i], alt),
    gameProfiles: matchNumber([/across\s+(\d+)\s+games/i], alt),
    vsDesigns: matchNumber([/(\d+)\+?\s+Designs\s*·\s*\d+\+?\s+Game Packs/i], alt),
    resultsDesigns: matchNumber([/\*\*(\d+)\s+broadcast designs\*\*/i], alt),
    sfx: matchNumber([/\*\*(\d+)\s+built-in offline Web Audio FGC SFX/i], alt),
    characterPacks: matchNumber([/(\d+)\+\s+fighting game character packs/i], alt),
  };

  // Resolve each metric: PROJECT_STATUS.md -> remote code count -> max(README, fallback)
  const resolveNum = (key, preferCode = true) => {
    if (fromStatus[key] !== null && fromStatus[key] !== undefined) return fromStatus[key];
    const fbVal = fallbackMap.get(key)?.value;
    const codeVal = preferCode ? fromCode[key] : null;
    const readmeVal = fromReadme[key];
    if (typeof codeVal === 'number') {
      if (typeof fbVal === 'number' && fbVal > codeVal && !src) return fbVal;
      return codeVal;
    }
    if (typeof readmeVal === 'number') {
      if (typeof fbVal === 'number' && fbVal > readmeVal && !src) return fbVal;
      return readmeVal;
    }
    return fbVal ?? null;
  };

  const scorebars = resolveNum('scorebars', false);
  const gameProfiles = resolveNum('gameProfiles', true);
  const vsDesigns = resolveNum('vsDesigns', true);
  const teamBattleDesigns = fromStatus.teamBattleDesigns ?? null;
  const bracketsDesigns = resolveNum('bracketsDesigns', true);
  const resultsDesigns = resolveNum('resultsDesigns', true);
  const endpoints = resolveNum('endpoints', false);
  const sfx = resolveNum('sfx', false);
  const characterPacks = resolveNum('characterPacks', false);

  // Flags: e.g. "252 países + 3.148 banderas regionales" or "252 World Countries + 3,148 Regional"
  let flagsTotal = null;
  const flagPair =
    src.match(/(\d+)\s+países\s*\+\s*([\d.,]+)\s+(?:banderas\s+)?regiones?/i) ||
    alt.match(/(\d+)\s+World Countries\s*\+\s*([\d.,]+)\s+Regional/i);
  if (flagPair) {
    const c = parseIntLoose(flagPair[1]);
    const r = parseIntLoose(flagPair[2]);
    if (c !== null && r !== null) flagsTotal = c + r;
  }

  // Languages (detect EN, ES, JA, etc.)
  let langsValue = null;
  const i18nLine = src.match(/\*\*Idiomas[^|\n]*\|\s*[^|\n]*\|\s*([^\n]+)/i);
  if (i18nLine) {
    const found = [];
    for (const code of ['EN', 'ES', 'JA', 'FR', 'PT', 'KO']) {
      if (new RegExp(`\\(\`${code}\`\\)|\\b${code}\\b`).test(i18nLine[1])) {
        found.push(code);
      }
    }
    if (found.length >= 2) langsValue = found.join('/');
  } else if (codeFiles?.hasJaLocale) {
    langsValue = 'EN/ES/JA';
  }

  // Version & license from PROJECT_STATUS.md or package.json
  let parsedVersion = null;
  const verMatch = src.match(/Versión publicada actual:\*\*\s*\*\*`?(v?[\d.]+)`?\*\*/i);
  if (verMatch) parsedVersion = normalizeVersion(verMatch[1]);
  else if (pkgJson?.version) parsedVersion = normalizeVersion(pkgJson.version);

  let parsedLicense = null;
  const licMatch = src.match(/Licencia:\*\*\s*[^(\n]*\(`([^`]+)`\)/i);
  if (licMatch) parsedLicense = licMatch[1];
  else if (pkgJson?.license) parsedLicense = pkgJson.license;

  let parsedCommit = null;
  const commitMatch = src.match(/commit\s+`([0-9a-f]{7,40})`/i);
  if (commitMatch) parsedCommit = commitMatch[1].slice(0, 7);

  // Extract condensed version history bullets from Section 8 of PROJECT_STATUS.md
  const versionHistory = [];
  const histSection = src.split(/##\s*8\.\s*Historial/i)[1];
  if (histSection) {
    const bulletRx = /^-\s+\*\*`?(v[\d.]+(?:\s*\/\s*v[\d.]+)?)`?\*\*\s*\(([^)]+)\):\*\*\s*(.+)$|^-\s+\*\*`?(v[\d.]+(?:\s*\/\s*v[\d.]+)?)`?\s*\(([^)]+)\):\*\*\s*(.+)$/gm;
    let m;
    while ((m = bulletRx.exec(histSection)) !== null && versionHistory.length < 5) {
      const tag = m[1] || m[4];
      const meta = m[2] || m[5];
      const body = m[3] || m[6];
      const dateMatch = meta.match(/\d{4}-\d{2}(?:-\d{2})?/);
      versionHistory.push({
        tag,
        date: dateMatch ? dateMatch[0] : null,
        summary: sanitizeTextSnippet(body, 220),
      });
    }
  }

  const pick = (key, liveVal, label, suffix = '') => {
    const fb = fallbackMap.get(key);
    const val = liveVal !== null && liveVal !== undefined ? liveVal : fb?.value;
    if (val === null || val === undefined) return null;
    const item = { key, value: val, label: fb?.label || label };
    if (suffix || fb?.suffix) item.suffix = suffix || fb.suffix;
    return item;
  };

  const metrics = [
    pick('scorebars', scorebars, { es: 'Marcadores', en: 'Scorebars' }),
    pick('vsDesigns', vsDesigns, { es: 'Pantallas VS', en: 'VS Screens' }),
    pick('resultsDesigns', resultsDesigns, { es: 'Diseños Top 8', en: 'Top 8 Layouts' }),
    pick('bracketsDesigns', bracketsDesigns, { es: 'Brackets', en: 'Brackets' }),
    pick('gameProfiles', gameProfiles, { es: 'Juegos', en: 'Games' }),
    pick('flags', flagsTotal, { es: 'Banderas', en: 'Flags' }, '+'),
    pick('sfx', sfx, { es: 'Sonidos', en: 'Sounds' }),
    pick('languages', langsValue, { es: 'Idiomas', en: 'Languages' }),
  ].filter(Boolean);

  return {
    metrics,
    parsedVersion,
    parsedLicense,
    parsedCommit,
    versionHistory,
    extras: {
      endpoints,
      teamBattleDesigns,
      characterPacks,
    },
  };
}

/**
 * Dynamic extractor for Retro Controller Overlay (README.md + commits)
 */
function parseRetroMetrics({ readmeMd, commits, fallbackMetrics }) {
  const fallbackMap = new Map((fallbackMetrics || []).map((m) => [m.key, m]));
  const src = readmeMd || '';

  const matchNum = (rx) => {
    const m = src.match(rx);
    return m ? parseIntLoose(m[1]) : null;
  };

  const pollingHz = matchNum(/(\d+)\s*Hz\s*(?:polling|Ultra-Low Latency)/i);
  const justFrames = matchNum(/all\s+(\d+)\s+supported Tekken Just-Frame/i);
  const dirModules = matchNum(/\*\*(\d+)\s+directional modules\*\*/i);
  const themes = matchNum(/\*\*(\d+)\s+One-Click Visual Themes/i);
  const soundEngines = matchNum(/\*\*(\d+)\s+(?:Total\s+)?(?:sound|Sound)\s+[Ee]ngines/i);

  // Detect version in README or commit titles (e.g. "feat: v4.7 modular studio")
  let parsedVersion = null;
  for (const c of commits || []) {
    const m = (c.message || '').match(/\b(v\d+\.\d+(?:\.\d+)?)\b/i);
    if (m) {
      parsedVersion = normalizeVersion(m[1]);
      break;
    }
  }

  // Detect YouTube trailer link from README
  let detectedTrailer = null;
  const ytMatch = src.match(/https?:\/\/(?:youtu\.be\/|www\.youtube\.com\/watch\?v=)[\w-]+/i);
  if (ytMatch) detectedTrailer = ytMatch[0];

  const pick = (key, liveVal, label, suffix = '') => {
    const fb = fallbackMap.get(key);
    const val = liveVal !== null && liveVal !== undefined ? liveVal : fb?.value;
    if (val === null || val === undefined) return null;
    const item = { key, value: val, label: fb?.label || label };
    if (suffix || fb?.suffix) item.suffix = suffix || fb.suffix;
    return item;
  };

  const metrics = [
    pick('pollingHz', pollingHz, { es: 'Respuesta', en: 'Response' }, ' Hz'),
    pick('justFrames', justFrames, { es: 'Just-Frames', en: 'Just-Frames' }),
    pick('dirModules', dirModules, { es: 'Crucetas / Sticks', en: 'D-Pads / Sticks' }),
    pick('themes', themes, { es: 'Temas', en: 'Themes' }),
    pick('soundEngines', soundEngines, { es: 'Sonidos', en: 'Sound Packs' }),
  ].filter(Boolean);

  return {
    metrics,
    parsedVersion,
    detectedTrailer,
  };
}

/**
 * Generic resilient extractor for future GitHub repos (PolyPad 3D, OpenSlate, KeyRadar)
 */
function parseGenericMetrics({ readmeMd, pkgJson, commits, fallbackMetrics }) {
  let parsedVersion = pkgJson?.version ? normalizeVersion(pkgJson.version) : null;
  if (!parsedVersion && commits?.length) {
    for (const c of commits) {
      const m = (c.message || '').match(/\b(v\d+\.\d+(?:\.\d+)?)\b/i);
      if (m) {
        parsedVersion = normalizeVersion(m[1]);
        break;
      }
    }
  }

  let detectedTrailer = null;
  if (readmeMd) {
    const ytMatch = readmeMd.match(/https?:\/\/(?:youtu\.be\/|www\.youtube\.com\/watch\?v=)[\w-]+/i);
    if (ytMatch) detectedTrailer = ytMatch[0];
  }

  return {
    metrics: fallbackMetrics || [],
    parsedVersion,
    parsedLicense: pkgJson?.license || null,
    detectedTrailer,
  };
}

async function syncProject(cfg, prevProject) {
  const fb = cfg.localFallback || {};

  // Unlinked / local-only project
  if (!cfg.owner || !cfg.repo || cfg.sourceType === 'local') {
    return {
      ...cfg,
      live: {
        source: 'local-audit',
        synced: false,
        status: cfg.status || 'local',
        version: fb.version || 'Local Build',
        license: fb.license || 'Open Source',
        language: fb.language || 'HTML / JS',
        stars: null,
        forks: null,
        openIssues: null,
        pushedAt: fb.pushedAt || null,
        topics: [],
        htmlUrl: fb.htmlUrl || null,
        downloadUrl: fb.downloadUrl || null,
        lastCommit: fb.lastCommit || null,
        recentCommits: fb.lastCommit ? [fb.lastCommit] : [],
        latestRelease: fb.latestRelease || null,
        releases: fb.latestRelease ? [fb.latestRelease] : [],
        metrics: fb.metrics || [],
        versionHistory: [],
        suggestedVideoUrl: cfg.suggestedVideoUrl || '',
      },
    };
  }

  const slug = `${cfg.owner}/${cfg.repo}`;
  const [repoRes, releasesRes, commitsRes, tagsRes] = await Promise.all([
    ghFetchJson(`/repos/${slug}`),
    ghFetchJson(`/repos/${slug}/releases?per_page=5`),
    ghFetchJson(`/repos/${slug}/commits?sha=${encodeURIComponent(cfg.branch || 'main')}&per_page=5`),
    ghFetchJson(`/repos/${slug}/tags?per_page=5`),
  ]);

  if (!repoRes.ok || !repoRes.data) {
    console.warn(`[sync] Warning: could not fetch ${slug} (HTTP ${repoRes.status || 'ERR'}). Falling back to cached/local audit.`);
    if (prevProject?.live && prevProject.live.source === 'github') {
      const prevMap = new Map((prevProject.live.metrics || []).map((m) => [m.key, m]));
      const refreshedMetrics = (fb.metrics || []).map((fbItem) => {
        const prevItem = prevMap.get(fbItem.key);
        return prevItem ? { ...fbItem, value: prevItem.value } : fbItem;
      });
      return { ...cfg, live: { ...prevProject.live, metrics: refreshedMetrics, staleFallback: true } };
    }
    return {
      ...cfg,
      live: {
        source: 'local-audit',
        synced: false,
        status: cfg.status || 'live',
        version: fb.version || 'v1.0.0',
        license: fb.license || 'Open Source',
        language: fb.language || 'JavaScript',
        stars: fb.stars,
        forks: fb.forks,
        openIssues: fb.openIssues,
        pushedAt: fb.pushedAt,
        topics: [],
        htmlUrl: fb.htmlUrl || `https://github.com/${slug}`,
        downloadUrl: fb.downloadUrl || `https://github.com/${slug}`,
        lastCommit: fb.lastCommit || null,
        recentCommits: fb.lastCommit ? [fb.lastCommit] : [],
        latestRelease: fb.latestRelease || null,
        releases: fb.latestRelease ? [fb.latestRelease] : [],
        metrics: fb.metrics || [],
        versionHistory: [],
        suggestedVideoUrl: cfg.suggestedVideoUrl || '',
      },
    };
  }

  const repoData = repoRes.data;
  const branch = cfg.branch || repoData.default_branch || 'main';

  const recentCommits = (commitsRes.ok && Array.isArray(commitsRes.data) ? commitsRes.data : []).map((c) => ({
    sha: (c.sha || '').slice(0, 7),
    date: c.commit?.author?.date || c.commit?.committer?.date || null,
    message: (c.commit?.message || '').split('\n')[0].trim(),
    url: c.html_url || `https://github.com/${slug}/commit/${c.sha}`,
  }));

  const releases = (releasesRes.ok && Array.isArray(releasesRes.data) ? releasesRes.data : [])
    .filter((r) => !r.draft)
    .map((r) => ({
      tag: r.tag_name,
      name: r.name || r.tag_name,
      publishedAt: r.published_at || r.created_at,
      url: r.html_url,
      prerelease: Boolean(r.prerelease),
      notes: sanitizeTextSnippet(r.body || '', 300),
      assets: (r.assets || []).map((a) => ({
        name: a.name,
        size: a.size,
        downloads: a.download_count,
        url: a.browser_download_url,
      })),
    }));

  const tags = tagsRes.ok && Array.isArray(tagsRes.data) ? tagsRes.data.map((t) => t.name) : [];

  // Fetch raw repo documentation / package metadata in parallel
  const [pkgRaw, readmeMd, statusMd] = await Promise.all([
    ghFetchRawFile(cfg.owner, cfg.repo, 'package.json', branch),
    ghFetchRawFile(cfg.owner, cfg.repo, 'README.md', branch),
    cfg.metricsParser === 'fgc-open-scorebars'
      ? ghFetchRawFile(cfg.owner, cfg.repo, 'PROJECT_STATUS.md', branch)
      : Promise.resolve(null),
  ]);

  let pkgJson = null;
  if (pkgRaw) {
    try {
      pkgJson = JSON.parse(pkgRaw);
    } catch {
      pkgJson = null;
    }
  }

  let codeFiles = null;
  if (cfg.metricsParser === 'fgc-open-scorebars' && !statusMd) {
    const [gamePresets, vsDesigns, tbDesigns, resultsDesigns, bracketsDesigns, jaLocale] = await Promise.all([
      ghFetchRawFile(cfg.owner, cfg.repo, 'app/web/js/designs/game-presets.js', branch),
      ghFetchRawFile(cfg.owner, cfg.repo, 'app/web/js/designs/vs-designs.js', branch),
      ghFetchRawFile(cfg.owner, cfg.repo, 'app/web/js/designs/team-battle-designs.js', branch),
      ghFetchRawFile(cfg.owner, cfg.repo, 'app/web/js/designs/results-designs.js', branch),
      ghFetchRawFile(cfg.owner, cfg.repo, 'app/web/js/designs/brackets-designs.js', branch),
      ghFetchRawFile(cfg.owner, cfg.repo, 'app/web/js/panel/locales/ja.js', branch),
    ]);
    codeFiles = {
      gamePresets,
      vsDesigns,
      tbDesigns,
      resultsDesigns,
      bracketsDesigns,
      hasJaLocale: Boolean(jaLocale),
    };
  }

  let parsed;
  if (cfg.metricsParser === 'fgc-open-scorebars') {
    parsed = parseFgcMetrics({ statusMd, readmeMd, pkgJson, codeFiles, fallbackMetrics: fb.metrics });
  } else if (cfg.metricsParser === 'retro-controller') {
    parsed = parseRetroMetrics({ readmeMd, commits: recentCommits, fallbackMetrics: fb.metrics });
  } else {
    parsed = parseGenericMetrics({ readmeMd, pkgJson, commits: recentCommits, fallbackMetrics: fb.metrics });
  }

  const latestRelease = releases[0] || fb.latestRelease || null;
  const version =
    normalizeVersion(releases[0]?.tag) ||
    parsed.parsedVersion ||
    normalizeVersion(tags.find((t) => /^v?\d+\.\d+/.test(t))) ||
    fb.version ||
    'main';

  const spdx = repoData.license?.spdx_id;
  const license =
    (spdx && spdx !== 'NOASSERTION' ? spdx : null) ||
    parsed.parsedLicense ||
    fb.license ||
    'Open Source';

  const downloadUrl = releases[0]?.url || `${repoData.html_url}/releases`;

  return {
    ...cfg,
    branch,
    live: {
      source: 'github',
      synced: true,
      status: 'live',
      version,
      license,
      language: repoData.language || fb.language || 'JavaScript',
      stars: typeof repoData.stargazers_count === 'number' ? repoData.stargazers_count : null,
      forks: typeof repoData.forks_count === 'number' ? repoData.forks_count : null,
      openIssues: typeof repoData.open_issues_count === 'number' ? repoData.open_issues_count : null,
      pushedAt: repoData.pushed_at || recentCommits[0]?.date || fb.pushedAt || null,
      topics: Array.isArray(repoData.topics) ? repoData.topics : [],
      htmlUrl: repoData.html_url,
      downloadUrl: releases.length > 0 ? downloadUrl : repoData.html_url,
      lastCommit: recentCommits[0] || fb.lastCommit || null,
      recentCommits,
      latestRelease,
      releases,
      metrics: parsed.metrics || fb.metrics || [],
      versionHistory: parsed.versionHistory || [],
      suggestedVideoUrl: cfg.suggestedVideoUrl || parsed.detectedTrailer || '',
    },
  };
}

function buildActivityFeed(projects) {
  const items = [];
  for (const p of projects) {
    const live = p.live || {};
    const seenUrls = new Set();

    for (const rel of live.releases || []) {
      if (!rel.publishedAt) continue;
      if (rel.url) seenUrls.add(rel.url);
      items.push({
        id: `${p.id}-rel-${rel.tag}`,
        projectId: p.id,
        projectIndex: p.index,
        projectName: p.name,
        type: 'release',
        tag: rel.tag,
        title: rel.name || rel.tag,
        summary: rel.notes || '',
        date: rel.publishedAt,
        url: rel.url || live.htmlUrl,
        source: live.source,
      });
    }

    for (const c of live.recentCommits || []) {
      if (!c.date || (c.url && seenUrls.has(c.url))) continue;
      items.push({
        id: `${p.id}-commit-${c.sha}`,
        projectId: p.id,
        projectIndex: p.index,
        projectName: p.name,
        type: 'commit',
        sha: c.sha,
        title: c.message,
        summary: '',
        date: c.date,
        url: c.url || live.htmlUrl,
        source: live.source,
      });
    }
  }

  items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  return items.slice(0, 24);
}

function stripRuntimeTimestamps(payload) {
  const { generatedAt, ...stable } = payload;
  return JSON.stringify(stable);
}

async function main() {
  const rawConfig = await fs.readFile(CONFIG_PATH, 'utf8');
  const config = JSON.parse(rawConfig);

  let prevData = null;
  try {
    prevData = JSON.parse(await fs.readFile(LIVE_JSON_PATH, 'utf8'));
  } catch {
    prevData = null;
  }
  const prevById = new Map((prevData?.projects || []).map((p) => [p.id, p]));

  const syncedProjects = [];
  for (const projCfg of config.projects) {
    const res = await syncProject(projCfg, prevById.get(projCfg.id));
    syncedProjects.push(res);
  }

  const activityFeed = buildActivityFeed(syncedProjects);
  const flagship = syncedProjects.find((p) => p.featured) || syncedProjects[0];

  const payload = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    site: config.site,
    summary: {
      totalProjects: syncedProjects.length,
      liveRepos: syncedProjects.filter((p) => p.live.source === 'github').length,
      localProjects: syncedProjects.filter((p) => p.live.source !== 'github').length,
      flagshipVersion: flagship?.live?.version || 'v3.1.5',
      totalStars: syncedProjects.reduce((acc, p) => acc + (p.live.stars || 0), 0),
    },
    projects: syncedProjects.map(({ localFallback, ...rest }) => rest),
    activityFeed,
  };

  // Summary console log
  console.log('=== N5K Portfolio Sync Summary ===');
  for (const p of payload.projects) {
    const mStr = (p.live.metrics || [])
      .map((m) => `${m.key}=${m.value}${m.suffix || ''}`)
      .join(', ');
    console.log(
      `[${p.index}] ${p.name} | source=${p.live.source} | ver=${p.live.version} | stars=${p.live.stars ?? '-'} | lic=${p.live.license} | commit=${p.live.lastCommit?.sha ?? '-'}`
    );
    if (mStr) console.log(`     metrics: ${mStr}`);
  }
  console.log(`Activity feed entries: ${payload.activityFeed.length}`);

  if (DRY_RUN) {
    console.log('[dry-run] No files written.');
    return;
  }

  // Avoid noisy cron commits when nothing changed semantically
  if (!FORCE && prevData && stripRuntimeTimestamps(prevData) === stripRuntimeTimestamps(payload)) {
    console.log('[sync] No semantic changes detected; keeping existing snapshot intact.');
    return;
  }

  const jsonText = `${JSON.stringify(payload, null, 2)}\n`;
  await fs.writeFile(LIVE_JSON_PATH, jsonText, 'utf8');

  const fallbackJs = `/* Auto-generated by scripts/sync-portfolio.mjs — safe offline/file:// fallback */\nwindow.__N5K_PORTFOLIO_FALLBACK__ = ${jsonText.trim()};\n`;
  await fs.writeFile(FALLBACK_JS_PATH, fallbackJs, 'utf8');

  console.log(`[sync] Updated ${path.relative(ROOT, LIVE_JSON_PATH)} and ${path.relative(ROOT, FALLBACK_JS_PATH)}`);
}

main().catch((err) => {
  console.error('[sync] Fatal error:', err);
  process.exitCode = 1;
});
