import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DRAFTS = ROOT / "content" / "drafts"
PUBLISHED = ROOT / "content" / "published"


PROMPTS = {
    "cases": """
你是高校诚信教育项目《界线》的内容编辑。请生成 10 个“AI 使用与学术诚信”脱敏案例。
要求：贴近中国大学校园；不要编造具体学校处分编号；不要说教；每个案例要有可讨论的灰区。
只输出 JSON 数组。每项字段：
tag, title, situation, risk, boundary, discussion
discussion 是 2 个讨论问题字符串数组。
""",
    "policies": """
你是高校诚信教育项目《界线》的政策内容编辑。请生成 8 条“AI 使用与学术诚信”政策摘要卡片。
要求：不要伪造具体学校文件；source 写成通用来源类别，例如“课程考核要求”“论文写作规范”“考试纪律要求”；表达要谨慎。
只输出 JSON 数组。每项字段：
title, source, level, summary, studentAction, sourceUrl
sourceUrl 可以为空字符串。
""",
    "questions": """
你是高校诚信教育项目《界线》的题库设计师。请生成 20 道 AI 使用诚信自测题。
维度只允许 learn, write, code, exam, disclose。
要求：场景具体；每题 4 个选项；选项分数 0-3；顺序打乱；必须包含“看似安全但有灰区”的选项。
只输出 JSON 数组。每项字段：
scene, dimension, text, options
options 每项字段 label, score。
""",
    "project": """
你是高校诚信教育申报作品《界线》的项目秘书。请生成 8 个项目档案条目，用于总站“项目档案”模块。
要求：突出诚信教育申报、纯前端、互动游戏板块、AI 本地生产管线、Claude 审核、推广与结项。
只输出 JSON 数组。每项字段：
type, title, summary, status, href
href 可以为空字符串。
""",
    "review": """
你是 Claude 审核前的预审助手。请生成《界线》项目审核清单。
只输出 JSON 数组。每项字段：
area, risk, check, evidence
覆盖内容准确性、政策表述、API 安全、静态部署、移动端、游戏叙事、数据隐私、申报材料一致性。
"""
}


PUBLISH_TARGETS = {
    "cases": ("cases.js", "JIEXIAN_CASES"),
    "policies": ("policies.js", "JIEXIAN_POLICIES"),
    "questions": ("questions.js", "JIEXIAN_QUESTIONS"),
    "project": ("project.js", "JIEXIAN_PROJECT_ITEMS"),
}


def post_json(url, headers, payload):
    data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {exc.code}: {detail}") from exc


def call_deepseek(kind):
    key = os.environ.get("DEEPSEEK_API_KEY")
    if not key:
        raise RuntimeError("DEEPSEEK_API_KEY is not set.")
    payload = {
        "model": os.environ.get("DEEPSEEK_MODEL", "deepseek-chat"),
        "messages": [
            {"role": "system", "content": "你只输出严格 JSON，不要 Markdown，不要解释。"},
            {"role": "user", "content": PROMPTS[kind].strip()}
        ],
        "temperature": 0.72
    }
    data = post_json(
        "https://api.deepseek.com/chat/completions",
        {"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        payload
    )
    return data["choices"][0]["message"]["content"]


def call_google(kind):
    key = os.environ.get("GOOGLE_VERTEX_API_KEY")
    if not key:
        raise RuntimeError("GOOGLE_VERTEX_API_KEY is not set.")
    payload = {
        "contents": [
            {"role": "user", "parts": [{"text": "只输出严格 JSON，不要 Markdown，不要解释。\n" + PROMPTS[kind].strip()}]}
        ],
        "generationConfig": {"temperature": 0.72}
    }
    model = os.environ.get("GOOGLE_MODEL", "gemini-3.1-pro-preview")
    project = os.environ.get("GOOGLE_VERTEX_PROJECT", "441167242316")
    location = os.environ.get("GOOGLE_VERTEX_LOCATION", "global")
    url = f"https://aiplatform.googleapis.com/v1/projects/{project}/locations/{location}/publishers/google/models/{model}:generateContent?key={key}"
    data = post_json(url, {"Content-Type": "application/json"}, payload)
    return data["candidates"][0]["content"]["parts"][0]["text"]


def extract_json(text):
    stripped = text.strip()
    if stripped.startswith("```"):
      stripped = re.sub(r"^```(?:json)?", "", stripped).strip()
      stripped = re.sub(r"```$", "", stripped).strip()
    try:
        return json.loads(stripped)
    except json.JSONDecodeError:
        match = re.search(r"(\[.*\]|\{.*\})", stripped, re.S)
        if not match:
            raise
        return json.loads(match.group(1))


def write_draft(kind, provider, data):
    DRAFTS.mkdir(parents=True, exist_ok=True)
    path = DRAFTS / f"{kind}.{provider}.json"
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    return path


def publish(kind, data):
    if kind not in PUBLISH_TARGETS:
        return None
    filename, varname = PUBLISH_TARGETS[kind]
    PUBLISHED.mkdir(parents=True, exist_ok=True)
    path = PUBLISHED / filename
    body = "// Auto-filled from reviewed local AI draft. Do not put API keys here.\n"
    body += f"window.{varname} = "
    body += json.dumps(data, ensure_ascii=False, indent=2)
    body += ";\n"
    path.write_text(body, encoding="utf-8")
    return path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--provider", choices=["deepseek", "google"], default="deepseek")
    parser.add_argument("--kind", choices=sorted(PROMPTS), required=True)
    parser.add_argument("--publish", action="store_true")
    args = parser.parse_args()

    raw = call_deepseek(args.kind) if args.provider == "deepseek" else call_google(args.kind)
    data = extract_json(raw)
    draft_path = write_draft(args.kind, args.provider, data)
    print(f"draft={draft_path}")
    if args.publish:
        pub_path = publish(args.kind, data)
        if pub_path:
            print(f"published={pub_path}")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(str(exc), file=sys.stderr)
        sys.exit(1)
