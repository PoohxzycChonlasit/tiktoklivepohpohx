#!/usr/bin/env python3
"""Loopback-only static server and latest-snapshot bridge for NO CHILL CLUB.

Binds 127.0.0.1. The bridge stores one scene snapshot, not an event journal.
"""

from __future__ import annotations

import argparse
import json
import threading
import time
import urllib.parse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HOST = "127.0.0.1"
MAX_BODY = 262144
PRESENCE_SECONDS = 4.0
ALLOWED_HOSTS = {"127.0.0.1", "localhost"}
ROOT = Path(__file__).resolve().parent.parent / "public"

state_lock = threading.Condition()
snapshot = None
presence = {}
poll_timeout = 2.0


def reset_state():
    global snapshot
    with state_lock:
        snapshot = None
        presence.clear()


def _fresh_overlays(now):
    expired = [key for key, item in presence.items() if now - item["seen"] > PRESENCE_SECONDS]
    for key in expired:
        del presence[key]
    overlays = []
    for item in presence.values():
        if item["role"] != "overlay":
            continue
        overlays.append({
            "id": item["id"],
            "ageMs": int((now - item["seen"]) * 1000),
            "ackRevision": item["ack"],
            "cueId": item["cue"],
            "audioUnlocked": item["audio"],
            "sessionId": item["session"],
        })
    return overlays


def remember_overlay(query):
    role = query.get("role", [""])[0]
    client_id = query.get("id", [""])[0]
    if role != "overlay" or not _safe_token(client_id):
        return
    try:
        ack = int(query.get("ack", ["0"])[0])
        cue = int(query.get("cue", ["0"])[0])
    except ValueError:
        return
    session = query.get("session", [""])[0]
    if session and not _safe_token(session):
        session = ""
    with state_lock:
        presence[client_id] = {
            "id": client_id,
            "role": "overlay",
            "seen": time.monotonic(),
            "ack": ack,
            "cue": cue,
            "audio": query.get("audio", ["0"])[0] == "1",
            "session": session,
        }


def _safe_token(value):
    return isinstance(value, str) and 8 <= len(value) <= 80 and all(ch.isalnum() or ch in ":-_" for ch in value)


def _is_newer(envelope, after, session):
    if envelope is None:
        return False
    if session and envelope["sessionId"] != session:
        return True
    return envelope["revision"] > after


def wait_for_snapshot(after, session, timeout):
    deadline = time.monotonic() + timeout
    with state_lock:
        while True:
            if _is_newer(snapshot, after, session):
                return snapshot, False
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                return snapshot, True
            state_lock.wait(remaining)


def store_snapshot(body):
    global snapshot
    if not isinstance(body, dict):
        return None, "snapshot must be an object"
    projection = body.get("projection")
    if not isinstance(projection, dict) or projection.get("protocol") != "no-chill-world/v1":
        return None, "projection protocol is not supported"
    if body.get("kind") != "projection":
        return None, "kind must be projection"
    if not _safe_token(body.get("sessionId")):
        return None, "sessionId is invalid"
    revision = body.get("revision")
    if type(revision) is not int or isinstance(revision, bool) or revision < 1:
        return None, "revision must be a positive integer"
    if body.get("audioRoute") not in ("console", "overlay"):
        return None, "audioRoute is invalid"
    audio_target_id = body.get("audioTargetId")
    if audio_target_id is not None and not _safe_token(audio_target_id):
        return None, "audioTargetId is invalid"
    if body["audioRoute"] == "overlay" and audio_target_id is None:
        return None, "audioTargetId is required for overlay audio"
    if body["audioRoute"] == "console" and audio_target_id is not None:
        return None, "audioTargetId must be empty for console audio"
    audio = body.get("audio")
    if not isinstance(audio, dict):
        return None, "audio must be an object"
    level = audio.get("level", 0)
    if isinstance(level, bool) or not isinstance(level, (int, float)):
        level = 0
    stored = {
        "kind": "projection",
        "sessionId": body["sessionId"],
        "revision": revision,
        "audioRoute": body["audioRoute"],
        "audioTargetId": audio_target_id,
        "audio": {
            "music": bool(audio.get("music")),
            "voice": bool(audio.get("voice")),
            "level": max(0, min(100, int(level))),
        },
        "projection": projection,
    }
    with state_lock:
        current = snapshot
        replace = current is None or current["sessionId"] != stored["sessionId"] or stored["revision"] > current["revision"]
        if replace:
            snapshot = stored
            state_lock.notify_all()
        overlays = _fresh_overlays(time.monotonic())
    return {"ok": True, "stored": replace, "overlays": overlays}, None


class LoopbackHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def handle(self):
        try:
            if self.client_address[0] != HOST:
                self.send_error(403)
                return
            super().handle()
        except (ConnectionResetError, ConnectionAbortedError, BrokenPipeError, TimeoutError):
            return

    def _host_allowed(self):
        host = (self.headers.get("Host") or "").split(":")[0].strip("[]").lower()
        return host in ALLOWED_HOSTS

    def _send_json(self, status, payload):
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def _read_json(self):
        length = int(self.headers.get("Content-Length") or "0")
        if length < 0 or length > MAX_BODY:
            return None, 413
        raw = self.rfile.read(length) if length else b""
        if len(raw) > MAX_BODY:
            return None, 413
        try:
            return json.loads(raw.decode("utf-8")), None
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None, 400

    def do_GET(self):
        if not self._host_allowed():
            self.send_error(403)
            return
        parsed = urllib.parse.urlsplit(self.path)
        if parsed.path == "/loopback/v1/health":
            self._send_json(200, {"ok": True, "bind": HOST})
            return
        if parsed.path != "/loopback/v1/snapshot":
            super().do_GET()
            return
        query = urllib.parse.parse_qs(parsed.query, keep_blank_values=False)
        remember_overlay(query)
        try:
            after = int(query.get("after", ["0"])[0])
        except ValueError:
            after = 0
        session = query.get("session", [""])[0]
        envelope, timed_out = wait_for_snapshot(after, session, poll_timeout)
        self._send_json(200, {"ok": True, "timeout": timed_out, "envelope": envelope})

    def do_POST(self):
        if not self._host_allowed():
            self.send_error(403)
            return
        parsed = urllib.parse.urlsplit(self.path)
        if parsed.path != "/loopback/v1/snapshot":
            self.send_error(404)
            return
        body, error_status = self._read_json()
        if error_status:
            self._send_json(error_status, {"ok": False, "error": "invalid snapshot body"})
            return
        payload, error = store_snapshot(body)
        if error:
            self._send_json(400, {"ok": False, "error": error})
            return
        self._send_json(200, payload)

    def log_message(self, fmt, *args):
        return


def make_server(port, directory):
    directory = str(directory)

    class BoundHandler(LoopbackHandler):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, directory=directory, **kwargs)

    return ThreadingHTTPServer((HOST, port), BoundHandler)


def main():
    global poll_timeout
    parser = argparse.ArgumentParser(description="Serve NO CHILL CLUB on 127.0.0.1 and bridge overlay snapshots.")
    parser.add_argument("--port", type=int, default=4173)
    parser.add_argument("--directory", default=str(ROOT))
    parser.add_argument("--poll-timeout", type=float, default=2.0)
    args = parser.parse_args()
    poll_timeout = max(0.05, args.poll_timeout)
    server = make_server(args.port, Path(args.directory))
    host, port = server.server_address
    print(f"LISTENING {host} {port}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
