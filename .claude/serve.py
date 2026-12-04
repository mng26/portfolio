"""Local preview server for Marita's portfolio, no build step needed.

Serves the site folder like Vite's dev server would: files in public/ are
available at the site root (photos, CV, icons, manifest), and any missing
page gets the custom 404.html.

Usage:  python .claude/serve.py [port]
"""
import http.server
import os
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'marita-portfolio')
ROOT = os.path.normpath(ROOT)
PUBLIC = os.path.join(ROOT, 'public')


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)

    def end_headers(self):
        # Always revalidate: without this the browser may keep running old
        # copies of the scripts after an edit, even on a normal reload.
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def translate_path(self, path):
        p = super().translate_path(path)
        if os.path.exists(p):
            return p
        rel = os.path.relpath(p, ROOT)
        alt = os.path.join(PUBLIC, rel)
        return alt if os.path.exists(alt) else p

    def send_error(self, code, message=None, explain=None):
        page = os.path.join(PUBLIC, '404.html')
        if code == 404 and os.path.exists(page):
            body = open(page, 'rb').read()
            self.send_response(404)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            if self.command != 'HEAD':
                self.wfile.write(body)
            return
        super().send_error(code, message, explain)


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5178
    print(f'Serving {ROOT} on http://localhost:{port}/')
    http.server.ThreadingHTTPServer(('', port), Handler).serve_forever()
