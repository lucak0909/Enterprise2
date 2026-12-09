"""Screenshots a page at desktop and phone width, and reports console errors and sideways scroll.

    python scripts/check-page.py /mnc/ethics            the whole page
    python scripts/check-page.py /mnc/ethics .my-game   only that element

Needs the site running (npm run dev) and: pip install playwright
It uses your installed Chrome, or run: python -m playwright install chromium
In Git Bash on Windows, first run: export MSYS_NO_PATHCONV=1
Pictures go in a temp folder, printed at the end. Set SITE for a port other than 3000.
"""
import os
import sys
import tempfile

from playwright.sync_api import Error, sync_playwright

if len(sys.argv) < 2 or not sys.argv[1].startswith("/"):
    sys.exit(__doc__)
path, selector = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None
site = os.environ.get("SITE", "http://localhost:3000")
out = tempfile.mkdtemp(prefix="check-page-")

with sync_playwright() as p:
    try:
        browser = p.chromium.launch(channel="chrome")
    except Error:
        browser = p.chromium.launch()
    for width in (1366, 390):
        page = browser.new_page(viewport={"width": width, "height": 900})
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        status = page.goto(site + path, wait_until="networkidle", timeout=90000).status
        page.wait_for_timeout(1500)
        file = os.path.join(out, f"{width}.png")
        if selector:
            page.locator(selector).first.screenshot(path=file)
        else:
            page.screenshot(path=file, full_page=True)
        sideways = page.evaluate("document.documentElement.scrollWidth - innerWidth")
        print(f"{width}px: status {status}, sideways scroll {max(0, sideways)}px, errors {errors[:5]}\n  {file}")
        page.close()
    browser.close()
