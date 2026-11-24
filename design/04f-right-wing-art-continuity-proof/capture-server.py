"""Loopback-only board and dimension-checked evidence receiver."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import argparse
import struct

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
EVIDENCE = HERE / "evidence"
ALLOWED = {
    "ncc-04f-right-wing-proposed-1080x1920.png": (1080, 1920),
    "ncc-04f-right-wing-proposed-360x640.png": (360, 640),
    "ncc-04f-right-wing-source-scale-941x1670.png": (941, 1670),
    "ncc-04f-right-wing-same-view-full-comparison-2160x1920.png": (2160, 1920),
    "ncc-04f-right-wing-whole-wing-closeup.png": (813, 1920),
    "ncc-04f-right-wing-same-view-wing-comparison.png": (1626, 1920),
    "ncc-04f-right-wing-actor8-clearance-comparison.png": (1566, 930),
    "ncc-04f-right-wing-anchor-alternative-360x640.png": (360, 640),
    "ncc-04f-right-wing-actor-clearance-debug.png": (783, 930),
}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_POST(self):
        path = urlsplit(self.path).path
        prefix = "/__capture__/"
        if not path.startswith(prefix):
            self.send_error(404)
            return
        name = path[len(prefix):]
        expected = ALLOWED.get(name)
        if expected is None or Path(name).name != name:
            self.send_error(404, "Capture filename is not allowlisted")
            return
        target = EVIDENCE / name
        if target.exists():
            self.send_error(409, "Refusing to overwrite existing evidence")
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            length = 0
        if length < 24 or length > 32 * 1024 * 1024:
            self.send_error(413, "Invalid capture size")
            return
        payload = self.rfile.read(length)
        if len(payload) != length or payload[:8] != b"\x89PNG\r\n\x1a\n" or payload[12:16] != b"IHDR":
            self.send_error(415, "Expected a PNG image")
            return
        width, height = struct.unpack(">II", payload[16:24])
        if (width, height) != expected:
            self.send_error(422, f"Expected {expected[0]}x{expected[1]}, got {width}x{height}")
            return
        target.write_bytes(payload)
        response = f'{{"file":"{name}","width":{width},"height":{height},"bytes":{length}}}'.encode()
        self.send_response(201)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(response)))
        self.end_headers()
        self.wfile.write(response)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8798)
    args = parser.parse_args()
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(("127.0.0.1", args.port), Handler)
    print(f"Static design board: http://127.0.0.1:{args.port}/design/04f-right-wing-art-continuity-proof/mockup.html", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
