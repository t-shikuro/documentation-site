# Zero-dependency CLI utility for bulk literal or regex text replacements across
# docs and config files, supporting dry-run previews and frontmatter protection.
#!/usr/bin/env python3
"""
ShinCore Docs-as-Code Bulk Refactoring CLI
Executes dry-run-safe literal or regex replacements across Markdown, MDX,
and Docusaurus configuration files while optionally preserving YAML frontmatter.
"""

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Dict, List, Tuple

FRONTMATTER_RE = re.compile(r"^---\s*\n.*?\n---\s*\n", re.DOTALL)
SUPPORTED_EXTENSIONS = {".md", ".mdx", ".js", ".ts", ".tsx", ".json", ".yaml", ".yml"}


def collect_target_files(targets: List[str]) -> List[Path]:
    """Expands file and directory paths into a deduplicated list of supported files."""
    files: List[Path] = []
    seen = set()

    for raw in targets:
        target_path = Path(raw)
        if not target_path.exists():
            print(f"[ERROR] Target path not found: {target_path}", file=sys.stderr)
            sys.exit(1)

        if target_path.is_file():
            resolved = target_path.resolve()
            if resolved not in seen:
                seen.add(resolved)
                files.append(target_path)
        elif target_path.is_dir():
            for p in sorted(target_path.rglob("*")):
                if p.is_file() and p.suffix.lower() in SUPPORTED_EXTENSIONS:
                    resolved = p.resolve()
                    if resolved not in seen:
                        seen.add(resolved)
                        files.append(p)

    return files


def split_frontmatter(content: str) -> Tuple[str, str]:
    """Splits leading YAML frontmatter from document body if present."""
    match = FRONTMATTER_RE.match(content)
    if not match:
        return "", content
    return content[: match.end()], content[match.end() :]


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Preview or apply bulk literal/regex replacements across docs."
    )
    parser.add_argument(
        "--targets",
        nargs="+",
        required=True,
        help="One or more file or directory paths to scan.",
    )
    parser.add_argument(
        "--find",
        required=True,
        help="Literal string or regex pattern to match.",
    )
    parser.add_argument(
        "--replace",
        required=True,
        help="Replacement string applied to matched occurrences.",
    )
    parser.add_argument(
        "--regex",
        action="store_true",
        help="Evaluate --find as a Python regular expression.",
    )
    parser.add_argument(
        "--body-only",
        action="store_true",
        help="Preserve YAML frontmatter (---) and modify only body content.",
    )
    parser.add_argument(
        "--apply",
        action="store_true",
        help="Write replacements to disk (default is non-destructive dry-run).",
    )
    parser.add_argument(
        "--json-report",
        action="store_true",
        help="Output a structured JSON audit summary.",
    )
    args = parser.parse_args()

    pattern_str = args.find if args.regex else re.escape(args.find)
    try:
        pattern = re.compile(pattern_str)
    except re.error as exc:
        print(f"[ERROR] Invalid regular expression: {exc}", file=sys.stderr)
        sys.exit(1)

    files = collect_target_files(args.targets)
    results: List[Dict[str, object]] = []
    total_matches = 0

    for path in files:
        original = path.read_text(encoding="utf-8")
        if args.body_only and path.suffix.lower() in {".md", ".mdx"}:
            frontmatter, body = split_frontmatter(original)
            updated_body, count = pattern.subn(args.replace, body)
            updated = frontmatter + updated_body
        else:
            updated, count = pattern.subn(args.replace, original)

        if count > 0:
            total_matches += count
            results.append({"file": str(path), "matches": count})
            if args.apply:
                path.write_text(updated, encoding="utf-8")

    mode = "APPLIED" if args.apply else "DRY-RUN"

    if args.json_report:
        report = {
            "mode": mode.lower(),
            "files_scanned": len(files),
            "files_modified": len(results),
            "total_matches": total_matches,
            "changes": results,
        }
        print(json.dumps(report, indent=2))
    else:
        print(f"=== ShinCore Doc Migrator ({mode}) ===")
        print(f"Scanned {len(files)} file(s) | Matched {total_matches} occurrence(s) across {len(results)} file(s)")
        for item in results:
            print(f"  - {item['file']}: {item['matches']} match(es)")
        if not args.apply and total_matches > 0:
            print("Run again with --apply to write changes to disk.")


if __name__ == "__main__":
    main()
