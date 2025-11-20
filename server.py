"""
A2Z Clone - Web Server
Servidor web para servir las templates HTML y manejar cookies
"""

from http.server import HTTPServer, SimpleHTTPRequestHandler
import urllib.parse
import json
import os
from datetime import datetime, timedelta
import re

class A2ZRequestHandler(SimpleHTTPRequestHandler):
    """Handler personalizado para servir archivos y manejar cookies"""
    
    def __init__(self, *args, **kwargs):
        # Asegurar que el directorio de trabajo sea correcto
        work_dir = os.getcwd()
        # Si estamos en Docker, el directorio ya está configurado
        super().__init__(*args, directory=work_dir, **kwargs)
    
    def do_GET(self):
        """Handle GET requests"""
        # Parse URL
        parsed_path = urllib.parse.urlparse(self.path)
        path = parsed_path.path
        
        # Default to index.html if root
        if path == '/' or path == '':
            path = '/index.html'
        
        # Log request for debugging
        if path.endswith('.html'):
            print(f"[DEBUG] Serving: {path}")
        
        # Serve file
        try:
            return super().do_GET()
        except Exception as e:
            print(f"[ERROR] Failed to serve {path}: {e}")
            self.send_error(404, f"File not found: {path}")
    
    def do_POST(self):
        """Handle POST requests for cookie management"""
        parsed_path = urllib.parse.urlparse(self.path)
        path = parsed_path.path
        
        # Handle cookie endpoints
        if path == '/api/cookies/newsletter':
            self.handle_newsletter_cookie()
        elif path == '/api/cookies/session':
            self.handle_session_cookie()
        else:
            self.send_error(404, "Not Found")
    
    def handle_newsletter_cookie(self):
        """Handle newsletter cookie setting"""
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        
        try:
            data = json.loads(post_data.decode('utf-8'))
            action = data.get('action', 'dismiss')
            
            # Set cookie to expire in 1 year
            expires = datetime.utcnow() + timedelta(days=365)
            expires_str = expires.strftime('%a, %d %b %Y %H:%M:%S GMT')
            
            cookie_value = 'dismissed' if action == 'dismiss' else 'accepted'
            cookie = f'newsletter_popup={cookie_value}; Path=/; Expires={expires_str}; SameSite=Lax'
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Set-Cookie', cookie)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Credentials', 'true')
            self.end_headers()
            
            response = {'status': 'success', 'message': 'Cookie set'}
            self.wfile.write(json.dumps(response).encode('utf-8'))
        except Exception as e:
            self.send_error(500, str(e))
    
    def handle_session_cookie(self):
        """Handle session cookie refresh"""
        # Get existing session cookie
        cookies = self.parse_cookies()
        session_token = cookies.get('a2z_session_token')
        
        if session_token:
            # Refresh cookie (extend expiration)
            expires = datetime.utcnow() + timedelta(days=7)  # 7 days
            expires_str = expires.strftime('%a, %d %b %Y %H:%M:%S GMT')
            
            cookie = f'a2z_session_token={session_token}; Path=/; Expires={expires_str}; HttpOnly; SameSite=Lax'
            
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Set-Cookie', cookie)
            self.send_header('Access-Control-Allow-Origin', '*')
            self.send_header('Access-Control-Allow-Credentials', 'true')
            self.end_headers()
            
            response = {'status': 'success', 'message': 'Session refreshed'}
            self.wfile.write(json.dumps(response).encode('utf-8'))
        else:
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            
            response = {'status': 'no_session'}
            self.wfile.write(json.dumps(response).encode('utf-8'))
    
    def parse_cookies(self):
        """Parse cookies from request headers"""
        cookies = {}
        cookie_header = self.headers.get('Cookie', '')
        
        if cookie_header:
            for cookie in cookie_header.split(';'):
                cookie = cookie.strip()
                if '=' in cookie:
                    key, value = cookie.split('=', 1)
                    cookies[key.strip()] = value.strip()
        
        return cookies
    
    def end_headers(self):
        """Add CORS headers to all responses"""
        # Add CORS headers
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Access-Control-Allow-Credentials', 'true')
        
        # Cache control for HTML files
        if self.path.endswith('.html'):
            self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
            self.send_header('Pragma', 'no-cache')
            self.send_header('Expires', '0')
        
        super().end_headers()
    
    def do_OPTIONS(self):
        """Handle OPTIONS requests for CORS"""
        self.send_response(200)
        self.end_headers()
    
    def log_message(self, format, *args):
        """Custom log format"""
        print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] {format % args}")


def get_local_ip():
    """Get local IP address for network access"""
    import socket
    import os
    
    # In Docker, try to get host IP from environment or use hostname
    if os.getenv('DOCKER_HOST'):
        # Running in Docker
        try:
            # Try to get host IP from host.docker.internal (Windows/Mac)
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.connect(("host.docker.internal", 80))
            ip = s.getsockname()[0]
            s.close()
            return ip
        except:
            # Fallback: try to connect to external address
            try:
                s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
                s.connect(("8.8.8.8", 80))
                ip = s.getsockname()[0]
                s.close()
                return ip
            except:
                return "0.0.0.0"  # Listen on all interfaces in Docker
    else:
        # Running locally
        try:
            s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            s.connect(("8.8.8.8", 80))
            ip = s.getsockname()[0]
            s.close()
            return ip
        except Exception:
            return "127.0.0.1"


def main():
    """Start the web server"""
    port = int(os.getenv('PORT', 8080))
    host = '0.0.0.0'  # Listen on all interfaces (required for Docker)
    
    server_address = (host, port)
    httpd = HTTPServer(server_address, A2ZRequestHandler)
    
    local_ip = get_local_ip()
    
    print("=" * 60)
    print("A2Z Clone Web Server")
    print("=" * 60)
    print(f"\nServer running on:")
    print(f"  Local:   http://localhost:{port}")
    if local_ip != "0.0.0.0":
        print(f"  Network: http://{local_ip}:{port}")
    print(f"\nAccess URLs:")
    print(f"  Home:    http://localhost:{port}/templates/home/index.html")
    if local_ip != "0.0.0.0":
        print(f"  Network: http://{local_ip}:{port}/templates/home/index.html")
    print(f"\nServer ready!")
    print("=" * 60)
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\nShutting down server...")
        httpd.shutdown()


if __name__ == '__main__':
    main()

