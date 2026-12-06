const fs = require('fs');
const path = require('path');

const DOCS_DIR = path.join(__dirname, '..', 'docs');
const OUTPUT_FILE = path.join(__dirname, '..', 'src', 'data', 'readTimes.json');
const WORDS_PER_MINUTE = 220;

function walk(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else if (/\.mdx?$/.test(entry.name) && entry.name !== 'index.mdx') {
      results.push(fullPath);
    }
  }
  return results;
}

function parseFrontmatter(content) {
  const match = content.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!match) return { data: {}, body: content };
  const data = {};
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx !== -1) {
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
      data[key] = val;
    }
  }
  return { data, body: content.slice(match[0].length) };
}

function estimateReadTime(body) {
  const clean = body
    .replace(/```[\s\(\S\)]*?```/g, ' ')
    .replace(/import\s+.*?from\s+['"].*?['"];?/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#>*_`~\[\]()]/g, ' ');
  const words = clean.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
  return `${mins} min read`;
}

const map = {};
for (const filePath of walk(DOCS_DIR)) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, body } = parseFrontmatter(raw);
  const rel = path.relative(DOCS_DIR, filePath).replace(/\.mdx?$/, '');
  const route = data.slug
    ? `/docs${data.slug.startsWith('/') ? '' : '/'}${data.slug}`
    : `/docs/${rel.replace(/\\/g, '/')}`;
  map[route] = estimateReadTime(body);
}

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(map, null, 2) + '\n');
console.log(`Generated read times for ${Object.keys(map).length} documents.`);
