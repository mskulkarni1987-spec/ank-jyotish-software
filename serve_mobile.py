#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
वास्तुसौख्यम कन्सल्टन्सी - मोबाईल अ‍ॅप सर्व्हर
Ank Jyotish Mobile Server Launcher
"""

import http.server
import socketserver
import webbrowser
import os
import sys
import socket
import threading

PORT = 8080

def get_local_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('8.8.8.8', 80))
        ip = s.getsockname()[0]
    except Exception:
        ip = '127.0.0.1'
    finally:
        s.close()
    return ip

def start_server():
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    handler = http.server.SimpleHTTPRequestHandler
    
    global PORT
    for p in range(8080, 8095):
        try:
            httpd = socketserver.TCPServer(("", p), handler)
            PORT = p
            break
        except OSError:
            continue

    local_ip = get_local_ip()
    mobile_url = f"http://{local_ip}:{PORT}/index.html"
    qr_url = f"http://localhost:{PORT}/mobile_connect.html"

    print("=" * 68)
    print("      वास्तुसौख्यम कन्सल्टन्सी - अंक ज्योतिष मोबाईल अ‍ॅप सर्व्हर")
    print("=" * 68)
    print(f"\n[+] सर्व्हर सुरू झाला आहे (पोर्ट: {PORT})")
    print("\n👉 तुमच्या मोबाईलमध्ये हे अ‍ॅप चालवण्यासाठी खालील पायऱ्या करा:")
    print("   १. मोबाईल आणि हा संगणक एकाच वाय-फाय (किंवा मोबाईल हॉटस्पॉट) वर कनेक्ट करा.")
    print(f"   २. मोबाईलच्या गुगल क्रोम (Chrome) ब्राऊझरमध्ये ही लिंक उघडा:")
    print(f"\n      📱 लिंक: {mobile_url}\n")
    print("   ३. मोबाईल स्क्रीनवर वर दिसणाऱ्या '📲 अ‍ॅप इन्स्टॉल करा' वर क्लिक करा.")
    print("   ४. आता तुमच्या मोबाईलच्या होम स्क्रीनवर 'अंक ज्योतिष' चे अ‍ॅप येईल!")
    print("\n[+] संगणकावर QR कोड स्क्रीन आपोआप उघडत आहे...")
    print("=" * 68)
    print("सर्व्हर बंद करण्यासाठी Ctrl + C दाबा.\n")

    # Open connection helper page with QR code in PC browser
    threading.Timer(1.2, lambda: webbrowser.open(qr_url)).start()

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nसर्व्हर बंद केला आहे.")
        httpd.server_close()
        sys.exit(0)

if __name__ == "__main__":
    start_server()
