#!/usr/bin/env python3
"""All-in-One Wake-on-LAN Web App & HTTP Agent (Python 3 stdlib only)."""

from datetime import datetime, timezone
import hmac
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import platform
import re
import socket
import subprocess
import sys
import time


PORT = int(os.environ.get("PORT", "8787"))
BIND_HOST = os.environ.get("BIND_HOST", "0.0.0.0")
TARGET_MAC = os.environ.get("TARGET_MAC", "").strip()
TARGET_IP = os.environ.get("TARGET_IP", "").strip()
BROADCAST_IP = os.environ.get("BROADCAST_IP", "255.255.255.255").strip()
PC_NAME = os.environ.get("PC_NAME", "My-PC").strip() or "My-PC"
WAKE_PASSWORD = os.environ.get("WAKE_PASSWORD", "")

STATIC_DIR = Path(__file__).resolve().parent / "static"
ALLOWED_STATIC = {
    "tower3d.js": "application/javascript; charset=utf-8",
    "vendor/three.module.js": "application/javascript; charset=utf-8",
    "vendor/three.core.js": "application/javascript; charset=utf-8",
    "vendor/OrbitControls.js": "application/javascript; charset=utf-8",
    "vendor/RoomEnvironment.js": "application/javascript; charset=utf-8",
}


def parse_ports(raw: str) -> list[int]:
    ports: list[int] = []
    for part in raw.split(","):
        part = part.strip()
        if not part:
            continue
        try:
            port = int(part)
            if 1 <= port <= 65535:
                ports.append(port)
        except ValueError:
            continue
    return ports


CHECK_TCP_PORTS = parse_ports(os.environ.get("CHECK_TCP_PORTS", "139,445"))


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def build_magic_packet(mac: str) -> bytes:
    """Validate a MAC address and construct the 102-byte WoL magic packet."""
    clean = re.sub(r"[:\-\s.]", "", mac).upper()
    if len(clean) != 12 or not re.fullmatch(r"[0-9A-F]{12}", clean):
        raise ValueError(f"Invalid MAC address: {mac!r}")
    return b"\xff" * 6 + bytes.fromhex(clean) * 16


def send_wol(mac: str, broadcast_ip: str, target_ip: str) -> list[str]:
    """Send WoL magic packets in 3 bursts across broadcast and target endpoints."""
    packet = build_magic_packet(mac)
    endpoints: list[tuple[str, int]] = []
    for addr, port in (
        (broadcast_ip, 9),
        (broadcast_ip, 7),
        ("255.255.255.255", 9),
        (target_ip, 9),
    ):
        if addr and (addr, port) not in endpoints:
            endpoints.append((addr, port))

    sent_targets: list[str] = []
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
        for burst in range(3):
            for addr, port in endpoints:
                try:
                    sock.sendto(packet, (addr, port))
                    label = f"{addr}:{port}"
                    if label not in sent_targets:
                        sent_targets.append(label)
                except OSError as exc:
                    print(
                        f"[wol] sendto({addr}:{port}) failed on burst {burst + 1}: {exc}",
                        flush=True,
                    )
            if burst < 2:
                time.sleep(0.05)

    if not sent_targets:
        raise RuntimeError("Failed to send magic packet to any target endpoint")
    return sent_targets


def check_icmp(ip: str) -> tuple[bool, float | None]:
    """Ping target IP once and return (online, latency_ms)."""
    if not ip:
        return False, None
    is_windows = platform.system().lower().startswith("win")
    cmd = ["ping", "-n", "1", "-w", "1000", ip] if is_windows else ["ping", "-c", "1", "-W", "1", ip]
    start = time.monotonic()
    try:
        proc = subprocess.run(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            timeout=2.5,
            check=False,
        )
    except (OSError, subprocess.TimeoutExpired):
        return False, None

    if proc.returncode != 0:
        return False, None

    output = proc.stdout or ""
    match = re.search(r"(?:time|时间)\s*[=<]\s*([\d.]+)\s*ms", output, re.IGNORECASE)
    if match:
        try:
            return True, round(float(match.group(1)), 2)
        except ValueError:
            pass
    elapsed_ms = round((time.monotonic() - start) * 1000.0, 2)
    return True, elapsed_ms


def check_tcp(ip: str, ports: list[int]) -> tuple[bool, float | None]:
    """Attempt quick TCP connections as a fallback online check."""
    if not ip or not ports:
        return False, None
    for port in ports:
        start = time.monotonic()
        try:
            with socket.create_connection((ip, port), timeout=0.6):
                elapsed_ms = round((time.monotonic() - start) * 1000.0, 2)
                return True, elapsed_ms
        except OSError:
            continue
    return False, None


def check_online(ip: str, tcp_ports: list[int]) -> dict:
    """Check whether the target PC is reachable via ICMP or TCP."""
    online, latency_ms = check_icmp(ip)
    if online:
        return {"online": True, "latency_ms": latency_ms, "method": "icmp"}

    online, latency_ms = check_tcp(ip, tcp_ports)
    if online:
        return {"online": True, "latency_ms": latency_ms, "method": "tcp"}

    return {"online": False, "latency_ms": None, "method": "none"}


class WolHandler(BaseHTTPRequestHandler):
    server_version = "WolPanel/2.0"

    def log_message(self, format: str, *args) -> None:
        client = self.client_address[0] if self.client_address else "-"
        print(f"[{utc_now_iso()}] {client} {format % args}", flush=True)

    def send_bytes(self, status_code: int, content_type: str, body: bytes, cache_control: str) -> None:
        self.send_response(status_code)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache_control)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, status_code: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_bytes(status_code, "application/json; charset=utf-8", body, "no-store")

    def read_json_body(self) -> dict:
        raw_len = self.headers.get("Content-Length", "0")
        try:
            length = max(0, min(int(raw_len), 4096))
        except ValueError:
            return {}
        if length == 0:
            return {}
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
            return data if isinstance(data, dict) else {}
        except (UnicodeDecodeError, json.JSONDecodeError):
            return {}

    def do_GET(self) -> None:
        path = self.path.split("?", 1)[0]

        if path == "/":
            index_path = STATIC_DIR / "index.html"
            if not index_path.is_file():
                self.send_json(500, {"ok": False, "error": "index.html not found"})
                return
            self.send_bytes(200, "text/html; charset=utf-8", index_path.read_bytes(), "no-store")
            return

        if path.startswith("/static/"):
            filename = path[len("/static/"):]
            content_type = ALLOWED_STATIC.get(filename)
            if not content_type:
                self.send_json(404, {"ok": False, "error": "Not Found"})
                return
            file_path = STATIC_DIR / filename
            if not file_path.is_file():
                self.send_json(404, {"ok": False, "error": "Static asset missing"})
                return
            cache_ctrl = "no-cache" if filename == "tower3d.js" else "public, max-age=86400"
            self.send_bytes(200, content_type, file_path.read_bytes(), cache_ctrl)
            return

        if path == "/health":
            self.send_json(200, {"ok": True})
            return

        if path in ("/api/status", "/status"):
            try:
                result = check_online(TARGET_IP, CHECK_TCP_PORTS)
                # Strip internal IP & MAC from HTTP responses
                self.send_json(
                    200,
                    {
                        "ok": True,
                        "online": result["online"],
                        "latency_ms": result["latency_ms"],
                        "pc_name": PC_NAME,
                        "password_required": bool(WAKE_PASSWORD),
                    },
                )
            except Exception as exc:
                self.send_json(500, {"ok": False, "error": str(exc)})
            return

        if path in ("/api/wake", "/wake"):
            self.send_json(405, {"ok": False, "error": "Method Not Allowed"})
            return

        self.send_json(404, {"ok": False, "error": "Not Found"})

    def do_POST(self) -> None:
        path = self.path.split("?", 1)[0]

        if path in ("/api/wake", "/wake"):
            body = self.read_json_body()
            provided = body.get("password")
            if not isinstance(provided, str):
                provided = ""

            if WAKE_PASSWORD and not hmac.compare_digest(provided, WAKE_PASSWORD):
                self.send_json(
                    403,
                    {
                        "ok": False,
                        "invalid_password": True,
                        "error": "开机密码错误，请重试",
                    },
                )
                return

            try:
                send_wol(TARGET_MAC, BROADCAST_IP, TARGET_IP)
                print(f"[{utc_now_iso()}] WoL magic packet dispatched", flush=True)
                # Strip MAC & broadcast targets from HTTP responses
                self.send_json(200, {"ok": True, "sent": True})
            except Exception as exc:
                self.send_json(500, {"ok": False, "error": str(exc)})
            return

        if path in ("/health", "/status", "/api/status", "/"):
            self.send_json(405, {"ok": False, "error": "Method Not Allowed"})
            return

        self.send_json(404, {"ok": False, "error": "Not Found"})


def main() -> int:
    if not TARGET_MAC:
        print("ERROR: TARGET_MAC environment variable is required", flush=True)
        return 1
    if not TARGET_IP:
        print("WARNING: TARGET_IP is not set; online status check will always report offline", flush=True)
    build_magic_packet(TARGET_MAC)
    server = ThreadingHTTPServer((BIND_HOST, PORT), WolHandler)
    print(
        f"WoL Panel listening on http://{BIND_HOST}:{PORT} "
        f"(PC_NAME={PC_NAME}, PASSWORD_ENABLED={bool(WAKE_PASSWORD)})",
        flush=True,
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("Shutting down WoL Panel...", flush=True)
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
