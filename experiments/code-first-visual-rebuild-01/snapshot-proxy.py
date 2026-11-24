#!/usr/bin/env python3
"""Read-only CORS bridge for the code-first visual preview.

The Studio loopback on 127.0.0.1:4173 stores one World Director snapshot and
does not send Access-Control-Allow-Origin. The preview is served from port
4183, so a browser cannot read that snapshot directly. This process is a
separate GET bridge on 127.0.0.1:4184.

It forwards only the `after` query key. It never sends role=overlay, never
sets audio=1, and never POSTs. Editing loopback_server.py would touch the
verified demo, so this file stays outside public/ and server/.
"""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "127.0.0.1"
PORT = 4184
UPSTREAM = "http://127.0.0.1:4173/loopback/v1/snapshot"
ALLOWED_ORIGIN = "http://127.0.0.1:4183"


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        return

    def _cors(self):
        origin = self.headers.get("Origin")
        if origin and origin != ALLOWED_ORIGIN:
            return False
        allow = origin or ALLOWED_ORIGIN
        self.send_header("Access-Control-Allow-Origin", allow)
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Accept")
        self.send_header("Vary", "Origin")
        self.send_header("Cache-Control", "no-store")
        return True

    def _json(self, status, payload, extra=None):
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        if not self._cors():
            self.send_error(403)
            return
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        if extra:
            for key, value in extra.items():
                self.send_header(key, value)
        self.end_headers()
        self.wfile.write(raw)

    def do_OPTIONS(self):
        self.send_response(204)
        if not self._cors():
            self.send_error(403)
            return
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path not in ("/loopback/v1/snapshot", "/health"):
            self._json(404, {"ok": False, "error": "not found"})
            return
        if path == "/health":
            self._json(200, {"ok": True, "role": "read-only-snapshot-proxy"})
            return
        query = self.path.split("?", 1)[1] if "?" in self.path else ""
        after = "0"
        for part in query.split("&"):
            if part.startswith("after="):
                raw = part.split("=", 1)[1]
                if raw.isdigit():
                    after = raw
        url = f"{UPSTREAM}?after={after}"
        try:
            with urllib.request.urlopen(url, timeout=4.5) as response:
                body = response.read()
        except (urllib.error.URLError, TimeoutError) as error:
            self._json(502, {"ok": False, "error": "snapshot upstream unavailable", "detail": str(error)})
            return
        self.send_response(200)
        if not self._cors():
            self.send_error(403)
            return
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def main():
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    server.serve_forever()


if __name__ == "__main__":
    main()
