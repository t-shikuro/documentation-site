# Zero-dependency CLI gate that audits Markdown and MDX files for required YAML
# frontmatter fields, valid internal routes, and matching heading anchors in CI.
#!/usr/bin/env python3
"""
ShinCore Docs-as-Code Structural & Link Validator

Complements Vale prose linting by verifying:
1. Required YAML frontmatter keys in Markdown/MDX files
2. Relative and Docusaurus root-relative (/docs/...) internal Markdown & JSX <Link> links
3. Heading anchor fragments (#section-id) using GitHub/Docusaurus slug rules
"""

import argparse
import re
import sys
from pathlib import Path
from typing import Dict, List, Set, Tuple
from urllib.parse import unquote

FRONTMATTER_RE = re.compile(r"^---\s*\n(.*?)\n---\s*\n", re.DOTALL)
HEADING_RE = re.compile(r"^(#{1,6})\s+(.+?)\s*$", re.MULTILINE)
MD_LINK_RE = re.compile(r"(?<!!)\[[^\]]+\]\(([^)]+)\)")
JSX_LINK_RE = re.compile(r"""<Link[^>]+to=["']([^"']+)["']""")
REQUIRED_KEYS = {"title", "description"}


def slugify_heading(text: str) -> str:
    """Approximates GitHub/Docusaurus heading anchor ID generation."""
    clean = re.sub(r"`([^`]+)`", r"\1", text)
    clean = re.sub(r"<[^>]+>", "", clean)
    clean = clean.strip().lower()
    clean = re.sub(r"[^\w\s-]", "", clean)
    clean = re.sub(r"\s", "-", clean)
    return clean


def parse_frontmatter_keys(content: str) -> Tuple[Set[str], str]:
    """Extracts top-level YAML keys and returns (keys, body)."""
    match = FRONTMATTER_RE.match(content)
    if not match:
        return set(), content
    keys: Set[str] = set()
    for line in match.group(1).splitlines():
        if ":" in line and not line.startswith((" ", "\t", "-")):
            keys.add(line.split(":", 1)[0].strip())
    return keys, content[match.end() :]


def collect_headings(body: str) -> Set[str]:
    """Builds a set of valid heading slugs for a document, handling duplicates."""
    seen: Dict[str, int] = {}
    anchors: Set[str] = set()
    for _, raw_title in HEADING_RE.findall(body):
        base = slugify_heading(raw_title)
        if not base:
            continue
        if base in seen:
            seen[base] += 1
            anchors.add(f"{base}-{seen[base]}")
        else:
            seen[base] = 0
            anchors.add(base)
    return anchors


def resolve_target_path(
    source_file: Path, rel_path_str: str, docs_root: Path
) -> Path | None:
    """Resolves file-relative or Docusaurus /docs/ root-relative paths."""
    decoded = unquote(rel_path_str)
    if decoded.startswith("/docs/"):
        base_candidate = (docs_root / decoded.removeprefix("/docs/")).resolve()
    elif decoded.startswith("/"):
        # Non-docs site route (e.g., /api, /blog)
        return None
    else:
        base_candidate = (source_file.parent / decoded).resolve()

    candidates = [base_candidate]
    if not base_candidate.suffix:
        candidates.extend(
            [
                base_candidate.with_suffix(".md"),
                base_candidate.with_suffix(".mdx"),
                base_candidate / "index.md",
                base_candidate / "index.mdx",
            ]
        )

    return next((c for c in candidates if c.is_file()), None)


def validate_repo(docs_dir: Path, required_keys: Set[str]) -> List[str]:
    """Validates all Markdown/MDX files under docs_dir and returns error strings."""
    docs_root = docs_dir.resolve()
    md_files = sorted(
        p for p in docs_root.rglob("*") if p.is_file() and p.suffix in {".md", ".mdx"}
    )
    errors: List[str] = []
    heading_index: Dict[Path, Set[str]] = {}
    file_bodies: Dict[Path, str] = {}

    for path in md_files:
        content = path.read_text(encoding="utf-8")
        keys, body = parse_frontmatter_keys(content)
        missing = required_keys - keys
        if missing:
            rel_display = path.relative_to(docs_root.parent)
            errors.append(
                f"{rel_display}: Missing frontmatter key(s): {', '.join(sorted(missing))}"
            )
        heading_index[path.resolve()] = collect_headings(body)
        file_bodies[path] = body

    for path, body in file_bodies.items():
        rel_display = path.relative_to(docs_root.parent)
        stripped_body = re.sub(r"```.*?```", "", body, flags=re.DOTALL)
        targets = MD_LINK_RE.findall(stripped_body) + JSX_LINK_RE.findall(stripped_body)
        for raw_target in targets:
            target = raw_target.split()[0].strip("<>")
            if target.startswith(("http://", "https://", "mailto:", "tel:", "pathname://")):
                continue

            if target.startswith("#"):
                anchor = target[1:]
                if anchor and anchor not in heading_index[path.resolve()]:
                    errors.append(f"{rel_display}: Broken same-page anchor '{target}'")
                continue

            rel_path_str, _, anchor = target.partition("#")
            decoded = unquote(rel_path_str)

            # Skip non-doc top-level React pages like /blog or /
            if decoded.startswith("/") and not decoded.startswith("/docs/"):
                continue

            existing = resolve_target_path(path, rel_path_str, docs_root)
            if not existing:
                errors.append(f"{rel_display}: Broken internal link '{raw_target}'")
            elif anchor and existing in heading_index:
                if anchor not in heading_index[existing]:
                    errors.append(
                        f"{rel_display}: Broken anchor '#{anchor}' in '{rel_path_str}'"
                    )

    return errors


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Validate Docusaurus YAML frontmatter and internal Markdown links."
    )
    parser.add_argument(
        "--docs-dir",
        default="docs",
        help="Root directory of Markdown/MDX docs (default: docs)",
    )
    parser.add_argument(
        "--require-keys",
        nargs="*",
        default=sorted(REQUIRED_KEYS),
        help="Required YAML frontmatter keys (default: description title)",
    )
    args = parser.parse_args()

    docs_path = Path(args.docs_dir)
    if not docs_path.is_dir():
        print(f"[ERROR] Docs directory not found: {docs_path}", file=sys.stderr)
        sys.exit(1)

    errors = validate_repo(docs_path, set(args.require_keys))
    if errors:
        print(
            f"=== Structural Validation Failed ({len(errors)} issue(s)) ===",
            file=sys.stderr,
        )
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        sys.exit(1)

    print(
        "=== ShinCore Structural Validation Passed (0 broken links or metadata errors) ==="
    )


if __name__ == "__main__":
    main()