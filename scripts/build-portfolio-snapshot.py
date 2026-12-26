"""Build a website snapshot from the matched portfolio exports."""
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import quote

root = Path(__file__).resolve().parent.parent
data = root / "migration-data"
prepared = data / "prepared"
records = json.loads((prepared / "records.json").read_text())
embedded = json.loads((prepared / "embedded-links.json").read_text())
destination = root / "public/portfolio-media"
destination.mkdir(parents=True, exist_ok=True)
paths = {}

def write_asset(relative, content=None):
    if relative in paths:
        return paths[relative]
    source = data / relative
    content = source.read_bytes() if content is None else content
    name = hashlib.sha256(content).hexdigest() + source.suffix.lower()
    (destination / name).write_bytes(content)
    paths[relative] = "/portfolio-media/" + name
    return paths[relative]

references = [ref for row in records for value in row["fields"].values()
              if isinstance(value, list) for ref in value
              if isinstance(ref, dict) and "local_path" in ref]
all_files = {ref["local_path"] for ref in references} | set(embedded.values())
for file in sorted(all_files):
    if not file.lower().endswith(".json"):
        write_asset(file)

links = {url: paths[file] for url, file in embedded.items() if file in paths}
for ref in references:
    if ref["local_path"] in paths:
        links[ref["source_url"]] = paths[ref["local_path"]]

def rewrite(value):
    if isinstance(value, list):
        return [rewrite(item) for item in value]
    if isinstance(value, dict):
        return {key: rewrite(item) for key, item in value.items()}
    if isinstance(value, str):
        for old, new in links.items():
            value = value.replace(old, new).replace(quote(old, safe=""), quote(new, safe=""))
    return value

for file in sorted(all_files):
    if file.lower().endswith(".json"):
        parsed = json.loads((data / file).read_text())
        write_asset(file, json.dumps(rewrite(parsed), ensure_ascii=False).encode())
for ref in references:
    links[ref["source_url"]] = paths[ref["local_path"]]

output = []
for row in records:
    fields = {}
    for key, value in row["fields"].items():
        if isinstance(value, list):
            fields[key] = [{"filename": ref["filename"], "url": paths[ref["local_path"]]}
                           for ref in value if isinstance(ref, dict) and "local_path" in ref]
        else:
            fields[key] = rewrite(value)
    output.append({"table_name": row["table_name"],
                   "id": f'{row["table_name"]}:csv-{row["row_number"]}', "fields": fields})
target = root / "src/data/portfolio-snapshot.json"
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(json.dumps(output, ensure_ascii=False, indent=2))
print(f"Built snapshot with {len(output)} records and {len(paths)} assets.")
