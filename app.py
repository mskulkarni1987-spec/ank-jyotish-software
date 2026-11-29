#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
अंक ज्योतिष फलादेश - वास्तुसौख्यम कन्सल्टन्सी
Ank Jyotish Desktop Web Server Launcher
"""

import http.server
import socketserver
import webbrowser
import os
import sys
import threading
import time

PORT = 8080

def start_server():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    handler = http.server.SimpleHTTPRequestHandler
    
    # Try PORT, fallback to 8081 if occupied
    global PORT
    for p in range(8080, 8090):
        try:
            httpd = socketserver.TCPServer(("", p), handler)
            PORT = p
            break
        except OSError:
            continue

    url = f"http://localhost:{PORT}/index.html"
    print("=" * 60)
    print("अंक ज्योतिष फलादेश - वास्तुसौख्यम कन्सल्टन्सी सॉफ्टवेअर")
    print(f"Server is running at: {url}")
    print("सॉफ्टवेअर सुरू होत आहे... कृपया प्रतीक्षा करा.")
    print("=" * 60)

    # Open browser after a brief moment
    threading.Timer(1.0, lambda: webbrowser.open(url)).start()

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nसर्व्हर बंद केला आहे.")
        httpd.server_close()
        sys.exit(0)

if __name__ == "__main__":
    start_server()
