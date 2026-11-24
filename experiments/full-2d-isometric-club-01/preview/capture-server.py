"""Loopback-only evidence receiver for the isolated 2D preview."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[3]
EVIDENCE = Path(__file__).resolve().parent / "evidence"
ALLOWED = {
    "no-chill-club-runtime-360x640.png",
    "no-chill-club-runtime-1080x1920.png",
    "full-2d-isometric-club-01-final-viewer-bar.webm",
    "full-2d-isometric-club-01-final-motion-trace.json",
    "full-2d-isometric-club-01-master-runtime-comparison.png",
}
MAX_BYTES = 24 * 1024 * 1024


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        parsed = urlsplit(path)
        relative = unquote(parsed.path).lstrip("/")
        return str((ROOT / relative).resolve())

    def do_POST(self):
        path = unquote(urlsplit(self.path).path)
        prefix = "/__capture__/"
        filename = path[len(prefix):] if path.startswith(prefix) else ""
        if filename not in ALLOWED or Path(filename).name != filename:
            self.send_error(404, "Capture name is not allowed")
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_error(400, "Invalid Content-Length")
            return
        if size <= 0 or size > MAX_BYTES:
            self.send_error(413, "Capture size is outside the allowed range")
            return
        data = self.rfile.read(size)
        if len(data) != size:
            self.send_error(400, "Incomplete capture body")
            return
        EVIDENCE.mkdir(parents=True, exist_ok=True)
        target = EVIDENCE / filename
        target.write_bytes(data)
        response = f"{{\"saved\":true,\"file\":\"{filename}\",\"bytes\":{len(data)}}}".encode()
        self.send_response(201)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(response)))
        self.end_headers()
        self.wfile.write(response)


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", 8791), Handler)
    print("2D preview and evidence receiver listening on http://127.0.0.1:8791", flush=True)
    server.serve_forever()
