"""Generate the Firebase copy using the Cloudflare gallery files."""
from pathlib import Path
import re

root = Path(__file__).resolve().parent
source = root / "public"
output = root / "firebase-site"
resume = "Belden-Low-Resume.pdf"
for file in source.rglob("*"):
    if not file.is_file():
        continue
    path = file.relative_to(source)
    gallery = path.parts[0] == "design"
    if gallery and "previews" not in path.parts and file.suffix in {".webp", ".png", ".jpg", ".mp4"}:
        continue
    data = file.read_bytes()
    if file.suffix == ".html":
        if gallery:
            prefix = "https://beldenlow.pages.dev/" + path.parent.as_posix() + "/"
            data = re.sub(rb'(<a class="tile[^"]*" href=")(?!https?://)', lambda m: m[1] + prefix.encode(), data)
        elif (source / resume).exists():
            data = data.replace(b'href="https://beldenlow.web.app/Belden-Low-Resume.pdf"', b'download href="Belden-Low-Resume.pdf"')
        data = data.replace(b"https://beldenlow.pages.dev/share.jpg", b"https://beldenlow.web.app/share.jpg")
    target = output / path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
