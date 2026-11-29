# -*- coding: utf-8 -*-
"""
अंक ज्योतिष फलादेश
Desktop Launcher
"""
import os
import sys
import webview

DIR = os.path.dirname(os.path.abspath(__file__))

def on_loaded(window):
    try:
        window.maximize()
    except Exception:
        pass

def main():
    os.chdir(DIR)
    html_path = os.path.join(DIR, 'index.html')

    window = webview.create_window(
        title='अंक ज्योतिष फलादेश',
        url=html_path,
        maximized=True,
        fullscreen=False,
        text_select=True,
        zoomable=True
    )
    
    window.events.loaded += lambda: on_loaded(window)
    webview.start(debug=False)

if __name__ == '__main__':
    main()
