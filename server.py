"""
Simple dev server with no-cache headers — prevents browser from caching JS/CSS files.
Run: py server.py
"""
import http.server, socketserver

PORT = 5500

class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        self.send_header('Expires', '0')
        super().end_headers()

    def log_message(self, format, *args):
        print(f"  {self.address_string()} - {format % args}")

with socketserver.TCPServer(('', PORT), NoCacheHandler) as httpd:
    print(f"IndustrialCAD server running at http://localhost:{PORT}")
    print("Press Ctrl+C to stop.")
    httpd.serve_forever()
