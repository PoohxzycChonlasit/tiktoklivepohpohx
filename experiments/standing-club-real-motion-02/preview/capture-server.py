"""Small adapter around the existing loopback evidence receiver."""
import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
SHARED_SERVER = ROOT / "experiments" / "full-2d-isometric-club-01" / "preview" / "capture-server.py"
spec = importlib.util.spec_from_file_location("no_chill_local_capture_server", SHARED_SERVER)
if spec is None or spec.loader is None:
    raise RuntimeError(f"Could not load shared evidence receiver at {SHARED_SERVER}")
receiver = importlib.util.module_from_spec(spec)
spec.loader.exec_module(receiver)
receiver.EVIDENCE = Path(__file__).resolve().parent / "evidence"
receiver.ALLOWED = {
    "standing-club-runtime-360x640.png",
    "standing-club-runtime-1080x1920.png",
    "standing-club-motion.webm",
    "standing-club-motion-trace.json",
    "standing-motion-contact-sheet.png",
}

if __name__ == "__main__":
    server = receiver.ThreadingHTTPServer(("127.0.0.1", 8792), receiver.Handler)
    print("Standing motion preview listening on http://127.0.0.1:8792", flush=True)
    server.serve_forever()
