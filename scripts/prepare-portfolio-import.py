"""Match Airtable CSV attachment references to downloaded portfolio files."""
import csv
import hashlib
import json
import re
import unicodedata
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "migration-data"
MEDIA = ROOT / "media"
OUT = ROOT / "prepared"
OUT.mkdir(exist_ok=True)
REFERENCE = re.compile(r"(.*?)\s+\((https?://[^\s)]+)\)(?:,\s*|$)", re.S)


def normalize(value):
    return unicodedata.normalize("NFC", value).strip().casefold()


def without_download_suffix(name):
    p = Path(name)
    return normalize(re.sub(r"\s+\(\d+\)$", "", p.stem) + p.suffix)


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


files = [p for p in MEDIA.rglob("*") if p.is_file() and p.suffix.lower() != ".csv"]
exact = defaultdict(list)
relaxed = defaultdict(list)
stems = defaultdict(list)
for path in files:
    exact[normalize(path.name)].append(path)
    relaxed[without_download_suffix(path.name)].append(path)
    stems[normalize(re.sub(r"\s+\(\d+\)$", "", path.stem))].append(path)

issues = []
records = []
url_matches = {}
pending = []
for csv_path in sorted((ROOT / "csv").glob("*.csv")):
    table = re.sub(r"-Grid view$", "", csv_path.stem, flags=re.I)
    with csv_path.open(encoding="utf-8-sig", newline="") as handle:
        for row_number, row in enumerate(csv.DictReader(handle), start=1):
            fields = {}
            for column, value in row.items():
                if not value:
                    continue
                refs = REFERENCE.findall(value)
                if not refs:
                    fields[column] = value
                    continue
                attachments = []
                for name, url in refs:
                    name = name.strip()
                    candidates = list(dict.fromkeys(
                        exact.get(normalize(name), []) +
                        relaxed.get(normalize(name), []) +
                        stems.get(normalize(name), [])
                    ))
                    in_column = [p for p in candidates if normalize(str(p.parent.relative_to(MEDIA))) ==
                                 normalize(table + "/" + column)]
                    in_table = [p for p in candidates if normalize(str(p.relative_to(MEDIA)).split("/")[0]) == normalize(table)]
                    candidates = in_column or in_table or candidates
                    entry = {"filename": name, "source_url": url}
                    attachments.append(entry)
                    pending.append((table, row_number, column, entry, candidates))
                fields[column] = attachments
            records.append({"table_name": table, "row_number": row_number, "fields": fields})

for table, row_number, column, entry, candidates in pending:
    url = entry["source_url"]
    if url in url_matches:
        entry["local_path"] = url_matches[url]
        continue
    if len(candidates) > 1 and len({digest(p) for p in candidates}) == 1:
        candidates = candidates[:1]
    if len(candidates) == 1:
        local = str(candidates[0].relative_to(ROOT))
        entry["local_path"] = local
        url_matches[url] = local
    else:
        issues.append({"table": table, "row": row_number, "column": column,
                       "filename": entry["filename"],
                       "candidates": [str(p.relative_to(ROOT)) for p in candidates]})

(OUT / "records.json").write_text(json.dumps(records, indent=2, ensure_ascii=False))
(OUT / "review.json").write_text(json.dumps(issues, indent=2, ensure_ascii=False))
print(f"Prepared {len(records)} rows, {len(pending)} attachment references.")
print(f"{len(issues)} references need review. See migration-data/prepared/review.json")
