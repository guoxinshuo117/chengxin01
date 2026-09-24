"""本地预览服务器（开发用，不参与部署）。

用法：
    python tools/serve.py [端口]        # 默认 8123

为什么不用 `python -m http.server`：
它会带 Last-Modified，浏览器于是缓存 css/js。改完代码刷新页面看不到变化，
很容易误判成「改了没效果」。这个版本对所有响应发 no-store，刷新必定拿新文件。

注意：必须用 ThreadingHTTPServer。浏览器会保持连接不放，
单线程的 TCPServer 会被一个连接占死，后面的请求全部挂起、页面打不开。
"""

import functools
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    # 用 HTTP/1.0 + 逐次关闭连接，避免 keep-alive 长时间占着线程
    protocol_version = "HTTP/1.0"

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        # 只报非 2xx，避免刷屏
        code = args[1] if len(args) > 1 else ""
        if not str(code).startswith("2"):
            super().log_message(fmt, *args)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8123
    handler = functools.partial(NoCacheHandler, directory=ROOT)

    # ThreadingHTTPServer：每个连接一个线程，daemon_threads 保证 Ctrl+C 能立刻退出
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    server.daemon_threads = True

    print("《界线》本地预览：http://localhost:%d" % port)
    print("已禁用缓存，改完直接刷新即可。Ctrl+C 停止。")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止。")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
