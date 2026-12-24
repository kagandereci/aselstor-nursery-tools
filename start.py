"""Local-only launcher. Python 3 standard library, one static page."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

PAGE = (Path(__file__).parent / "dist" / "Aselstor-Community.html").read_bytes()
HOST = "127.0.0.1"
PORT = 48173


class Page(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get("Host") != f"{HOST}:{PORT}" or self.path not in ("/", "/?demo=1"):
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(PAGE)))
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(PAGE)


if __name__ == "__main__":
    import sys
    with ThreadingHTTPServer((HOST, PORT), Page) as server:
        url = f"http://{HOST}:{PORT}/"
        print(url, flush=True)
        if "--no-browser" not in sys.argv:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
