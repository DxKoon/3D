"""Run from Python 3 to preview the collection locally."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
import json, os, webbrowser
os.chdir(Path(__file__).resolve().parent)
class Preview(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] != '/catalog.json':
            return super().do_GET()
        files = ['/'+p.as_posix() for p in Path('models').rglob('*') if p.is_file() and p.suffix.lower() in ('.glb','.stl')]
        data = json.dumps(files).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)
if __name__ == '__main__':
    server = ThreadingHTTPServer(('127.0.0.1',8111), Preview)
    print('http://127.0.0.1:8111')
    webbrowser.open('http://127.0.0.1:8111')
    server.serve_forever()
