const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const DOCS_DIR = path.join(ROOT_DIR, 'docs');
const AGENTS_PATH = path.join(ROOT_DIR, 'AGENTS.md');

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
  return results;
}

function extractFrontmatter(raw) {
  const match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n/);
  if (!match) return {};
  const meta = {};
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx > 0 && !line.startsWith(' ') && !line.startsWith('-')) {
      meta[line.slice(0, idx).trim()] = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
    }
  }
  return meta;
}

function updateAgentsMd() {
  if (!fs.existsSync(AGENTS_PATH)) {
    console.warn('AGENTS.md not found at repo root; skipping update.');
    return;
  }

  const files = walkDocs(DOCS_DIR);
  const scopes = new Set();
  const docTypes = new Set();
  const folderCounts = {};

  for (const file of files) {
    const rel = path.relative(DOCS_DIR, file).replace(/\\/g, '/');
    const topFolder = rel.includes('/') ? rel.split('/')[0] : 'root';
    folderCounts[topFolder] = (folderCounts[topFolder] || 0) + 1;

    const meta = extractFrontmatter(fs.readFileSync(file, 'utf8'));
    if (meta.system_scope) scopes.add(meta.system_scope);
    if (meta.doc_type) docTypes.add(meta.doc_type);
  }

  const breakdown = Object.entries(folderCounts)
    .sort()
    .map(([dir, count]) => `- \`docs/${dir}/\` (${count} files)`)
    .join('\n');

  const snapshot = [
    '<!-- AUTO-GENERATED:REPO-STATS:START -->',
    '## Live Repository Snapshot (Auto-Generated)',
    '',
    `- **Total Documentation Files:** ${files.length} (\`.md\` / \`.mdx\`)`,
    `- **Valid \`doc_type\` Values:** ${[...docTypes].sort().map((v) => `\`${v}\``).join(', ')}`,
    `- **Valid \`system_scope\` Values:** ${[...scopes].sort().map((v) => `\`${v}\``).join(', ')}`,
    '',
    '### Active Directory Breakdown',
    breakdown,
    '<!-- AUTO-GENERATED:REPO-STATS:END -->',
  ].join('\n');

  const current = fs.readFileSync(AGENTS_PATH, 'utf8');
  const pattern = /<!-- AUTO-GENERATED:REPO-STATS:START -->[\s\S]*?<!-- AUTO-GENERATED:REPO-STATS:END -->/;

  if (!pattern.test(current)) {
    console.warn('Markers not found in AGENTS.md; appending snapshot to end of file.');
    fs.writeFileSync(AGENTS_PATH, `${current.trim()}\n\n${snapshot}\n`, 'utf8');
  } else {
    fs.writeFileSync(AGENTS_PATH, current.replace(pattern, snapshot), 'utf8');
  }

  console.log(`Updated AGENTS.md snapshot (${files.length} docs indexed).`);
}

updateAgentsMd();
