/**
 * export-agent-formats.js
 * Mirrors every Markdown/MDX doc to raw `.md` endpoints matching Docusaurus routes
 * and compiles a structured `docs-index.json` manifest for AI agents and search tools.
 */
const fs = require('fs');
const path = require('path');

const DOCS_DIR = path.join(__dirname, '..', 'docs');
const STATIC_DIR = path.join(__dirname, '..', 'static');
const BUILD_DIR = path.join(__dirname, '..', 'build');
const BASE_URL = '/documentation-site';

function walkDir(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkDir(fullPath));
    } else if (entry.name.endsWith('.md') || entry.name.endsWith('.mdx')) {
      results.push(fullPath);
    }
  }
  return results;
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx > 0) {
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim().replace(/^['"]|['"]$/g, '');
      meta[key] = val;
    }
  }
  return { meta, body: match[2].trim() };
}

function extractHeadings(body) {
  return body
    .split(/\r?\n/)
    .filter((line) => /^#{2,3}\s+/.test(line))
    .map((line) => ({
      level: line.startsWith('###') ? 3 : 2,
      text: line.replace(/^#{2,3}\s+/, '').trim(),
    }));
}

function run() {
  const files = walkDir(DOCS_DIR);
  const indexEntries = [];

  for (const filePath of files) {
    const relPath = path.relative(DOCS_DIR, filePath).replace(/\\/g, '/');
    const raw = fs.readFileSync(filePath, 'utf8');
    const { meta, body } = parseFrontmatter(raw);

    // Honor frontmatter `id` if present; otherwise derive slug from file path
    const dirPart = path.posix.dirname(relPath);
    const defaultSlug = relPath.replace(/\.(md|mdx)$/, '').replace(/\/index$/, '');
    const slugPath = meta.id
      ? dirPart === '.'
        ? meta.id
        : `${dirPart}/${meta.id}`
      : defaultSlug;

    const route = `${BASE_URL}/docs/${slugPath}`;
    const rawMdRoute = `${BASE_URL}/docs/${slugPath}.md`;

    // Clean Markdown output (include H1 title if not already in body)
    const titleHeader = meta.title && !body.startsWith('# ') ? `# ${meta.title}\n\n` : '';
    const cleanMarkdown = `${titleHeader}${body}\n`;

        // 1. Always mirror to static/docs/<slug>.md so both dev server and build serve raw .md URLs
    const staticMdTarget = path.join(STATIC_DIR, 'docs', `${slugPath}.md`);
    fs.mkdirSync(path.dirname(staticMdTarget), { recursive: true });
    fs.writeFileSync(staticMdTarget, cleanMarkdown, 'utf8');

    // If source is an index file (e.g., docs/index.mdx or docs/how-to-guides/index.mdx),
    // also write <dir>/index.md so `${cleanPermalink}/index.md` resolves directly
    const isIndexFile = /(^|\/)index\.(md|mdx)$/.test(relPath);
    if (isIndexFile) {
      const indexTarget = path.join(STATIC_DIR, 'docs', dirPart === '.' ? 'index.md' : `${dirPart}/index.md`);
      fs.mkdirSync(path.dirname(indexTarget), { recursive: true });
      fs.writeFileSync(indexTarget, cleanMarkdown, 'utf8');
    }

    // 2. Also mirror directly into build/docs/<slug>.md if build/ exists
    if (fs.existsSync(BUILD_DIR)) {
      const buildMdTarget = path.join(BUILD_DIR, 'docs', `${slugPath}.md`);
      fs.mkdirSync(path.dirname(buildMdTarget), { recursive: true });
      fs.writeFileSync(buildMdTarget, cleanMarkdown, 'utf8');

      if (isIndexFile) {
        const buildIndexTarget = path.join(BUILD_DIR, 'docs', dirPart === '.' ? 'index.md' : `${dirPart}/index.md`);
        fs.mkdirSync(path.dirname(buildIndexTarget), { recursive: true });
        fs.writeFileSync(buildIndexTarget, cleanMarkdown, 'utf8');
      }
    }

    indexEntries.push({
      id: meta.id || slugPath,
      title: meta.title || slugPath,
      sidebar_label: meta.sidebar_label || meta.title || slugPath,
      description: meta.description || '',
      doc_type: meta.doc_type || 'general',
      system_scope: meta.system_scope || 'platform',
      status: meta.status || 'published',
      last_reviewed: meta.last_reviewed || null,
      route,
      raw_md_url: rawMdRoute,
      headings: extractHeadings(body),
      content: body,
    });
  }

  const payload = {
    site: 'ShinCore Technologies Documentation',
    generated_at: new Date().toISOString(),
    total_documents: indexEntries.length,
    documents: indexEntries,
  };

  fs.writeFileSync(
    path.join(STATIC_DIR, 'docs-index.json'),
    JSON.stringify(payload, null, 2),
    'utf8'
  );

  console.log(`✓ Exported ${indexEntries.length} raw .md routes and static/docs-index.json`);
}

run();
