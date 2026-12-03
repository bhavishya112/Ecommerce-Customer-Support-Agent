import argparse
import json
import os
import re
import traceback

from playwright.sync_api import sync_playwright

AUTH_FILE = "auth.json"
DESKTOP_VIEWPORT = {"width": 1280, "height": 720}
MOBILE_DEVICE = "Pixel 7"

# One JS function for both views. `view` is passed in from Python.
PARSE_JS = """({ view, url }) => {
    const parseNode = (element) => {
        if (!element) return null;

        const rect = element.getBoundingClientRect();

        // Readable position
        const x = rect.left + window.scrollX;
        const y = rect.top + window.scrollY;
        const pageWidth = document.documentElement.scrollWidth;
        const pageHeight = document.documentElement.scrollHeight;

        let horiz;
        if (x < pageWidth / 3) horiz = "left";
        else if (x < (2 * pageWidth) / 3) horiz = "center";
        else horiz = "right";

        let vert;
        if (y < pageHeight / 3) vert = "top";
        else if (y < (2 * pageHeight) / 3) vert = "middle";
        else vert = "bottom";

        const nodeData = {
            view: view,
            url: url,
            tagName: element.tagName.toLowerCase(),
            id: element.id || null,
            className: element.className || null,
            role: element.getAttribute('role') || null,
            text: (element.innerText || "").trim(),
            position: vert + "-" + horiz,
            size: {
                width: Math.round((rect.width / 100) * 2.54),
                height: Math.round((rect.height / 100) * 2.54)
            },
            visible: !!(element.offsetParent !== null && rect.width > 0 && rect.height > 0),
            color: getComputedStyle(element).color,
            children: []
        };

        for (const child of element.children) {
            const childTree = parseNode(child);
            if (childTree) nodeData.children.push(childTree);
        }
        return nodeData;
    };

    return parseNode(document.body);
}"""


def is_logged_in(page) -> bool:
    """Layout-independent login check (works for desktop AND mobile).

    1. If we were bounced to the sign-in page, we're logged out.
    2. Otherwise look for Amazon's auth cookies. The name varies by region:
       at-main (US), at-acbin (India), at-acbuk (UK), sess-at-main, ...
    """
    if "/ap/signin" in page.url:
        return False

    names = {c["name"] for c in page.context.cookies()}
    return any(re.match(r"^(sess-)?at-", n) for n in names)


def scrape_view(browser, url: str, view: str, context_kwargs: dict) -> dict:
    ctx = browser.new_context(storage_state=AUTH_FILE, **context_kwargs)
    try:
        page = ctx.new_page()
        page.goto(url, wait_until="domcontentloaded", timeout=60000)

        if not is_logged_in(page):
            raise RuntimeError("Not logged in. Re-run setup_browser.py")

        # Let the UI finish rendering
        page.wait_for_timeout(3000)

        # Sanity check: confirm the site really sees this as the right device
        print(
            f"[{view}] width={page.evaluate('window.innerWidth')} "
            f"uaMobile={page.evaluate('navigator.userAgentData && navigator.userAgentData.mobile')} "
            f"url={page.url}"
        )
        print(f"[{view}] UA: {page.evaluate('navigator.userAgent')}")

        return page.evaluate(PARSE_JS, {"view": view, "url": page.url})
    finally:
        ctx.close()


def extract_ui_tree(url: str) -> dict:
    """Extracts the DOM tree as seen from desktop and mobile (real mobile site)."""
    result = {"desktop": {}, "mobile": {}}

    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=False,
            channel="chrome",
            ignore_default_args=["--enable-automation"],
            args=["--disable-blink-features=AutomationControlled"],
        )
        try:
            views = {
                "desktop": {"viewport": DESKTOP_VIEWPORT},
                # Device profile = mobile UA + viewport + touch + is_mobile + DPR
                "mobile": dict(p.devices[MOBILE_DEVICE]),
            }

            for view, kwargs in views.items():
                try:
                    result[view] = scrape_view(browser, url, view, kwargs)
                except Exception:
                    # Don't let one view kill the other
                    print(f"[{view}] failed:")
                    traceback.print_exc()
        finally:
            browser.close()

    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Scrape a website's UI DOM tree to JSON, for both desktop and mobile"
    )
    parser.add_argument("name", help="name of the webpage (used as output filename)")
    parser.add_argument("url", help="url of the webpage")
    args = parser.parse_args()

    tree = extract_ui_tree(args.url)

    os.makedirs("data/website_snapshots", exist_ok=True)
    out_path = f"data/website_snapshots/{args.name}.json"
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(tree, f, indent=4, ensure_ascii=False)

    print(f"✅ success\nresult : {out_path} is ready...")