import hashlib
import json
import re
import urllib.parse
import urllib.request
from collections import defaultdict
from pathlib import Path

root = Path(__file__).resolve().parent.parent / "migration-data"
media = root / "media"
prepared = root / "prepared"
assets = prepared / "assets"
assets.mkdir(exist_ok=True)
by_name = defaultdict(list)
by_hash = {}
for p in media.rglob("*"):
    if p.is_file():
        by_name[p.name.lower()].append(p)
        by_hash[hashlib.sha256(p.read_bytes()).hexdigest()] = p

links = {}
missing = []
for p in media.rglob("*.json"):
    for link in re.findall(r'https?://[^\s"\'<>]+', p.read_text()):
        if not re.search(r"airtableusercontent\.com|dl\.airtable\.com", link):
            continue
        if link in links:
            continue
        name = urllib.parse.unquote(urllib.parse.urlparse(link).path.split("/")[-1])
        choices = by_name.get(name.lower(), [])
        hashes = {hashlib.sha256(c.read_bytes()).hexdigest() for c in choices}
        if len(hashes) == 1:
            target = choices[0]
        elif name.lower().endswith((".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp")):
            try:
                with urllib.request.urlopen(link, timeout=30) as response:
                    data = response.read(30 * 1024 * 1024 + 1)
                if len(data) > 30 * 1024 * 1024:
                    raise ValueError("Image too large")
                digest = hashlib.sha256(data).hexdigest()
                target = by_hash.get(digest)
                if not target:
                    target = assets / (digest + Path(name).suffix)
                    target.write_bytes(data)
            except Exception:
                missing.append(name)
                continue
        else:
            missing.append(name)
            continue
        links[link] = str(target.relative_to(root))
(prepared / "embedded-links.json").write_text(json.dumps(links, indent=2))
print(f"Resolved {len(links)} embedded links; {len(missing)} remain: {missing[:10]}")
