"""Launcher for the ÉLORIA web experience.

Starts the Vite development server from the project root, installs Node
dependencies if needed, waits until the server is ready, and opens the
application in the default web browser.
"""

from __future__ import annotations

import argparse
import shutil
import socket
import subprocess
import sys
import time
import webbrowser
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
DEFAULT_PORT = 5173


def resolve_npm() -> str:
    """Return the npm executable name for the current platform."""
    npm = shutil.which("npm.cmd") or shutil.which("npm")
    if not npm:
        raise FileNotFoundError(
            "npm was not found in PATH. Please install Node.js and npm first."
        )
    return npm


def wait_for_server(host: str, port: int, process: subprocess.Popen[bytes] | subprocess.Popen[str], timeout: float = 20.0) -> bool:
    """Poll TCP port until Vite accepts connections or the process exits."""
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if process.poll() is not None:
            return False
        try:
            with socket.create_connection((host, port), timeout=0.4):
                return True
        except OSError:
            time.sleep(0.25)
    return False


def stop_process(process: subprocess.Popen[str]) -> None:
    """Terminate the child process cleanly across Windows and POSIX."""
    if process.poll() is not None:
        return
    if sys.platform == "win32":
        subprocess.run(
            ["taskkill", "/F", "/T", "/PID", str(process.pid)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
    else:
        process.terminate()
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.kill()


def ensure_dependencies(npm: str) -> int:
    """Install npm packages if node_modules does not exist."""
    if (ROOT_DIR / "node_modules").is_dir():
        return 0
    print("node_modules not found. Running npm install...")
    result = subprocess.run([npm, "install"], cwd=ROOT_DIR, check=False)
    return result.returncode


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run the ÉLORIA Vite project.")
    parser.add_argument(
        "--page",
        default="entrance.html",
        help="Entry page to open in browser (default: entrance.html; use preview.html for 3D architectural preview).",
    )
    parser.add_argument(
        "--port",
        type=int,
        default=DEFAULT_PORT,
        help=f"Port for the Vite server (default: {DEFAULT_PORT}).",
    )
    parser.add_argument(
        "--build",
        action="store_true",
        help="Run a production build (vite build) and exit.",
    )
    parser.add_argument(
        "--preview",
        action="store_true",
        help="Build if needed and serve the production bundle via vite preview.",
    )
    parser.add_argument(
        "--no-open",
        action="store_true",
        help="Do not automatically open the URL in a browser.",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    try:
        npm = resolve_npm()
    except FileNotFoundError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    install_code = ensure_dependencies(npm)
    if install_code != 0:
        print("Error: npm install failed.", file=sys.stderr)
        return install_code

    if args.build:
        print("Building ÉLORIA for production...")
        result = subprocess.run([npm, "run", "build"], cwd=ROOT_DIR, check=False)
        return result.returncode

    if args.preview:
        if not (ROOT_DIR / "dist").is_dir():
            print("dist directory not found. Building ÉLORIA first...")
            build_res = subprocess.run([npm, "run", "build"], cwd=ROOT_DIR, check=False)
            if build_res.returncode != 0:
                return build_res.returncode
        cmd = [npm, "run", "preview", "--", "--port", str(args.port)]
    else:
        cmd = [npm, "run", "dev", "--", "--port", str(args.port)]

    page = args.page.lstrip("/")
    url = f"http://localhost:{args.port}/{page}"
    print(f"Starting ÉLORIA server at {url}")
    print("Press Ctrl+C to stop.")

    process = subprocess.Popen(cmd, cwd=ROOT_DIR, text=True)

    try:
        if not args.no_open and wait_for_server("127.0.0.1", args.port, process):
            webbrowser.open(url)
        return process.wait()
    except KeyboardInterrupt:
        print("\nStopping ÉLORIA server...")
        stop_process(process)
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
