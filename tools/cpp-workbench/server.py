#!/usr/bin/env python3
"""Private, single-job C/C++ runner. Run with rootless Podman as a dedicated user."""
import os, json, hmac, time, tempfile, subprocess, selectors, threading, uuid
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TOKEN = os.environ.get("COMPILER_TOKEN", "")
if len(TOKEN) < 32:
    raise SystemExit("COMPILER_TOKEN must be at least 32 characters")
IMAGE = os.environ.get("COMPILER_IMAGE", "")
if not IMAGE or "@sha256:" not in IMAGE:
    raise SystemExit("COMPILER_IMAGE must specify a verified image digest")
ORIGINS = {"https://1956799.xyz", "https://www.1956799.xyz"}
PRIVATE_ORIGIN = os.environ.get("COMPILER_PRIVATE_ORIGIN", "")
if PRIVATE_ORIGIN.startswith("https://") and PRIVATE_ORIGIN.endswith(".ts.net"):
    ORIGINS.add(PRIVATE_ORIGIN)
STATIC = Path(__file__).resolve().parent / "static"
LANG = {"cpp17": ("g++", "c++17", "cpp"), "cpp20": ("g++", "c++20", "cpp"),
        "cpp23": ("g++", "c++23", "cpp"), "c11": ("gcc", "c11", "c")}
LOCK = threading.BoundedSemaphore(1)
LIMIT = 96 * 1024
MAX_BODY = 400 * 1024
LAST = 0.0

def podman(*args):
    return subprocess.run(["podman", *args], stdin=subprocess.DEVNULL,
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                          timeout=5, check=False)

def execute(language, code, stdin):
    compiler, standard, ext = LANG[language]
    name = "tpm-compile-" + uuid.uuid4().hex
    started = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="tpm-job-") as d:
        path = Path(d)
        (path / ("main." + ext)).write_text(code, encoding="utf-8")
        (path / "stdin").write_text(stdin, encoding="utf-8")
        # Dedicated read-only input directory; no other host paths are mounted.
        os.chmod(path, 0o755)
        for f in path.iterdir():
            os.chmod(f, 0o444)
        script = (f"timeout -k 1 10 {compiler} -std={standard} -O0 -Wall -Wextra "
                  f"/input/main.{ext} -o /work/program; c=$?; "
                  "if [ \"$c\" -ne 0 ]; then exit 101; fi; "
                  "cd /work; timeout -k 1 4 ./program < /input/stdin")
        command = ["podman", "run", "--rm", "--name", name, "--pull=never",
                   "--network=none", "--read-only", "--cap-drop=ALL",
                   "--security-opt=no-new-privileges", "--user=65534:65534",
                   "--memory=320m", "--memory-swap=320m", "--cpus=0.75",
                   "--pids-limit=32", "--ulimit=nofile=128:128",
                   "--ulimit=core=0:0", "--ulimit=fsize=16777216:16777216",
                   "--tmpfs=/work:rw,nodev,nosuid,exec,size=32m,mode=1777",
                   "--tmpfs=/tmp:rw,nodev,nosuid,noexec,size=32m,mode=1777",
                   "-v", d + ":/input:ro", IMAGE, "sh", "-c", script]
        process = None
        captured = bytearray()
        limited = False
        code_value = None
        try:
            process = subprocess.Popen(command, stdout=subprocess.PIPE,
                                       stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL)
            with selectors.DefaultSelector() as selector:
                selector.register(process.stdout, selectors.EVENT_READ)
                deadline = started + 18
                while True:
                    remaining = deadline - time.monotonic()
                    if remaining <= 0:
                        limited = True
                        break
                    ready = selector.select(min(0.5, remaining))
                    if not ready:
                        if process.poll() is not None:
                            break
                        continue
                    chunk = os.read(process.stdout.fileno(), 8192)
                    if not chunk:
                        break
                    captured.extend(chunk[:max(0, LIMIT-len(captured))])
                    if len(captured) >= LIMIT:
                        limited = True
                        break
            if not limited:
                code_value = process.wait(timeout=2)
        except subprocess.TimeoutExpired:
            limited = True
        finally:
            if process is not None:
                if process.poll() is None:
                    process.kill()
                process.wait(timeout=3)
                process.stdout.close()
            # Remove container even after client timeout or huge output.
            try:
                podman("rm", "-f", name)
            except subprocess.TimeoutExpired:
                pass
        status = ("limit" if limited or code_value in (124,137) else "ok" if code_value == 0
                  else "compile_error" if code_value == 101 else "runtime_error")
        output = captured.decode("utf-8", "replace")
        if limited:
            output += "\n[达到输出或运行时间限制]"
        return {"status": status, "output": output, "exit_code": code_value,
                "elapsed_ms": int((time.monotonic()-started)*1000)}

class Handler(BaseHTTPRequestHandler):
    server_version = "TPM-Compiler"
    def setup(self):
        super().setup()
        self.connection.settimeout(8)
    def log_message(self, fmt, *args):
        # No request payloads, tokens or source code are logged.
        return
    def cors(self):
        origin = self.headers.get("Origin")
        if origin in ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Headers", "Authorization, Content-Type")
            self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
            # Required by browsers that enforce private-network access preflight.
            self.send_header("Access-Control-Allow-Private-Network", "true")
    def respond(self, status, content):
        body = json.dumps(content, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        routes = {"/": ("cpp-workbench.html", "text/html; charset=utf-8"),
                  "/cpp-workbench.html": ("cpp-workbench.html", "text/html; charset=utf-8"),
                  "/js/cpp-workbench.js": ("cpp-workbench.js", "application/javascript; charset=utf-8")}
        entry = routes.get(self.path)
        if entry is None:
            self.respond(404, {"error":"接口不存在"}); return
        try:
            data = (STATIC / entry[0]).read_bytes()
        except OSError:
            self.respond(503, {"error":"工作台尚未部署"}); return
        self.send_response(200)
        self.send_header("Content-Type", entry[1])
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Length",str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def do_OPTIONS(self):
        if self.path != "/api/run" or self.headers.get("Origin") not in ORIGINS:
            self.respond(403, {"error":"禁止访问"})
            return
        self.respond(200, {})
    def do_POST(self):
        global LAST
        if self.path != "/api/run":
            self.respond(404, {"error":"接口不存在"}); return
        origin = self.headers.get("Origin")
        if origin is not None and origin not in ORIGINS:
            self.respond(403, {"error":"禁止访问"}); return
        supplied = self.headers.get("Authorization", "")
        if not hmac.compare_digest(supplied.encode(), ("Bearer "+TOKEN).encode()):
            self.respond(401, {"error":"访问令牌无效"}); return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= MAX_BODY:
                self.respond(413, {"error":"请求过大"}); return
            payload = json.loads(self.rfile.read(length))
            language, code, stdin = payload.get("language"), payload.get("code"), payload.get("stdin", "")
            if language not in LANG or not isinstance(code, str) or not isinstance(stdin,str):
                raise ValueError
            if not 0 < len(code.encode("utf-8")) <= 65536 or len(stdin.encode("utf-8")) > 32768:
                raise ValueError
        except (ValueError, AttributeError, UnicodeError, TimeoutError):
            self.respond(400, {"error":"无效的代码或输入"}); return
        if not LOCK.acquire(blocking=False):
            self.respond(429, {"error":"编译器忙，请稍后再试"}); return
        try:
            if time.monotonic() - LAST < 1:
                self.respond(429, {"error":"操作过快"}); return
            LAST = time.monotonic()
            result = execute(language, code, stdin)
            self.respond(200,result)
        except (OSError, subprocess.SubprocessError):
            self.respond(503, {"error":"隔离运行环境不可用，请联系管理员"})
        finally:
            LOCK.release()

if __name__ == "__main__":
    # Never bind this service directly to a public interface.
    ThreadingHTTPServer(("127.0.0.1", 8769), Handler).serve_forever()
