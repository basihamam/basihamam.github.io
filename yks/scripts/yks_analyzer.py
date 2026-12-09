#!/usr/bin/env python3
"""
YKS (TYT & AYT) Geçmiş Soru Analizörü, Müfredat Denetleyicisi ve Deneme Üreticisi.
2018-2025 ÖSYM soru dağılım matrisini okur, güncel MEB müfredatını (2026 / 2028)
denetler ve çıkma ihtimali en yüksek sorulardan özel deneme kitapçığı üretir.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any


ROOT_DIR = Path(__file__).resolve().parents[1]
MATRIX_JS = ROOT_DIR / "data" / "curriculum-matrix.js"
BANK_FILES = [
    ROOT_DIR / "data" / "tyt-turkce.js",
    ROOT_DIR / "data" / "tyt-mat-geo.js",
    ROOT_DIR / "data" / "tyt-fen-sosyal.js",
    ROOT_DIR / "data" / "ayt-sayisal.js",
    ROOT_DIR / "data" / "ayt-ea-sozel.js",
]
LETTERS = ["A", "B", "C", "D", "E"]


def _extract_js_array(path: Path, var_name: str) -> list[dict[str, Any]]:
    """Parse a window.<VAR> = [...] or window.<VAR>.push(...) JS file into Python objects."""
    text = path.read_text(encoding="utf-8")
    assign_pat = rf"window\.{re.escape(var_name)}\s*=\s*(\[[\s\S]*\]);"
    push_pat = rf"window\.{re.escape(var_name)}\.push\(\s*([\s\S]*)\s*\);"
    match = re.search(assign_pat, text)
    if match:
        src = match.group(1)
    else:
        push_match = re.search(push_pat, text)
        if not push_match:
            raise ValueError(f"Could not locate window.{var_name} in {path}")
        src = "[" + push_match.group(1) + "]"

    # Tokenize string-aware so colons/slashes inside "..." are never altered.
    out: list[str] = []
    i = 0
    n = len(src)
    while i < n:
        ch = src[i]
        # Double-quoted string literal
        if ch == '"':
            j = i + 1
            while j < n:
                if src[j] == "\\" and j + 1 < n:
                    j += 2
                    continue
                if src[j] == '"':
                    j += 1
                    break
                j += 1
            out.append(src[i:j])
            i = j
            continue
        # Line comment // ...
        if ch == "/" and i + 1 < n and src[i + 1] == "/":
            j = src.find("\n", i)
            i = n if j == -1 else j
            continue
        # Unquoted object key after { , [ or whitespace: key:
        if ch.isalnum() or ch == "_":
            j = i
            while j < n and (src[j].isalnum() or src[j] == "_"):
                j += 1
            k = j
            while k < n and src[k] in " \t\r\n":
                k += 1
            if k < n and src[k] == ":":
                out.append(f'"{src[i:j]}"')
                i = j
                continue
            out.append(src[i:j])
            i = j
            continue
        out.append(ch)
        i += 1

    cleaned = re.sub(r",(\s*[}\]])", r"\1", "".join(out))
    return json.loads(cleaned)


def analyze_history(
    matrix: list[dict[str, Any]],
    track: str,
    ref_year: str,
    min_prob: int,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Filter historical ÖSYM topics by track, curriculum status, and probability."""
    eligible = []
    excluded = []
    for item in matrix:
        if track == "TYT" and item["exam"] != "TYT":
            continue
        if track == "SAY" and not (item["exam"] == "AYT" and item["track"] == "SAY"):
            continue
        if track == "EA" and not (
            item["exam"] == "AYT"
            and (item["track"] == "EA" or item["subject"] in {"AYT Matematik", "AYT Geometri"})
        ):
            continue

        status = item["curriculum2028"] if ref_year == "2028" else item["curriculum2026"]
        total_8y = sum(int(v or 0) for v in item["years"].values())
        enriched = {**item, "total_8y": total_8y, "active_status": status}
        if status == "kaldirildi":
            excluded.append(enriched)
        elif item["probability"] >= min_prob:
            eligible.append(enriched)

    eligible.sort(key=lambda x: (-x["probability"], -x["total_8y"]))
    return eligible, excluded


def build_exam(
    bank: list[dict[str, Any]],
    track: str,
    ref_year: str,
    min_prob: int,
    limit: int,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Select curriculum-compliant, high-probability questions from the bank."""
    selected = []
    rejected = []
    for q in bank:
        if track == "TYT" and q["exam"] != "TYT":
            continue
        if track == "SAY" and not (q["exam"] == "AYT" and q["track"] == "SAY"):
            continue
        if track == "EA" and not (
            q["exam"] == "AYT"
            and (q["track"] == "EA" or q["subject"] in {"AYT Matematik", "AYT Geometri"})
        ):
            continue

        status = q.get("maarif2028", q["curriculumStatus"]) if ref_year == "2028" else q["curriculumStatus"]
        if status == "kaldirildi":
            rejected.append(q)
            continue
        if q["probability"] >= min_prob:
            selected.append({**q, "active_status": status})

    selected.sort(key=lambda x: -x["probability"])
    return selected[:limit], rejected


def render_markdown(
    title: str,
    eligible_topics: list[dict[str, Any]],
    excluded_topics: list[dict[str, Any]],
    questions: list[dict[str, Any]],
    rejected_questions: list[dict[str, Any]],
) -> str:
    """Format full analysis + generated exam + answer key in Markdown."""
    out = [f"# {title}\n"]
    out.append("## 1. Geçmiş YKS (2018–2025) & Müfredat Analizi Özeti\n")
    out.append(f"- **Uygun & Yüksek İhtimalli Konu Sayısı:** {len(eligible_topics)}")
    out.append(f"- **Müfredattan Kaldırıldığı İçin Elenen Konu:** {len(excluded_topics)}")
    out.append(f"- **Müfredat Dışı Olduğu İçin Elenen Soru:** {len(rejected_questions)}\n")

    if excluded_topics:
        out.append("### Elenen Müfredat Dışı Başlıklar")
        for ex in excluded_topics:
            out.append(f"- ~~{ex['subject']} — {ex['topic']}~~ ({ex['curriculumNote']})")
        out.append("")

    out.append("### En Yüksek İhtimalli Konular (Top 10)")
    for t in eligible_topics[:10]:
        out.append(
            f"- **{t['exam']} {t['subject']} — {t['topic']}**: "
            f"8 yıllık toplam **{t['total_8y']}** soru | Çıkma İhtimali **%{t['probability']}** | Durum: `{t['active_status']}`"
        )
    out.append("\n---\n## 2. Sana Özel Yüksek İhtimalli Deneme Soruları\n")

    for i, q in enumerate(questions, 1):
        out.append(f"### Soru {i}. [{q['exam']} • {q['subject']}] {q['topic']} (%{q['probability']})")
        out.append(q["stem"] + "\n")
        for idx, opt in enumerate(q["options"]):
            out.append(f"- **{LETTERS[idx]})** {opt}")
        out.append("")

    out.append("---\n## 3. Cevap Anahtarı ve Çözümler\n")
    for i, q in enumerate(questions, 1):
        out.append(f"- **Soru {i} ({LETTERS[q['correct']]})**: {q['solution']}")

    return "\n".join(out) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description="YKS Geçmiş Soru Analizörü & Deneme Üreticisi")
    parser.add_argument("--track", choices=["TYT", "SAY", "EA", "MIX"], default="MIX", help="Sınav alanı")
    parser.add_argument("--year", choices=["2026", "2028"], default="2026", help="Müfredat referans yılı")
    parser.add_argument("--min-prob", type=int, default=85, help="Minimum çıkma ihtimali (0-100)")
    parser.add_argument("--limit", type=int, default=20, help="Üretilecek maksimum soru sayısı")
    parser.add_argument("--out", type=Path, default=None, help="Çıktı Markdown dosya yolu")
    args = parser.parse_args()

    matrix = _extract_js_array(MATRIX_JS, "YKS_CURRICULUM_MATRIX")
    bank: list[dict[str, Any]] = []
    for bf in BANK_FILES:
        if bf.exists():
            bank.extend(_extract_js_array(bf, "YKS_QUESTIONS_BANK"))

    eligible_topics, excluded_topics = analyze_history(matrix, args.track, args.year, args.min_prob)
    questions, rejected_questions = build_exam(bank, args.track, args.year, args.min_prob, args.limit)

    title = f"YKS {args.track} Yüksek İhtimalli & {args.year} Müfredat Onaylı Deneme ({len(questions)} Soru)"
    md = render_markdown(title, eligible_topics, excluded_topics, questions, rejected_questions)

    if args.out:
        args.out.write_text(md, encoding="utf-8")
        print(f"Deneme kaydedildi: {args.out}")
    else:
        print(md)


if __name__ == "__main__":
    main()
