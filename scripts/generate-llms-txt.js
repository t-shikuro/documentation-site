/**
 * generate-llms-txt.js
 * Strips JSX/MDX boilerplate at build time to output `/llms.txt` (structured index)
 * and `/llms-full.txt` (complete plain-text corpus) for LLM and RAG ingestion.
 */
const fs = require('fs');
const path = require('path');

const DOCS_DIR = path.join(__dirname, '..', 'docs');
const STATIC_DIR = path.join(__dirname, '..', 'static');
const BASE_URL = 'https://t-shikuro.github.io/documentation-site';

function walkDocs(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walkDocs(fullPath));
    } else if (entry.isFile() && /\.(md|mdx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

function parseDoc(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const fmMatch = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n/);
  const meta = {};
  let body = raw;

  if (fmMatch) {
    body = raw.slice(fmMatch[0].length);
    for (const line of fmMatch[1].split('\n')) {
      const idx = line.indexOf(':');
      if (idx > 0 && !line.startsWith(' ') && !line.startsWith('-')) {
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
        meta[key] = val;
      }
    }
  }

  // Strip HTML/Vale comments, MDX imports, and JSX/React component tags for clean RAG context
  const cleanBody = body
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/^import\s+.*?;?\s*$/gm, '')
    .replace(/<\/?(Tabs|TabItem|Link|Details|summary|GlossaryTerm|Admonition)[^>]*>/g, '')
    .replace(/<\/?[A-Z][A-Za-z0-9]*[^>]*>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const relPath = path.relative(DOCS_DIR, filePath).replace(/\\/g, '/');
  const routeSlug = relPath.replace(/(?:\/index)?\.(md|mdx)$/, '');
  const url = routeSlug === 'index' ? `${BASE_URL}/docs/` : `${BASE_URL}/docs/${routeSlug}`;
  const category = relPath.includes('/') ? relPath.split('/')[0] : 'Overview';

  return {
    title: meta.title || routeSlug,
    description: meta.description || '',
    meta,
    category,
    url,
    body: cleanBody,
  };
}

function generate() {
  const files = walkDocs(DOCS_DIR);
  const docs = files.map(parseDoc);

  // Group docs by top-level folder
  const grouped = {};
  for (const doc of docs) {
    if (!grouped[doc.category]) grouped[doc.category] = [];
    grouped[doc.category].push(doc);
  }

  // 1. Build llms.txt (structured index following llmstxt.org spec)
  const indexLines = [
    '# ShinCore Technologies Documentation',
    '',
    '> Cloud-native platform, AI/JupyterHub infrastructure, modeling & simulation workflows, REST API references, and Docs-as-Code governance guides by Ted Shin.',
    '',
    `- Full Corpus: [llms-full.txt](${BASE_URL}/llms-full.txt)`,
    `- OpenAPI 3.1 Specification: [shincore-openapi.yaml](${BASE_URL}/api/shincore-openapi.yaml)`,
    `- Interactive API Playground: [API Explorer](${BASE_URL}/api-explorer)`,
    '',
  ];

  for (const [category, items] of Object.entries(grouped)) {
    const heading = category
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    indexLines.push(`## ${heading}`, '');
    for (const item of items) {
      const desc = item.description ? `: ${item.description}` : '';
      indexLines.push(`- [${item.title}](${item.url})${desc}`);
    }
    indexLines.push('');
  }

  // 2. Build llms-full.txt (complete concatenated Markdown corpus with RAG metadata)
  const fullLines = [
    '# ShinCore Technologies — Complete Documentation Corpus',
    '',
    `> Source Index: ${BASE_URL}/llms.txt`,
    '',
  ];

  for (const doc of docs) {
    fullLines.push('---', '', `# ${doc.title}`, '', `Source: ${doc.url}`, '');

    const tags = ['doc_type', 'system_scope', 'status', 'last_reviewed']
      .filter((k) => doc.meta[k])
      .map((k) => `${k}: ${doc.meta[k]}`);
    if (tags.length) {
      fullLines.push(`Metadata: ${tags.join(' | ')}`, '');
    }

    if (doc.description) {
      fullLines.push(`> ${doc.description}`, '');
    }
    fullLines.push(doc.body, '');
  }

  fs.mkdirSync(STATIC_DIR, { recursive: true });
  fs.writeFileSync(path.join(STATIC_DIR, 'llms.txt'), indexLines.join('\n'), 'utf8');
  fs.writeFileSync(path.join(STATIC_DIR, 'llms-full.txt'), fullLines.join('\n'), 'utf8');
  console.log(`Generated static/llms.txt and static/llms-full.txt (${docs.length} documents)`);
}

generate();
