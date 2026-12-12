#!/usr/bin/env python3
"""Pull the Indie Interstate RSS feed and save it as data/substack.json.

Each post's cover photo is also downloaded into images/substack/, so the
site shows its own copy of the photo instead of loading it from Substack.

Run by .github/workflows/update-substack.yml on a schedule, so the
Indie Interstate page always lists the newest posts. Standard library only.
"""
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from pathlib import Path

FEED_URL = "https://indieinterstate.substack.com/feed"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "substack.json"
IMG_DIR = ROOT / "images" / "substack"
UA = {"User-Agent": "Mozilla/5.0 (portfolio feed updater)"}
NS = {"content": "http://purl.org/rss/1.0/modules/content/",
      "dc": "http://purl.org/dc/elements/1.1/"}


def clean(text, limit=220):
    text = html.unescape(re.sub(r"<[^>]+>", " ", text or ""))
    text = re.sub(r"\s+", " ", text).strip()
    return text if len(text) <= limit else text[:limit].rsplit(" ", 1)[0] + "…"


def save_photo(url, link):
    """Download a post's photo once; return its path on the site, or the original URL if that fails."""
    if not url:
        return ""
    slug = re.sub(r"[^a-z0-9-]", "", link.rstrip("/").split("/")[-1].split("?")[0].lower())[:80] or "post"
    ext = ".png" if url.lower().split("?")[0].endswith(".png") else ".jpg"
    dest = IMG_DIR / (slug + ext)
    if not dest.exists():
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                data = r.read()
            IMG_DIR.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
        except Exception as e:
            print(f"Could not download photo for {link}: {e}")
            return url
    return dest.relative_to(ROOT).as_posix()


def main():
    req = urllib.request.Request(FEED_URL, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        root = ET.fromstring(r.read())

    posts = []
    for item in root.iter("item"):
        enclosure = item.find("enclosure")
        image = enclosure.get("url") if enclosure is not None else ""
        if not image:
            m = re.search(r'<img[^>]+src="([^"]+)"', item.findtext("content:encoded", "", NS))
            image = m.group(1) if m else ""
        pub = item.findtext("pubDate", "")
        try:
            iso = parsedate_to_datetime(pub).isoformat()
        except Exception:
            iso = pub
        link = item.findtext("link", "").strip()
        posts.append({
            "title": html.unescape(item.findtext("title", "").strip()),
            "link": link,
            "date": iso,
            "summary": clean(item.findtext("description", "")),
            "image": save_photo(image, link),
            "image_source": image,
        })

    if not posts:
        sys.exit("Feed returned no posts; keeping the existing file.")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps({"source": FEED_URL, "posts": posts}, indent=2, ensure_ascii=False) + "\n")
    print(f"Saved {len(posts)} posts to {OUT}")


if __name__ == "__main__":
    main()
