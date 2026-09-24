"""给所有页面的 css/js 引用打版本号，解决浏览器缓存旧文件的问题。

用法：
    python tools/stamp_version.py            # 用今天的日期+序号
    python tools/stamp_version.py 20260811c  # 指定版本号

为什么需要这个：
本项目是纯静态站，没有构建步骤，文件名固定。浏览器会缓存 styles.css、app.js
这类资源，你更新了网站，回访的学生看到的还是旧版本——甚至出现「新 HTML 配旧 CSS」
的错乱页面（新结构套着旧样式，比纯旧版更难看）。

给引用加上 ?v=xxx，文件名一变浏览器就必须重新下载。
**每次改完 css/js 准备上线前，跑一次这个脚本。**

只处理本地相对路径，不碰外链。
"""

import datetime
import io
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# 链路四段 + 总站。cases/ 与 policy/ 已合并进 evidence/，不再单独存在。
PAGES = [
    "index.html",
    "modules/quiz/index.html",           # 01 测量
    "modules/jiexian-game/index.html",   # 02 代入
    "modules/evidence/index.html",       # 03 取证
    "modules/pledge/index.html",         # 04 留痕
]

# href="..." / src="..."，只匹配 .css 和 .js，且不是 http(s):// 或 // 开头的外链
PATTERN = re.compile(
    r'((?:href|src)=")(?!https?://|//)([^"?]+\.(?:css|js))(?:\?v=[^"]*)?(")'
)


def next_version():
    today = datetime.date.today().strftime("%Y%m%d")
    # 同一天多次发布用字母后缀，扫描现有版本号推进
    used = set()
    for page in PAGES:
        path = os.path.join(ROOT, page)
        if not os.path.exists(path):
            continue
        text = io.open(path, encoding="utf-8").read()
        used.update(re.findall(r"\?v=" + today + r"([a-z]?)", text))
    if not used:
        return today
    letters = sorted(x for x in used if x)
    nxt = "a" if not letters else chr(ord(letters[-1]) + 1)
    return today + nxt


def main():
    version = sys.argv[1] if len(sys.argv) > 1 else next_version()
    total = 0
    for page in PAGES:
        path = os.path.join(ROOT, page)
        if not os.path.exists(path):
            print("  跳过（不存在）:", page)
            continue
        text = io.open(path, encoding="utf-8").read()
        stamped, n = PATTERN.subn(lambda m: m.group(1) + m.group(2) + "?v=" + version + m.group(3), text)
        if n and stamped != text:
            io.open(path, "w", encoding="utf-8", newline="").write(stamped)
        print("  %-34s %2d 处" % (page, n))
        total += n
    print("\n版本号 ?v=%s，共处理 %d 处引用。" % (version, total))


if __name__ == "__main__":
    main()
