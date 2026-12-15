#!/usr/bin/env python3
"""Builds index.json: one entry per map in maps/, read by apps to browse the library.

    python tools/index/build_index.py           # rewrite index.json and the status chart in the READMEs
    python tools/index/build_index.py --check   # fail if either is out of date
"""

from __future__ import annotations

import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INDEX = ROOT / "index.json"
README = ROOT / "README.md"
# Translated READMEs: the chart title and the label of each status in that language.
TRANSLATIONS = {
    ROOT / "docs/readme/README_ES.md": ("Mapas por estado", ("Verificado", "Oficial", "No oficial")),
    ROOT / "docs/readme/README_ZHS.md": ("按状态统计的映射", ("已验证", "官方", "非官方")),
    ROOT / "docs/readme/README_JP.md": ("ステータス別マップ数", ("検証済み", "公式", "非公式")),
    ROOT / "docs/readme/README_RU.md": ("Карты по статусу", ("Проверена", "Официальная", "Неофициальная")),
}
CHART_START = "<!-- status-chart:start -->"
CHART_END = "<!-- status-chart:end -->"
# verified: tested on a device; official: official source, not tested;
# unofficial: unofficial source, not tested (CONTRIBUTING.md, "Status").
STATUSES = ("verified", "official", "unofficial")


def digest(path: Path) -> dict:
    """Size and sha256 of the map file, which the signed index vouches for."""
    data = path.read_bytes()
    return {"sha256": hashlib.sha256(data).hexdigest(), "size": len(data)}


def entry(path: Path) -> dict:
    """Index entry for a version 2 map."""
    doc = json.loads(path.read_bytes().decode("utf-8-sig"))
    return {
        "path": path.relative_to(ROOT).as_posix(),
        **digest(path),
        "vendor": doc.get("vendor", ""),
        "model": doc.get("model", ""),
        "description": doc.get("description"),
        "vendor_website": doc.get("vendor_website"),
        "status": doc.get("x_status"),
        "registers": len(doc.get("registers", [])),
        "revision": doc.get("revision"),
        "models": doc.get("models"),
    }


def entry_v1(path: Path) -> dict:
    """Index entry for a deprecated version 1 map."""
    text = path.read_bytes().decode("utf-8-sig")
    meta: dict[str, str] = {}
    registers = 0
    header_seen = False
    for line in text.splitlines():
        stripped = line.strip()
        if not stripped or (stripped.startswith("#") and not header_seen):
            continue
        if not header_seen and stripped.startswith("@"):
            key, _, value = stripped[1:].partition("=")
            meta[key.strip().lower()] = value.strip()
        elif not header_seen:
            header_seen = True
        elif not stripped.startswith("#"):
            registers += 1
    return {
        "path": path.relative_to(ROOT).as_posix(),
        **digest(path),
        "vendor": meta.get("vendor", ""),
        "model": meta.get("model", ""),
        "description": meta.get("description"),
        "vendor_website": meta.get("vendor_website"),
        "status": meta.get("x_status"),
        "registers": registers,
        "revision": None,
        "models": None,
    }


def is_translation(path: Path) -> bool:
    """A map named <language tag>-<name> (es-, pt-br-) whose English map <name> is also in the folder."""
    head, _, rest = path.name.removesuffix(".mbmap.json").partition("-")
    if not (2 <= len(head) <= 3 and head.isalpha() and head.islower()) or not rest:
        return False
    region, _, rest2 = rest.partition("-")
    names = [rest] + ([rest2] if len(region) == 2 and region.isalpha() and rest2 else [])
    return any((path.parent / f"{n}.mbmap.json").exists() for n in names)


def build() -> str:
    maps = sorted(p for p in (ROOT / "maps").glob("*/*.mbmap.json") if not is_translation(p))
    legacy = sorted((ROOT / "maps").glob("*/*.mbmap"))
    entries = sorted(
        [entry(p) for p in maps] + [entry_v1(p) for p in legacy],
        key=lambda e: (e["vendor"].lower(), e["model"].lower()),
    )
    vendors = len({e["vendor"].strip().lower() for e in entries if e["vendor"].strip()})
    return json.dumps({"mbmap_index": 1, "vendors": vendors, "maps": entries}, indent=2, ensure_ascii=False) + "\n"


def readme_with_chart(index_text: str, path: Path = README, title: str = "Maps by status",
                      labels: tuple[str, ...] | None = None) -> str:
    """The README at path with the pie chart of map statuses between the chart markers refreshed."""
    readme = path.read_text(encoding="utf-8")
    start, end = readme.find(CHART_START), readme.find(CHART_END)
    if start < 0 or end < start:
        return readme
    counts = {s: 0 for s in STATUSES}
    for e in json.loads(index_text)["maps"]:
        if e["status"] in counts:
            counts[e["status"]] += 1
    names = dict(zip(STATUSES, labels or [s.capitalize() for s in STATUSES]))
    lines = ["```mermaid", "pie showData", f"    title {title}"]
    lines += [f'    "{names[s]}" : {n}' for s, n in counts.items() if n]
    lines.append("```")
    return readme[: start + len(CHART_START)] + "\n" + "\n".join(lines) + "\n" + readme[end:]


def readmes(index_text: str) -> dict[Path, str]:
    """Every README that carries the status chart, with its refreshed text."""
    out = {README: readme_with_chart(index_text)}
    for path, (title, labels) in TRANSLATIONS.items():
        out[path] = readme_with_chart(index_text, path, title, labels)
    return out


def status_errors() -> list[str]:
    """Maps in maps/ whose x_status is set but not one of STATUSES (it is optional)."""
    errors = []
    for path in sorted((ROOT / "maps").glob("*/*.mbmap.json")):
        status = json.loads(path.read_bytes().decode("utf-8-sig")).get("x_status")
        if status is not None and status not in STATUSES:
            errors.append(f"{path.relative_to(ROOT).as_posix()}: x_status is {status!r}, "
                          f"expected one of {', '.join(STATUSES)}")
    return errors


def main() -> int:
    errors = status_errors()
    for error in errors:
        print(error)
    if errors:
        return 1
    text = build()
    fresh = readmes(text)
    if "--check" in sys.argv[1:]:
        current = INDEX.read_text(encoding="utf-8") if INDEX.exists() else ""
        if current != text:
            print("index.json is out of date: run python tools/index/build_index.py")
            return 1
        for path, readme in fresh.items():
            if path.read_text(encoding="utf-8") != readme:
                print(f"The status chart in {path.relative_to(ROOT).as_posix()} is out of date: "
                      "run python tools/index/build_index.py")
                return 1
        print("index.json is up to date")
        return 0
    INDEX.write_bytes(text.encode("utf-8"))
    for path, readme in fresh.items():
        path.write_bytes(readme.encode("utf-8"))
    print(f"index.json: {len(json.loads(text)['maps'])} map(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
