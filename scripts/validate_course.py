#!/usr/bin/env python3
"""Automated QA Validator for Building SLMs from Scratch.

Checks:
1. All JS files load cleanly in Node.js with zero syntax/runtime errors.
2. Every chapter ch00..ch08 matches SCHEMA.md required fields & types.
3. Cross-chapter links (prevChapterId / nextChapterId / bridges) form an unbroken chain.
4. Every interactiveWidgetId referenced in any chapter exists in assets/interactives.js.
5. Every exercise has valid options, valid 0-based correctIndex, and non-empty explanation.
6. Every referenced .ipynb notebook exists, is valid nbformat 4 JSON, and every Python
   code cell (ignoring leading Colab magics ! and %) passes Python ast.parse().
"""

from __future__ import annotations

import ast
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path("/home/antigravity/enterprise-slm-academy")

NODE_DUMP_SCRIPT = r"""
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const root = process.argv[1];
const sandbox = { window: {}, document: { documentElement: { setAttribute(){} } } };
sandbox.globalThis = sandbox;

const files = [
  'data/course-meta.js',
  'data/appA-essential-python.js',
  'data/appB-pytorch-essentials.js',
  'data/ch00-intro.js',
  'data/ch01-architecture.js',
  'data/ch02-data-tokenizer.js',
  'data/ch03-pretraining.js',
  'data/ch04-sft-lora.js',
  'data/ch05-alignment.js',
  'data/ch06-rag-raft-evals.js',
  'data/ch07-inference.js',
  'data/ch08-deployment.js',
  'assets/interactives.js',
  'assets/visuals-foundations.js',
  'assets/visuals-training.js',
  'assets/visuals-systems.js',
];

for (const rel of files) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) continue;
  const code = fs.readFileSync(full, 'utf8');
  try {
    vm.runInNewContext(code, sandbox, { filename: rel });
  } catch (err) {
    console.error('JS_ERROR in ' + rel + ': ' + err.stack);
    process.exit(2);
  }
}

console.log(JSON.stringify({
  meta: sandbox.window.SLM_COURSE_META,
  chapters: sandbox.window.SLM_CHAPTERS,
  widgetIds: sandbox.window.SLMInteractives.listIds(),
}));
"""

BANNED_PHRASES = ["sezgisel", "sezgi", "2026 sota"]


def check_python_cell(src: str, nb_name: str, cell_idx: int) -> list[str]:
    """Strip Colab !shell and %magic lines (plus %%writefile cells) and ast.parse."""
    lines = src.splitlines()
    if lines and lines[0].lstrip().startswith("%%"):
        # Cell magic (e.g. %%writefile modal_app.py) — check Python if .py
        first = lines[0].strip()
        if first.startswith("%%writefile") and first.endswith(".py"):
            body = "\n".join(lines[1:])
            try:
                ast.parse(body)
            except SyntaxError as e:
                return [f"{nb_name} cell #{cell_idx} (%%writefile .py): SyntaxError L{e.lineno}: {e.msg}"]
        return []

    cleaned = []
    for line in lines:
        stripped = line.lstrip()
        if stripped.startswith("!") or stripped.startswith("%"):
            cleaned.append("pass  # colab magic")
        else:
            cleaned.append(line)
    try:
        ast.parse("\n".join(cleaned))
        return []
    except SyntaxError as e:
        return [f"{nb_name} cell #{cell_idx}: SyntaxError L{e.lineno}: {e.msg}"]


def main() -> int:
    errors: list[str] = []
    warnings: list[str] = []

    # 1. Also syntax-check app.js & state.js & visuals via node --check
    for js_file in [
        "assets/state.js",
        "assets/interactives.js",
        "assets/visuals-foundations.js",
        "assets/visuals-training.js",
        "assets/visuals-systems.js",
        "assets/app.js",
    ]:
        res = subprocess.run(["node", "--check", str(ROOT / js_file)], capture_output=True, text=True)
        if res.returncode != 0:
            errors.append(f"Syntax error in {js_file}: {res.stderr.strip()}")

    # 2. Load all data & interactives in Node VM
    res = subprocess.run(["node", "-e", NODE_DUMP_SCRIPT, str(ROOT)], capture_output=True, text=True)
    if res.returncode != 0:
        print("FAILED loading JS files:")
        print(res.stderr)
        return 1

    payload = json.loads(res.stdout)
    meta = payload["meta"]
    chapters = payload["chapters"]
    widget_ids = set(payload["widgetIds"])

    order = meta["chapterOrder"]
    expected_order = [f"ch{i:02d}" for i in range(9)]
    if order != expected_order:
        errors.append(f"chapterOrder mismatch: {order} != {expected_order}")

    appendix_order = meta.get("appendixOrder") or []
    all_module_ids = list(expected_order) + list(appendix_order)
    valid_targets = set(all_module_ids)

    used_widgets: set[str] = set()
    total_exercises = 0
    total_cells = 0

    for mod_id in all_module_ids:
        is_appendix = mod_id in appendix_order
        ch = chapters.get(mod_id)
        if not ch:
            errors.append(f"Missing module {mod_id}")
            continue

        # Required fields
        for req in ["id", "number", "slug", "title", "subtitle", "duration", "difficulty",
                    "tags", "objectives", "whyItMatters", "sections", "colabLab", "exercises", "keyTakeaways"]:
            if req not in ch or ch[req] is None:
                errors.append(f"{mod_id}: missing required field '{req}'")

        if ch.get("id") != mod_id:
            errors.append(f"{mod_id}: id mismatch ({ch.get('id')})")

        if not is_appendix:
            idx = expected_order.index(mod_id)
            if ch.get("number") != idx:
                errors.append(f"{mod_id}: number mismatch ({ch.get('number')} != {idx})")
            # Cross-chapter chain check
            exp_prev = expected_order[idx - 1] if idx > 0 else None
            exp_next = expected_order[idx + 1] if idx < len(expected_order) - 1 else None
            if ch.get("prevChapterId") != exp_prev:
                errors.append(f"{mod_id}: prevChapterId={ch.get('prevChapterId')} expected {exp_prev}")
            if ch.get("nextChapterId") != exp_next:
                errors.append(f"{mod_id}: nextChapterId={ch.get('nextChapterId')} expected {exp_next}")
            if idx > 0 and not ch.get("bridgeFromPrev"):
                errors.append(f"{mod_id}: missing bridgeFromPrev")
            if idx < len(expected_order) - 1 and not ch.get("bridgeToNext"):
                errors.append(f"{mod_id}: missing bridgeToNext")
        else:
            for link_key in ("prevChapterId", "nextChapterId"):
                target = ch.get(link_key)
                if target is not None and target not in valid_targets:
                    errors.append(f"{mod_id}: invalid {link_key}={target}")

        # Sections & widgets / visuals
        secs = ch.get("sections") or []
        if len(secs) < 3:
            warnings.append(f"{mod_id}: only {len(secs)} sections (expected 4-6)")
        sec_ids = set()
        for sec in secs:
            sid = sec.get("id")
            if not sid or sid in sec_ids:
                errors.append(f"{mod_id}: duplicate or missing section id '{sid}'")
            sec_ids.add(sid)
            for key in ("visualId", "interactiveWidgetId"):
                wid = sec.get(key)
                if wid:
                    if wid not in widget_ids:
                        errors.append(f"{mod_id}/{sid}: unknown {key} '{wid}'")
                    else:
                        used_widgets.add(wid)

        # Exercises
        exs = ch.get("exercises") or []
        if len(exs) < 3:
            errors.append(f"{mod_id}: expected >=3 exercises, got {len(exs)}")
        ex_ids = set()
        for ex in exs:
            total_exercises += 1
            eid = ex.get("id")
            if not eid or eid in ex_ids:
                errors.append(f"{mod_id}: duplicate/missing exercise id '{eid}'")
            ex_ids.add(eid)
            opts = ex.get("options") or []
            cidx = ex.get("correctIndex")
            if len(opts) < 3:
                errors.append(f"{mod_id}/{eid}: too few options ({len(opts)})")
            if not isinstance(cidx, int) or cidx < 0 or cidx >= len(opts):
                errors.append(f"{mod_id}/{eid}: invalid correctIndex {cidx}")
            if not ex.get("explanation"):
                errors.append(f"{mod_id}/{eid}: missing explanation")

        # Check prose fields for double-escaped HTML entities (&lt;, &gt;, &amp;)
        def check_prose_entities(obj: object, path_label: str) -> None:
            if isinstance(obj, str):
                for ent in ("&lt;", "&gt;", "&amp;"):
                    if ent in obj:
                        errors.append(f"{path_label}: double-escaped entity '{ent}' found in prose")
            elif isinstance(obj, list):
                for i, v in enumerate(obj):
                    check_prose_entities(v, f"{path_label}[{i}]")
            elif isinstance(obj, dict):
                for k, v in obj.items():
                    if k in ("code", "codeSnippet", "colabLab"):
                        continue
                    check_prose_entities(v, f"{path_label}.{k}")

        check_prose_entities(ch, mod_id)

        # Colab Lab & Notebook
        lab = ch.get("colabLab") or {}
        cells = lab.get("cells") or []
        if not cells:
            errors.append(f"{mod_id}: colabLab has no cells")
        for c_idx, cell in enumerate(cells):
            total_cells += 1
            code_str = cell.get("code", "")
            if "is_bf16_supported()" in code_str:
                errors.append(f"{mod_id}.colabLab cell #{c_idx + 1}: bare torch.cuda.is_bf16_supported() fails on Colab T4")
            errors.extend(check_python_cell(code_str, f"{mod_id}.colabLab", c_idx + 1))

        nb_rel = lab.get("notebookFile")
        if (is_appendix or expected_order.index(mod_id) >= 1) and not nb_rel:
            errors.append(f"{mod_id}: expected notebookFile for practical module")
        if nb_rel:
            nb_path = ROOT / nb_rel
            if not nb_path.exists():
                errors.append(f"{mod_id}: notebookFile not found: {nb_path}")
            else:
                try:
                    nb_data = json.loads(nb_path.read_text(encoding="utf-8"))
                    if nb_data.get("nbformat") != 4:
                        errors.append(f"{nb_rel}: nbformat != 4")
                    nb_cells = nb_data.get("cells") or []
                    if len(nb_cells) < 4:
                        errors.append(f"{nb_rel}: too few cells ({len(nb_cells)})")
                    nb_code_sources: list[str] = []
                    for ci, nc in enumerate(nb_cells):
                        if nc.get("cell_type") == "code":
                            src = nc.get("source", "")
                            if isinstance(src, list):
                                src = "".join(src)
                            nb_code_sources.append(src)
                            if "is_bf16_supported()" in src:
                                errors.append(f"{nb_rel} cell #{ci + 1}: bare is_bf16_supported() fails on Colab T4")
                            errors.extend(check_python_cell(src, nb_rel, ci + 1))
                    # Verify 1:1 parity with colabLab.cells
                    if len(nb_code_sources) != len(cells):
                        errors.append(f"{nb_rel}: code cell count {len(nb_code_sources)} != colabLab.cells {len(cells)}")
                    else:
                        for ci, (a, b) in enumerate(zip(nb_code_sources, [c.get("code", "") for c in cells])):
                            if a.strip() != b.strip():
                                errors.append(f"{nb_rel} code cell #{ci + 1}: drift from {mod_id}.colabLab.cells[{ci}]")
                except Exception as exc:
                    errors.append(f"{nb_rel}: invalid JSON: {exc}")

    # 3. Banned wording regression scan across all web/data/notebook files
    scan_paths = [ROOT / "index.html", ROOT / "README.md"]
    scan_paths.extend(sorted((ROOT / "assets").glob("*.js")))
    scan_paths.extend(sorted((ROOT / "data").glob("*.js")))
    scan_paths.extend(sorted((ROOT / "notebooks").glob("*.ipynb")))
    for sp in scan_paths:
        if not sp.exists():
            continue
        low = sp.read_text(encoding="utf-8").lower()
        for phrase in BANNED_PHRASES:
            if phrase in low:
                errors.append(f"{sp.relative_to(ROOT)}: forbidden wording '{phrase}' found")

    unused_widgets = widget_ids - used_widgets
    if unused_widgets:
        warnings.append(f"Unused registered widgets: {sorted(unused_widgets)}")

    print("=" * 72)
    print(
        f"VALIDATION SUMMARY: {len(expected_order)} chapters + {len(appendix_order)} appendices "
        f"| {total_exercises} exercises | {total_cells} Colab cells"
    )
    print(f"Widgets mounted: {len(used_widgets)}/{len(widget_ids)}")
    print(f"Errors: {len(errors)} | Warnings: {len(warnings)}")
    print("=" * 72)
    for w in warnings:
        print(f"  [WARN]  {w}")
    for e in errors:
        print(f"  [ERROR] {e}")

    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
