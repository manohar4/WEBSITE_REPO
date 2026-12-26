"""Resolve uncertain CSV attachment matches using their exported file URLs."""
import concurrent.futures
import hashlib
import json
import mimetypes
import urllib.request
from pathlib import Path

root = Path(__file__).resolve().parent.parent / "migration-data"
prepared = root / "prepared"
records = json.loads((prepared / "records.json").read_text())
media = root / "media"
assets = prepared / "assets"
assets.mkdir(exist_ok=True)

def file_hash(path):
    h = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

by_hash = {}
for path in media.rglob("*"):
    if path.is_file():
        by_hash.setdefault(file_hash(path), path)

def resolve(ref):
    try:
        with urllib.request.urlopen(ref["source_url"], timeout=30) as response:
            content_type = response.headers.get_content_type()
            if not (content_type.startswith("image/") or content_type in
                    ("application/json", "text/plain", "application/octet-stream")):
                return None
            data = response.read(30 * 1024 * 1024 + 1)
            if len(data) > 30 * 1024 * 1024:
                return None
        digest = hashlib.sha256(data).hexdigest()
        if digest in by_hash:
            return str(by_hash[digest].relative_to(root))
        extension = mimetypes.guess_extension(content_type) or Path(ref["filename"]).suffix or ".bin"
        path = assets / (digest + extension)
        path.write_bytes(data)
        return str(path.relative_to(root))
    except Exception:
        return None

unresolved = []
for row in records:
    for column, value in row["fields"].items():
        if isinstance(value, list):
            for ref in value:
                if isinstance(ref, dict) and "source_url" in ref and "local_path" not in ref:
                    unresolved.append((row, column, ref))

remaining = []
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    for (row, column, ref), path in zip(unresolved, pool.map(resolve, [x[2] for x in unresolved])):
        if path:
            ref["local_path"] = path
        else:
            remaining.append({"table": row["table_name"], "row": row["row_number"],
                              "column": column, "filename": ref["filename"]})

(prepared / "records.json").write_text(json.dumps(records, indent=2, ensure_ascii=False))
(prepared / "unresolved.json").write_text(json.dumps(remaining, indent=2, ensure_ascii=False))
print(f"Resolved {len(unresolved) - len(remaining)} of {len(unresolved)} uncertain references.")
print(f"{len(remaining)} remain unresolved.")
