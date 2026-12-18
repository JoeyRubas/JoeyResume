import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');

const manifestPath = path.join(distDir, '.vite', 'manifest.json');
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, 'utf8'))
  : {};

const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

const serverEntry = await import(
  pathToFileURL(path.join(ssrDir, 'entry-server.js')).href
);

function collectCssForKey(key, visited = new Set(), out = new Set()) {
  if (!key || visited.has(key)) return out;
  visited.add(key);
  const chunk = manifest[key];
  if (!chunk) return out;
  if (Array.isArray(chunk.css)) {
    for (const c of chunk.css) out.add(c);
  }
  if (Array.isArray(chunk.imports)) {
    for (const imp of chunk.imports) collectCssForKey(imp, visited, out);
  }
  return out;
}

function collectModulePreloadsForKey(key, visited = new Set(), out = new Set()) {
  if (!key || visited.has(key)) return out;
  visited.add(key);
  const chunk = manifest[key];
  if (!chunk) return out;
  if (chunk.file && chunk.file.endsWith('.js')) out.add(chunk.file);
  if (Array.isArray(chunk.imports)) {
    for (const imp of chunk.imports) collectModulePreloadsForKey(imp, visited, out);
  }
  return out;
}

function findManifestKey(hint) {
  if (manifest[hint]) return hint;
  // TanStack router autoCodeSplitting appends ?tsr-split=component
  const match = Object.keys(manifest).find(
    k => k === hint || k.startsWith(`${hint}?`) || k.endsWith(`/${hint}`)
  );
  return match || null;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const SPECULATION_RULES = `<script type="speculationrules">{"prerender":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/resume/*"}},{"not":{"href_matches":"/data/*"}},{"not":{"href_matches":"/assets/*"}}]},"eagerness":"moderate"}]}</script>`;

// Read base entry CSS so we can inline it directly (eliminating render-blocking CSS round trip)
const entryCssMatch = template.match(
  /<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/
);
let baseCssContent = '';
let baseTemplate = template;
if (entryCssMatch) {
  const cssRel = entryCssMatch[1].replace(/^\//, '');
  const cssAbs = path.join(distDir, cssRel);
  if (fs.existsSync(cssAbs)) {
    baseCssContent = fs.readFileSync(cssAbs, 'utf8');
    baseTemplate = baseTemplate.replace(entryCssMatch[0], '');
  }
}

const routes = serverEntry.getPrerenderRoutes();
let renderedCount = 0;

for (const route of routes) {
  const appHtml = await serverEntry.renderRoute(route.path);

  // Collect route-specific CSS & JS modulepreloads from Vite manifest
  const routeCssFiles = new Set();
  const routeJsFiles = new Set();
  for (const hint of route.cssEntryHints || []) {
    const key = findManifestKey(hint);
    if (key) {
      collectCssForKey(key, new Set(), routeCssFiles);
      collectModulePreloadsForKey(key, new Set(), routeJsFiles);
    }
  }

  let combinedCss = baseCssContent;
  for (const cssFile of routeCssFiles) {
    const cssAbs = path.join(distDir, cssFile);
    if (fs.existsSync(cssAbs)) {
      const text = fs.readFileSync(cssAbs, 'utf8');
      if (!combinedCss.includes(text)) {
        combinedCss += '\n' + text;
      }
    }
  }

  const extraHeadParts = [];
  for (const p of route.preloads || []) {
    const attrs = [
      `rel="preload"`,
      `as="${p.as}"`,
      `href="${p.href}"`,
      p.type ? `type="${p.type}"` : '',
      p.fetchpriority ? `fetchpriority="${p.fetchpriority}"` : '',
    ]
      .filter(Boolean)
      .join(' ');
    extraHeadParts.push(`<link ${attrs} />`);
  }

  for (const jsFile of routeJsFiles) {
    if (!baseTemplate.includes(`/${jsFile}`)) {
      extraHeadParts.push(`<link rel="modulepreload" href="/${jsFile}" />`);
    }
  }

  if (combinedCss) {
    extraHeadParts.push(`<style>${combinedCss}</style>`);
  }
  extraHeadParts.push(SPECULATION_RULES);

  let html = baseTemplate
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
    .replace(
      /<meta name="description" content="[^"]*"\s*\/>/,
      `<meta name="description" content="${escapeHtml(route.description)}" />`
    )
    .replace('</head>', `    ${extraHeadParts.join('\n    ')}\n  </head>`)
    .replace('<div id="app"></div>', `<div id="app">${appHtml}</div>`);

  const outFile =
    route.path === '/'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, route.path.replace(/^\//, ''), 'index.html');

  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  fs.writeFileSync(outFile, html);
  renderedCount++;
}

// CI compiles the LaTeX before Vite runs. Local builds use the checked-in PDF.
const resume = path.join(distDir, 'resume', 'JoeyResume.pdf');
if (!fs.existsSync(resume)) {
  fs.copyFileSync(path.join(distDir, 'resume', 'resume-dev.pdf'), resume);
}

// Clean up temporary SSR build and vite manifest from dist
fs.rmSync(ssrDir, { recursive: true, force: true });
fs.rmSync(path.join(distDir, '.vite'), { recursive: true, force: true });

console.log(`Prerendered ${renderedCount} static routes with inlined critical CSS.`);
