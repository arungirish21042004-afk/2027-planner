"""
Local-only Playwright Bridge for Komorebi (Momo Pet Guide).
Binds strictly to 127.0.0.1:8765 — no API keys, no passwords stored.
Uses persistent Chrome/Chromium profile at ./pw_profile.
"""

import json
import re
import time
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

BASE_DIR = Path(__file__).resolve().parent
PROFILE_DIR = BASE_DIR / "pw_profile"
RAW_LOG_FILE = BASE_DIR / "raw_notebook_logs.jsonl"
HOST = "127.0.0.1"
PORT = 8765


def log_raw(reason: str, raw_text: str) -> None:
    try:
        entry = {
            "ts": datetime.now().isoformat(),
            "reason": reason,
            "raw": raw_text[:4000],
        }
        with RAW_LOG_FILE.open("a", encoding="utf-8") as f:
            f.write(json.dumps(entry, ensure_ascii=False) + "\n")
    except Exception:
        pass


def extract_sticky_blocks(raw_text: str) -> list[str]:
    matches = re.findall(
        r"===STICKY_NOTE===([\s\S]*?)===END_STICKY_NOTE===",
        raw_text,
        flags=re.IGNORECASE,
    )
    cleaned = []
    for m in matches:
        lines = [line.strip() for line in m.strip().splitlines() if line.strip()]
        if lines:
            cleaned.append("\n".join(lines[:5]))
    return cleaned[:7]


def run_notebook_automation(notebook_url: str, prompt: str) -> dict:
    PROFILE_DIR.mkdir(parents=True, exist_ok=True)
    parsed = urlparse(notebook_url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        return {"status": "paused_ui_changed", "message": "Invalid NotebookLM URL."}

    with sync_playwright() as p:
        try:
            context = p.chromium.launch_persistent_context(
                user_data_dir=str(PROFILE_DIR),
                channel="chrome",
                headless=False,
                args=["--disable-blink-features=AutomationControlled"],
            )
        except Exception:
            context = p.chromium.launch_persistent_context(
                user_data_dir=str(PROFILE_DIR),
                headless=False,
            )

        page = context.pages[0] if context.pages else context.new_page()
        page.set_default_timeout(20000)

        try:
            page.goto(notebook_url, wait_until="domcontentloaded")
            page.wait_for_timeout(2500)

            # 1. Auth / Login Guard
            current_url = page.url.lower()
            body_text = (page.locator("body").inner_text(timeout=5000) or "").lower()
            if (
                "accounts.google.com" in current_url
                or "choose an account" in body_text
                or ("sign in" in body_text and "notebooklm" not in current_url)
            ):
                log_raw("paused_auth", f"URL={page.url}\n{body_text[:1000]}")
                return {
                    "status": "paused_auth",
                    "message": "Google sign-in required. Sign in inside the opened Chrome window, then click Run Weekly Automation again.",
                }

            # 2. Selector Guard for NotebookLM Chat Box
            selectors = [
                'textarea[aria-label*="Ask" i]',
                'textarea[placeholder*="Start typing" i]',
                'textarea[placeholder*="Ask" i]',
                "textarea",
            ]
            chat_box = None
            for sel in selectors:
                loc = page.locator(sel).first
                try:
                    if loc.count() > 0 and loc.is_visible():
                        chat_box = loc
                        break
                except Exception:
                    continue

            if chat_box is None:
                log_raw("paused_ui_changed", body_text[:1500])
                return {
                    "status": "paused_ui_changed",
                    "message": "NotebookLM chat input not found (UI may have changed or still loading). Paused safely.",
                }

            # Count existing response blocks before sending
            resp_sel = ".message-text-content, .to-user-container, [data-message-author='assistant'], model-response, .chat-message"
            before_count = page.locator(resp_sel).count()

            # 3. Send Weekly Prompt
            chat_box.click()
            chat_box.fill(prompt)
            page.wait_for_timeout(300)
            chat_box.press("Enter")

            # 4. Wait for completion (stabilized response text)
            deadline = time.time() + 75
            last_text = ""
            stable_ticks = 0

            while time.time() < deadline:
                page.wait_for_timeout(1500)
                blocks = page.locator(resp_sel)
                count = blocks.count()
                if count > before_count:
                    candidate = blocks.nth(count - 1).inner_text().strip()
                else:
                    candidate = (page.locator("main").inner_text() or "").strip()

                if "===END_STICKY_NOTE===" in candidate and candidate == last_text:
                    stable_ticks += 1
                    if stable_ticks >= 2:
                        break
                elif candidate and candidate == last_text and len(candidate) > 80:
                    stable_ticks += 1
                    if stable_ticks >= 3:
                        break
                else:
                    stable_ticks = 0
                last_text = candidate

            notes = extract_sticky_blocks(last_text)
            if not notes:
                log_raw("malformed", last_text)
                return {
                    "status": "paused_malformed",
                    "message": "Could not find ===STICKY_NOTE=== blocks in NotebookLM reply. Raw output logged safely.",
                    "rawText": last_text[:1200],
                }

            return {
                "status": "ok",
                "notes": notes,
                "rawText": last_text[:2000],
            }
        finally:
            context.close()


class BridgeHandler(BaseHTTPRequestHandler):
    def _send_json(self, code: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:
        self._send_json(200, {"ok": True})

    def do_GET(self) -> None:
        if self.path == "/health":
            self._send_json(200, {"ok": True, "mode": "playwright-bridge", "profile": str(PROFILE_DIR)})
        else:
            self._send_json(404, {"error": "Not found"})

    def do_POST(self) -> None:
        if self.path != "/run-weekly":
            self._send_json(404, {"error": "Not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            data = json.loads(self.rfile.read(length).decode("utf-8"))
            url = data.get("notebookUrl", "")
            prompt = data.get("prompt", "")
            if not url or not prompt:
                self._send_json(400, {"status": "error", "message": "Missing notebookUrl or prompt."})
                return
            result = run_notebook_automation(url, prompt)
            self._send_json(200, result)
        except Exception as exc:
            log_raw("server_exception", str(exc))
            self._send_json(500, {"status": "error", "message": str(exc)})


if __name__ == "__main__":
    print(f"Komorebi Playwright Bridge listening on http://{HOST}:{PORT} (Profile: {PROFILE_DIR})")
    server = ThreadingHTTPServer((HOST, PORT), BridgeHandler)
    server.serve_forever()
