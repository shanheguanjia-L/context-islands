#!/usr/bin/env python3
"""Generate Simplified Chinese (zh-Hans) overlay packs from Traditional Chinese source data using OpenCC (tw2sp)."""
import json
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_RPG = ROOT / "src" / "i18n" / "zh-hans-data.js"
OUT_V3 = ROOT / "src" / "i18n" / "v3-zh-hans.js"

try:
    from opencc import OpenCC
except ImportError:
    print("Missing opencc module. Run with a Python environment that has OpenCC installed.", file=sys.stderr)
    sys.exit(1)

cc = OpenCC("tw2sp")

TERM_FIXES = [
    ("脉络群岛", "脉络群岛"),
    ("脉络视窗", "上下文窗口"),
    ("脉络控制", "上下文控制"),
    ("脉络与 Token 控制", "上下文与 Token 控制"),
    ("传统资工", "传统计科"),
    ("资工", "计科"),
    ("资安", "安全"),
    ("资讯", "信息"),
    ("范例", "示例"),
    ("检核", "检查"),
    ("连结", "链接"),
    ("网域", "域名"),
    ("网路", "网络"),
    ("软体", "软件"),
    ("硬体", "硬件"),
    ("档案", "文件"),
    ("资料库", "数据库"),
    ("资料表", "数据表"),
    ("资料", "数据"),
    ("记忆体", "内存"),
    ("伺服器", "服务器"),
    ("程式码", "代码"),
    ("程式", "程序"),
    ("专案", "项目"),
    ("预设", "默认"),
    ("快取", "缓存"),
    ("伫列", "队列"),
    ("回圈", "循环"),
    ("函式", "函数"),
    ("变数", "变量"),
    ("阵列", "数组"),
    ("物件", "对象"),
    ("栏位", "字段"),
    ("执行绪", "线程"),
    ("金钥", "密钥"),
    ("私钥", "私钥"),
    ("凭证", "凭据"),
    ("找碴", "找茬"),
    ("?hl=zh-tw", "?hl=zh-cn"),
]


def convert_str(text: str) -> str:
    if not isinstance(text, str):
        return text
    out = cc.convert(text)
    for src, dst in TERM_FIXES:
        out = out.replace(src, dst)
    return out


def convert_obj(val):
    if isinstance(val, str):
        return convert_str(val)
    if isinstance(val, list):
        return [convert_obj(x) for x in val]
    if isinstance(val, dict):
        return {k: convert_obj(v) for k, v in val.items()}
    return val


def build_rpg_pack():
    dump_cmd = [
        "node",
        "-e",
        "const c = require('./src/data/catalog.js'); console.log(JSON.stringify({DIMENSIONS:c.DIMENSIONS,SECTORS:c.SECTORS,OFFICIAL_SOURCES:c.OFFICIAL_SOURCES,TICKETS:c.TICKETS}));",
    ]
    data = json.loads(subprocess.check_output(dump_cmd, cwd=str(ROOT), text=True))

    pack = {
        "dimensions": {
            d["id"]: {
                "label": convert_str(d["label"]),
                "shortLabel": convert_str(d["shortLabel"]),
                "description": convert_str(d["description"]),
            }
            for d in data["DIMENSIONS"]
        },
        "sectors": {
            s["id"]: {
                "levelRange": convert_str(s["levelRange"]),
                "title": convert_str(s["title"]),
                "subtitle": convert_str(s["subtitle"]),
                "sourceLabel": convert_str(s["sourceLabel"]),
            }
            for s in data["SECTORS"]
        },
        "sources": {
            s["id"]: {
                "title": convert_str(s["title"]),
                "subtitle": convert_str(s["subtitle"]),
                "url": convert_str(s["url"]),
            }
            for s in data["OFFICIAL_SOURCES"]
        },
        "tickets": {},
    }

    for tk in data["TICKETS"]:
        pack["tickets"][tk["id"]] = {
            "level": convert_str(tk["level"]),
            "title": convert_str(tk["title"]),
            "subtitle": convert_str(tk["subtitle"]),
            "serviceTags": [convert_str(x) for x in tk["serviceTags"]],
            "primer": convert_obj(tk["primer"]),
            "brief": convert_obj(tk["brief"]),
            "triage": {
                "prompt": convert_str(tk["triage"]["prompt"]),
                "language": convert_str(tk["triage"]["language"]),
                "lines": [convert_str(x) for x in tk["triage"]["lines"]],
                "lineHints": {k: convert_str(v) for k, v in (tk["triage"].get("lineHints") or {}).items()},
                "options": {
                    o["id"]: {
                        "label": convert_str(o["label"]),
                        "logOutput": [convert_str(x) for x in (o.get("logOutput") or [])],
                        "explanation": convert_str(o["explanation"]),
                    }
                    for o in tk["triage"]["options"]
                },
                "successLogs": [convert_str(x) for x in (tk["triage"].get("successLogs") or [])],
                "lineBreakdown": convert_str(tk["triage"]["lineBreakdown"]),
            },
            "guardrails": {
                "prompt": convert_str(tk["guardrails"]["prompt"]),
                "slots": {s["id"]: convert_str(s["label"]) for s in tk["guardrails"]["slots"]},
                "cards": {
                    c["id"]: {
                        "title": convert_str(c["title"]),
                        "tag": convert_str(c["tag"]),
                        "detail": convert_str(c["detail"]),
                        "wrongReason": convert_str(c["wrongReason"]),
                    }
                    for c in tk["guardrails"]["cards"]
                },
                "successLogs": [convert_str(x) for x in (tk["guardrails"].get("successLogs") or [])],
                "takeaway": convert_str(tk["guardrails"]["takeaway"]),
            },
            "defense": {
                "predictPrompt": convert_str(tk["defense"]["predictPrompt"]),
                "boundaryOptions": {
                    o["id"]: {
                        "label": convert_str(o["label"]),
                        "explanation": convert_str(o["explanation"]),
                    }
                    for o in tk["defense"]["boundaryOptions"]
                },
                "selfCheckPoints": [convert_str(x) for x in (tk["defense"].get("selfCheckPoints") or [])],
                "deployLogs": [convert_str(x) for x in (tk["defense"].get("deployLogs") or [])],
                "interview": {
                    "role": convert_str(tk["defense"]["interview"]["role"]),
                    "question": convert_str(tk["defense"]["interview"]["question"]),
                    "options": {
                        o["id"]: {
                            "label": convert_str(o["label"]),
                            "explanation": convert_str(o["explanation"]),
                        }
                        for o in tk["defense"]["interview"]["options"]
                    },
                },
            },
            "blueprint": convert_obj(tk["blueprint"]),
        }

    js_content = (
        "// Auto-generated by tools/build_zh_hans.py using OpenCC (tw2sp). Do not edit manually.\n"
        "(function (root, factory) {\n"
        "  if (typeof module === 'object' && module.exports) {\n"
        "    module.exports = factory();\n"
        "  } else {\n"
        "    root.CloudAgentOps = root.CloudAgentOps || {};\n"
        "    root.CloudAgentOps.I18N_PACKS = root.CloudAgentOps.I18N_PACKS || {};\n"
        "    root.CloudAgentOps.I18N_PACKS['zh-Hans'] = factory();\n"
        "  }\n"
        "})(typeof globalThis !== 'undefined' ? globalThis : this, function () {\n"
        "  'use strict';\n"
        "  return " + json.dumps(pack, ensure_ascii=False, indent=2) + ";\n"
        "});\n"
    )
    OUT_RPG.write_text(js_content, encoding="utf-8")
    print(f"Generated {OUT_RPG} ({len(pack['tickets'])} tickets)")


def build_v3_pack():
    dump_cmd = [
        "node",
        "-e",
        "const t = require('./src/data/tracks.js'); const r = require('./src/data/radar-feed.js'); console.log(JSON.stringify({OCTALYSIS_DRIVES:t.OCTALYSIS_DRIVES,WORLDS:t.WORLDS,ALL_MODULES:t.ALL_MODULES,EVOLUTION_META:r.EVOLUTION_META,RADAR_ITEMS:r.RADAR_ITEMS}));",
    ]
    data = json.loads(subprocess.check_output(dump_cmd, cwd=str(ROOT), text=True))

    pack = {
        "octalysis": {
            d["id"]: {"name": convert_str(d["name"]), "desc": convert_str(d["desc"])}
            for d in data["OCTALYSIS_DRIVES"]
        },
        "worlds": {
            w["id"]: {
                "badge": convert_str(w["badge"]),
                "title": convert_str(w["title"]),
                "subtitle": convert_str(w["subtitle"]),
                "updatePolicy": convert_str(w["updatePolicy"]),
            }
            for w in data["WORLDS"]
        },
        "evolutionMeta": {
            "cadenceLabel": convert_str(data["EVOLUTION_META"]["cadenceLabel"]),
            "csPolicy": convert_str(data["EVOLUTION_META"]["csPolicy"]),
            "aiPolicy": convert_str(data["EVOLUTION_META"]["aiPolicy"]),
        },
        "radarItems": {
            it["id"]: {
                "topicLabel": convert_str(it["topicLabel"]),
                "title": convert_str(it["title"]),
                "summary": convert_str(it["summary"]),
                "firstPrincipleHint": convert_str(it.get("firstPrincipleHint", "")),
            }
            for it in data["RADAR_ITEMS"]
        },
        "modules": {},
    }

    for mod in data["ALL_MODULES"]:
        pack["modules"][mod["id"]] = {
            "trackName": convert_str(mod["trackName"]),
            "level": convert_str(mod["level"]),
            "title": convert_str(mod["title"]),
            "subtitle": convert_str(mod["subtitle"]),
            "firstPrinciple": convert_str(mod["firstPrinciple"]),
            "analogy": convert_str(mod["analogy"]),
            "coreQuestions": [convert_str(q) for q in mod["coreQuestions"]],
            "drill": {
                "prompt": convert_str(mod["drill"]["prompt"]),
                "reflectionPrompt": convert_str(mod["drill"]["reflectionPrompt"]),
                "options": {
                    o["id"]: {
                        "label": convert_str(o["label"]),
                        "explanation": convert_str(o["explanation"]),
                    }
                    for o in mod["drill"]["options"]
                },
            },
            "blueprint": {
                "takeaway": convert_str(mod["blueprint"]["takeaway"]),
                "pitfall": convert_str(mod["blueprint"]["pitfall"]),
            },
            "openResources": [
                {
                    "label": convert_str(r["label"]),
                    "url": r["url"].replace("/zh-hant/", "/zh-hans/"),
                    "source": r["source"],
                }
                for r in mod["openResources"]
            ],
        }

    js_content = (
        "// Auto-generated by tools/build_zh_hans.py using OpenCC (tw2sp). Do not edit manually.\n"
        "(function (root, factory) {\n"
        "  if (typeof module === 'object' && module.exports) {\n"
        "    module.exports = factory();\n"
        "  } else {\n"
        "    root.CloudAgentOps = root.CloudAgentOps || {};\n"
        "    root.CloudAgentOps.I18N_PACKS = root.CloudAgentOps.I18N_PACKS || {};\n"
        "    root.CloudAgentOps.I18N_PACKS.v3ZhHans = factory();\n"
        "  }\n"
        "})(typeof globalThis !== 'undefined' ? globalThis : this, function () {\n"
        "  'use strict';\n"
        "  return " + json.dumps(pack, ensure_ascii=False, indent=2) + ";\n"
        "});\n"
    )
    OUT_V3.write_text(js_content, encoding="utf-8")
    print(f"Generated {OUT_V3} ({len(pack['modules'])} modules)")


def main():
    build_rpg_pack()
    build_v3_pack()


if __name__ == "__main__":
    main()
