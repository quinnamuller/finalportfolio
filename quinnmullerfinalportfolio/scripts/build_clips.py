#!/usr/bin/env python3
"""Turn data/clips.csv (Quinn's clips spreadsheet) into data/clips.json for the site.

For every story it visits the link and reads the page's own headline, subhead
(dek), photo and publish date. If a page can't be reached, the title from the
spreadsheet is used instead, so nothing is ever dropped.

Spreadsheet columns: Type, Title, Publication, Link
  Type  – comma-separated tags, e.g. "Written, Data, Graphics" or "Edited"
Optional extra columns, used when present: Subhead, Date, Image

If the repo variable CLIPS_CSV_URL is set (for example a Google Sheet published
as CSV), the spreadsheet is downloaded from there first.

Run by .github/workflows/update-clips.yml. Standard library only.
"""
import csv
import html
import io
import json
import os
import re
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = ROOT / "data" / "clips.csv"
OUT = ROOT / "data" / "clips.json"
LOCAL_IMG = ROOT / "images" / "clips"
UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}


def slug(link):
    parts = [p for p in link.split("?")[0].rstrip("/").split("/") if p]
    s = parts[-1] if parts else "story"
    if s.startswith("article_") and len(parts) > 1:
        s = parts[-2]
    s = re.sub(r"\.html?$", "", s)
    return re.sub(r"[^a-z0-9-]", "", s.lower())[:80] or "story"


def meta(page, *names):
    for name in names:
        for pat in (
            rf'<meta[^>]+(?:property|name)=["\']{re.escape(name)}["\'][^>]*content=["\']([^"\']*)["\']',
            rf'<meta[^>]+content=["\']([^"\']*)["\'][^>]*(?:property|name)=["\']{re.escape(name)}["\']',
        ):
            m = re.search(pat, page, re.I)
            if m and m.group(1).strip():
                return html.unescape(m.group(1)).strip()
    return ""


def clean_title(title, site):
    # "Headline | Site Name" / "Headline - Site Name" → "Headline"
    for sep in (" | ", " – ", " — ", " - "):
        if sep in title:
            head, tail = title.rsplit(sep, 1)
            if not site or tail.strip().lower() in site.lower() or site.lower() in tail.strip().lower() or len(tail) < 40:
                return head.strip()
    return title.strip()


def looks_like_logo(url):
    return bool(re.search(r"logo|favicon|default|placeholder", url, re.I))


def fetch_page(link):
    req = urllib.request.Request(link, headers=UA)
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read(1_500_000).decode("utf-8", "replace")


def drive_image(url):
    """Turn a Google Drive share link into a direct image link; leave other links alone."""
    m = re.search(r"drive\.google\.com/(?:file/d/|open\?id=|uc\?id=)([A-Za-z0-9_-]+)", url or "")
    return f"https://drive.google.com/thumbnail?id={m.group(1)}&sz=w1600" if m else (url or "")


def date_from_url(link):
    m = re.search(r"/(20\d\d)/(\d\d)/(\d\d)/", link)
    return f"{m.group(1)}-{m.group(2)}-{m.group(3)}" if m else ""


def load_rows():
    url = os.environ.get("CLIPS_CSV_URL", "").strip()
    if url:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
            text = r.read().decode("utf-8-sig")
        CSV_PATH.write_text(text)
    else:
        text = CSV_PATH.read_text(encoding="utf-8-sig")
    return list(csv.DictReader(io.StringIO(text)))


def main():
    previous = {}
    if OUT.exists():
        try:
            previous = {c["link"]: c for c in json.loads(OUT.read_text())["clips"]}
        except Exception:
            pass

    rows = load_rows()
    clips, seen, skipped = [], set(), []
    for row in rows:
        row = {(k or "").strip().lower(): (v or "").strip() for k, v in row.items()}
        link, title = row.get("link", ""), row.get("title", "")
        if not link or not title:
            continue
        if not link.startswith(("http://", "https://")):
            skipped.append(title)          # e.g. file:/// links to PDFs on a laptop
            continue
        if link in seen:
            continue                       # duplicate row
        seen.add(link)

        tags = [t.strip().title() for t in re.split(r"[,/;]", row.get("type", "")) if t.strip()]
        pub = row.get("publication", "")
        clip = {
            "title": title, "subhead": row.get("subhead", ""), "publication": pub, "link": link,
            "tags": tags, "date": row.get("date", "") or date_from_url(link), "image": drive_image(row.get("image", "")),
            "collection": title.lower() in ("all articles", "all stories"),
        }
        if clip["collection"]:
            clip["title"] = f"All my articles for {pub}" if pub else "All my articles"

        # Reuse what we already looked up for this link, unless the page wasn't reachable last time.
        old = previous.get(link)
        if old and old.get("fetched"):
            for k in ("subhead", "image", "date"):
                clip[k] = clip[k] or old.get(k, "")
            if not clip["collection"] and old.get("page_title"):
                clip["title"] = old["page_title"]
            clip["page_title"], clip["fetched"] = old.get("page_title", ""), True
        elif not clip["collection"]:
            try:
                page = fetch_page(link)
                site = meta(page, "og:site_name")
                page_title = clean_title(meta(page, "og:title", "twitter:title") or
                                         html.unescape((re.search(r"<title>(.*?)</title>", page, re.S | re.I) or [None, ""])[1]), site)
                dek = meta(page, "og:description", "description", "twitter:description")
                img = meta(page, "og:image", "twitter:image")
                published = meta(page, "article:published_time", "datePublished", "pubdate")
                if not published:
                    m = re.search(r'"datePublished"\s*:\s*"([^"]+)"', page)
                    published = m.group(1) if m else ""
                if page_title:
                    clip["title"] = clip["page_title"] = page_title
                clip["subhead"] = clip["subhead"] or dek
                if img and not looks_like_logo(img):
                    clip["image"] = clip["image"] or img
                if published and not clip["date"]:
                    clip["date"] = published[:10]
                clip["fetched"] = True
                print(f"✓ {clip['title'][:70]}")
            except Exception as e:
                print(f"… couldn't read {link} ({e}); using the spreadsheet title")

        # Photo from the spreadsheet's Image column wins; then a photo saved in
        # images/clips/<slug>.jpg; then the photo found on the story's page.
        sheet_img = drive_image(row.get("image", ""))
        local = LOCAL_IMG / f"{slug(link)}.jpg"
        if sheet_img:
            clip["image"] = sheet_img
        elif local.exists():
            clip["image"] = local.relative_to(ROOT).as_posix()

        clips.append(clip)

    OUT.write_text(json.dumps({"updated": datetime.utcnow().strftime("%Y-%m-%d"), "clips": clips}, indent=2, ensure_ascii=False) + "\n")
    print(f"Saved {len(clips)} clips to {OUT}")
    if skipped:
        print("Skipped (link isn't a web address):", "; ".join(skipped))


if __name__ == "__main__":
    main()
