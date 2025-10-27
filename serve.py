#!/usr/bin/env python3
"""
简单的HTTP服务器，用于本地测试PWA应用
"""

import http.server
import socketserver
import webbrowser
import socket

def get_local_ip():
    """获取本机IP地址"""
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except:
        return "localhost"

PORT = 8000
Handler = http.server.SimpleHTTPRequestHandler

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print("=" * 50)
    print("计时报数 - 本地服务器已启动")
    print("=" * 50)
    print(f"\n✅ 本地访问: http://localhost:{PORT}")
    print(f"✅ 手机访问: http://{get_local_ip()}:{PORT}")
    print("\n💡 提示: 确保手机和电脑在同一WiFi网络")
    print("\n按 Ctrl+C 停止服务器")
    print("=" * 50)
    
    # 自动打开浏览器
    webbrowser.open(f'http://localhost:{PORT}')
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\n服务器已停止")

