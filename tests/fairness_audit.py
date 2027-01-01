#!/usr/bin/env python3
"""Policy, ToS-safety, TOC/orphan, Bindings XML, Places alias, and size audit for WildSummons."""

from pathlib import Path
import re
import struct
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
ADDON = ROOT / "WildSummons"
TOC = ADDON / "WildSummons.toc"
BINDINGS = ADDON / "Bindings.xml"
INIT_LUA = ADDON / "Core" / "Init.lua"
PLACES_LUA = ADDON / "Core" / "Places.lua"
MEDIA_DIR = ADDON / "Media"

MAX_CODE_BYTES = 540 * 1024
MAX_MEDIA_BYTES = 1600 * 1024

EXPECTED_MEDIA = (
    "logo64.tga",
    "pin_drop.tga",
    "mini_azeroth.tga",
)

BANNED_NAMES = (
    "doc porter",
    "bloodthirsty demon",
    "jmy kargath",
)

BANNED_VIP_PATTERNS = [
    (re.compile(r"\bIsVig\b", re.IGNORECASE), "banned VIP function IsVig"),
    (re.compile(r"\bIsCreator\b", re.IGNORECASE), "banned creator function IsCreator"),
    (re.compile(r"\bVigStanding\b", re.IGNORECASE), "banned routing function VigStanding"),
    (re.compile(r"\bPickBefore\b", re.IGNORECASE), "banned routing function PickBefore"),
    (re.compile(r"\bProofCheck\b", re.IGNORECASE), "banned proof function ProofCheck"),
    (re.compile(r"\bvigProofs\b", re.IGNORECASE), "banned identifier vigProofs"),
]

BANNED_TOS_APIS = [
    "AcceptTrade",
    "SetTradeMoney",
    "PickupTradeMoney",
    "AddTradeMoney",
    "SendMail",
    "RunMacro",
    "RunMacroText",
    "RunScript",
    "CastSpell",
    "CastSpellByName",
    "CastSpellByID",
    "UseAction",
    "UseItemByName",
    "UseContainerItem",
    "TargetUnit",
    "TargetByName",
    "FocusUnit",
    "AssistUnit",
    "MoveForwardStart",
    "JumpOrAscendStart",
    "TurnLeftStart",
    "TurnRightStart",
    "loadstring",
    "loadfile",
    "dofile",
    "getfenv",
    "setfenv",
]
BANNED_TOS_PATTERNS = [
    (re.compile(rf"\b{api}\b"), f"ToS-unsafe/banned API {api}")
    for api in BANNED_TOS_APIS
]
LOAD_CALL_PATTERN = re.compile(r"\bload\s*\(")

SEND_CHAT_PATTERN = re.compile(r"\bSendChatMessage\b")
SEND_CHAT_ALLOWED = {"Adapters/PublicChat.lua"}

DYNAMIC_GLOBAL_PATTERN = re.compile(r"(?:\b_G|\(\s*_G\s*\))\s*\[")
RAW_GLOBAL_ANY_PATTERN = re.compile(r"\braw(?:get|set)\s*\(\s*\(*\s*_G\b")
RAW_GLOBAL_CALL_PATTERN = re.compile(r"\braw(?:get|set)\s*\(\s*\(*\s*_G\s*\)*\s*,\s*([^,\)\n]+)")
RAW_GLOBAL_ALLOWLIST = (
    re.compile(r"""^["']ChatFrame["']\s*\.\."""),
    re.compile(r"""^["']ChatFrame\d+["']$"""),
    re.compile(r"""^["']BINDING_NAME_CLICK\s+"""),
)

ZERO_NUM = r"[+-]?(?:0[xX]0+(?:\.0*)?(?:[pP][+-]?\d+)?|(?:0+(?:\.0*)?|\.0+)(?:[eE][+-]?\d+)?)"
SET_ALPHA_ZERO_PATTERN = re.compile(
    rf"[:.]SetAlpha\s*\(\s*(?:[^,\)\n]+,\s*)?{ZERO_NUM}\s*\)"
)

SUMUNION_FORBIDDEN_PATTERNS = [
    (re.compile(r"\bSummonersUnionDB\b"), "disallowed SummonersUnionDB reference"),
    (re.compile(r"\bKeepUnionChannelLast\b"), "disallowed KeepUnionChannelLast reference"),
    (re.compile(r"\bSwapChatChannelsByChannelIndex\b"), "disallowed SwapChatChannelsByChannelIndex call"),
    (re.compile(r"""1~Q(?:~|["'])"""), "disallowed 1~Q query payload"),
    (re.compile(r"1~[FRXYB]~"), "disallowed SUMUNION flag/sync payload 1~[FRXYB]~"),
]


LONG_BRACKET_OPEN = re.compile(r"\[(=*)\[")


def strip_lua_comments_and_strings(src: str, keep_strings: bool = False) -> str:
    """Remove Lua comments and (unless keep_strings) quoted strings so checks avoid prose."""
    out = []
    i = 0
    n = len(src)
    while i < n:
        ch = src[i]
        if src.startswith("--", i):
            m = LONG_BRACKET_OPEN.match(src, i + 2)
            if m:
                closer = "]" + m.group(1) + "]"
                end = src.find(closer, m.end())
                i = n if end == -1 else end + len(closer)
            else:
                end = src.find("\n", i + 2)
                i = n if end == -1 else end
            out.append(" ")
        elif ch == "[":
            m = LONG_BRACKET_OPEN.match(src, i)
            if m:
                closer = "]" + m.group(1) + "]"
                end = src.find(closer, m.end())
                end_pos = n if end == -1 else end + len(closer)
                out.append(src[i:end_pos] if keep_strings else '""')
                i = end_pos
            else:
                out.append(ch)
                i += 1
        elif ch in ('"', "'"):
            quote = ch
            start = i
            i += 1
            while i < n:
                if src[i] == "\\" and i + 1 < n:
                    i += 2
                    continue
                if src[i] == quote:
                    i += 1
                    break
                i += 1
            out.append(src[start:i] if keep_strings else '""')
        else:
            out.append(ch)
            i += 1
    return "".join(out)


LUA_52_53_STDLIB_PATTERNS = [
    (re.compile(r"\btable\s*\.\s*unpack\b"), "Lua 5.2+ 'table.unpack'"),
    (re.compile(r"\btable\s*\.\s*move\b"), "Lua 5.3+ 'table.move'"),
    (re.compile(r"\butf8\s*\."), "Lua 5.3+ 'utf8.*'"),
    (re.compile(r"\bstring\s*\.\s*pack\b"), "Lua 5.3+ 'string.pack'"),
    (re.compile(r"\bstring\s*\.\s*unpack\b"), "Lua 5.3+ 'string.unpack'"),
    (re.compile(r"\bbit32\s*\."), "Lua 5.2+ 'bit32.*'"),
]


def check_lua_51_keywords(path: Path, code: str) -> list[str]:
    """Quick Lua 5.2+/5.3+ construct check; full syntax is verified by fengari."""
    errs = []
    if re.search(r"\bgoto\b", code):
        errs.append(f"{path.name}: Lua 5.2+ 'goto' keyword found")
    if re.search(r"::[A-Za-z_]\w*::", code):
        errs.append(f"{path.name}: Lua 5.2+ label '::name::' found")
    if "//" in code:
        errs.append(f"{path.name}: Lua 5.3+ floor division '//' found")
    if re.search(r"<<|>>", code):
        errs.append(f"{path.name}: Lua 5.3+ bitwise shift '<<'/'>>' found")
    if "&" in code:
        errs.append(f"{path.name}: Lua 5.3+ bitwise AND '&' found")
    if "|" in code:
        errs.append(f"{path.name}: Lua 5.3+ bitwise OR '|' found")
    if re.search(r"~(?!=)", code):
        errs.append(f"{path.name}: Lua 5.3+ bitwise operator '~' found")
    for pat, desc in LUA_52_53_STDLIB_PATTERNS:
        if pat.search(code):
            errs.append(f"{path.name}: {desc} found")
    return errs


def norm_place_token(text: str) -> str:
    t = text.lower()
    t = t.replace("'", "").replace("`", "")
    t = re.sub(r"[\x00-\x1f\x7f!\"#$%&'()*+,\-./:;<=>?@\[\\\]^_`{|}~]", " ", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def parse_lua_string_literals(expr: str) -> list[str]:
    vals: list[str] = []
    for m in re.finditer(r'"((?:[^"\\]|\\.)*)"|\'((?:[^\'\\]|\\.)*)\'', expr):
        raw = m.group(1) if m.group(1) is not None else m.group(2)
        vals.append(raw.replace('\\"', '"').replace("\\'", "'"))
    return vals


def check_places_collisions(places_path: Path) -> list[str]:
    errs: list[str] = []
    if not places_path.exists():
        return [f"Missing {places_path.relative_to(ROOT)}"]
    src = places_path.read_text(encoding="utf-8")
    cat_m = re.search(r"\blocal\s+CATALOG\s*=\s*\{(.*?)\r?\n\}", src, re.DOTALL)
    if not cat_m:
        return ["Places.lua: could not locate CATALOG table"]
    catalog_body = cat_m.group(1)
    p_call_re = re.compile(
        r'P\(\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"([^"]+)"'
        r'(?:\s*,\s*\{([^}]*)\})?\s*\)'
    )
    entries = list(p_call_re.finditer(catalog_body))
    if not entries:
        return ["Places.lua: no CATALOG P(...) entries parsed"]
    total_p_calls = len(re.findall(r"\bP\s*\(", strip_lua_comments_and_strings(catalog_body)))
    if len(entries) != total_p_calls:
        errs.append(
            f"Places.lua: parsed {len(entries)} CATALOG P(...) entries, but found {total_p_calls} P(...) calls"
        )

    seen_tokens: dict[str, str] = {}
    for m in entries:
        key_raw, name_raw = m.group(1), m.group(2)
        aliases_raw = parse_lua_string_literals(m.group(6) or "")
        tokens = set()
        for candidate in (key_raw, name_raw, *aliases_raw):
            tok = norm_place_token(candidate)
            if tok:
                tokens.add(tok)
        stripped_key = re.sub(r"^the\s+", "", norm_place_token(key_raw))
        if stripped_key:
            tokens.add(stripped_key)
        for tok in sorted(tokens):
            owner = seen_tokens.get(tok)
            if owner is not None and owner != key_raw:
                errs.append(f"Places.lua alias collision on '{tok}': '{owner}' vs '{key_raw}'")
            else:
                seen_tokens[tok] = key_raw
    return errs


def audit_lua_source(label: str, raw: str, rel_posix: str = "") -> list[str]:
    errs: list[str] = []
    code = strip_lua_comments_and_strings(raw)
    code_with_strings = strip_lua_comments_and_strings(raw, keep_strings=True)

    lower = raw.lower()
    for banned in BANNED_NAMES:
        if banned in lower:
            errs.append(f"{label}: contains banned hardcoded name '{banned}'")
    for pat, desc in BANNED_VIP_PATTERNS:
        if pat.search(raw):
            errs.append(f"{label}: contains {desc}")
    for pat, desc in BANNED_TOS_PATTERNS:
        if pat.search(raw):
            errs.append(f"{label}: contains {desc}")
    if LOAD_CALL_PATTERN.search(code):
        errs.append(f"{label}: ToS-unsafe/banned API load()")

    if SEND_CHAT_PATTERN.search(code) and rel_posix not in SEND_CHAT_ALLOWED:
        errs.append(f"{label}: SendChatMessage only allowed in {sorted(SEND_CHAT_ALLOWED)}")

    if DYNAMIC_GLOBAL_PATTERN.search(code):
        errs.append(f"{label}: disallowed dynamic _G[...] lookup")

    for m in RAW_GLOBAL_ANY_PATTERN.finditer(code_with_strings):
        cm = RAW_GLOBAL_CALL_PATTERN.match(code_with_strings, m.start())
        arg2 = cm.group(1).strip() if cm else ""
        if not any(pat.match(arg2) for pat in RAW_GLOBAL_ALLOWLIST):
            errs.append(f"{label}: disallowed rawget/rawset(_G, ...) call")
            break

    if SET_ALPHA_ZERO_PATTERN.search(code):
        errs.append(f"{label}: disallowed SetAlpha(0) call")

    for pat, desc in SUMUNION_FORBIDDEN_PATTERNS:
        if pat.search(code_with_strings):
            errs.append(f"{label}: {desc}")

    errs.extend(check_lua_51_keywords(Path(label), code))
    return errs


def check_bindings_xml(bindings_path: Path, toc_rel_set: set[str]) -> tuple[list[str], int]:
    errs: list[str] = []
    if not bindings_path.exists():
        return [f"Missing {bindings_path.relative_to(ROOT)}"], 0
    if "Bindings.xml" in toc_rel_set:
        errs.append("WildSummons.toc must NOT list Bindings.xml (WoW auto-loads it)")
    raw = bindings_path.read_text(encoding="utf-8")
    try:
        root = ET.fromstring(raw)
        if root.tag != "Bindings":
            errs.append(f"Bindings.xml root tag must be <Bindings>, got <{root.tag}>")
        else:
            for child in root:
                if child.tag != "Binding":
                    errs.append(f"Bindings.xml disallowed child tag <{child.tag}>")
            for idx, elem in enumerate(root.iter("Binding"), 1):
                body = (elem.text or "").strip()
                if body:
                    bname = elem.attrib.get("name", f"#{idx}")
                    errs.extend(audit_lua_source(f"Bindings.xml[{bname}]", body, "Bindings.xml"))
    except ET.ParseError as exc:
        errs.append(f"Bindings.xml invalid XML: {exc}")
    return errs, bindings_path.stat().st_size


def check_media(media_dir: Path) -> tuple[list[str], int, int]:
    errs: list[str] = []
    if not media_dir.exists():
        return [f"Missing media directory {media_dir.relative_to(ROOT)}"], 0, 0
    tga_files = sorted(media_dir.glob("*.tga"))
    tga_names = {p.name for p in tga_files}
    for req in EXPECTED_MEDIA:
        if req not in tga_names:
            errs.append(f"Missing expected texture Media/{req}")
    total_media_bytes = 0
    for p in tga_files:
        data = p.read_bytes()
        total_media_bytes += len(data)
        if len(data) < 18:
            errs.append(f"Media/{p.name}: invalid TGA (<18 bytes)")
            continue
        w, h = struct.unpack("<HH", data[12:16])
        if w <= 0 or h <= 0 or (w & (w - 1)) != 0 or (h & (h - 1)) != 0:
            errs.append(f"Media/{p.name}: non-power-of-two dimensions {w}x{h}")
    if total_media_bytes >= MAX_MEDIA_BYTES:
        errs.append(f"Media total {total_media_bytes} bytes exceeds {MAX_MEDIA_BYTES} bytes")
    return errs, len(tga_files), total_media_bytes


def main() -> int:
    errors: list[str] = []

    if not TOC.exists():
        print(f"FAIL: missing TOC {TOC}")
        return 1

    toc_text = TOC.read_text(encoding="utf-8")
    toc_ver_m = re.search(r"^##\s*Version:\s*(\S+)", toc_text, re.MULTILINE)
    toc_version = toc_ver_m.group(1).strip() if toc_ver_m else ""
    if not toc_version:
        errors.append("WildSummons.toc missing ## Version:")

    init_ver = ""
    if INIT_LUA.exists():
        init_text = INIT_LUA.read_text(encoding="utf-8")
        init_ver_m = re.search(r"""\bOS\.VERSION\s*=\s*(["'])([^"']+)\1""", init_text)
        init_ver = init_ver_m.group(2).strip() if init_ver_m else ""
        if not init_ver:
            errors.append("Core/Init.lua missing OS.VERSION")
    else:
        errors.append("Missing Core/Init.lua")

    if toc_version and init_ver and toc_version != init_ver:
        errors.append(f"Version mismatch: WildSummons.toc={toc_version} vs OS.VERSION={init_ver}")

    toc_lines = [
        line.strip()
        for line in toc_text.splitlines()
        if line.strip() and not line.strip().startswith("#")
    ]
    if not toc_lines:
        errors.append("WildSummons.toc lists no Lua files")

    toc_rel_posix = [rel.replace("\\", "/") for rel in toc_lines]
    toc_rel_set = set(toc_rel_posix)
    for rel in toc_rel_posix:
        if not rel.lower().endswith(".lua"):
            errors.append(f"WildSummons.toc lists non-Lua file: {rel}")
        if not (ADDON / rel).exists():
            errors.append(f"TOC file missing on disk: {rel}")

    lua_files = sorted(ADDON.rglob("*.lua"))
    disk_lua_rel = {lf.relative_to(ADDON).as_posix() for lf in lua_files}
    for orphan in sorted(disk_lua_rel - toc_rel_set):
        errors.append(f"Orphan Lua file not listed in WildSummons.toc: {orphan}")

    bindings_errs, bindings_bytes = check_bindings_xml(BINDINGS, toc_rel_set)
    errors.extend(bindings_errs)

    total_code_bytes = TOC.stat().st_size + bindings_bytes
    for lf in lua_files:
        rel_posix = lf.relative_to(ADDON).as_posix()
        raw = lf.read_text(encoding="utf-8")
        total_code_bytes += lf.stat().st_size
        errors.extend(audit_lua_source(rel_posix, raw, rel_posix))

    errors.extend(check_places_collisions(PLACES_LUA))
    media_errs, media_count, media_bytes = check_media(MEDIA_DIR)
    errors.extend(media_errs)

    if total_code_bytes >= MAX_CODE_BYTES:
        errors.append(
            f"Total code size {total_code_bytes} bytes ({total_code_bytes / 1024:.1f} KiB) "
            f"exceeds limit {MAX_CODE_BYTES} bytes ({MAX_CODE_BYTES // 1024} KiB)"
        )

    if errors:
        print("FAIRNESS AUDIT FAILED:")
        for e in errors:
            print(f"  - {e}")
        return 1

    print(
        f"FAIRNESS AUDIT PASSED: v{toc_version}, {len(lua_files)} Lua files ({len(toc_lines)} TOC, 0 orphans), "
        f"Bindings.xml valid, 0 Places collisions, "
        f"code={total_code_bytes} B ({total_code_bytes / 1024:.1f} KiB < {MAX_CODE_BYTES // 1024} KiB), "
        f"media={media_count} TGAs ({media_bytes} B / {media_bytes / 1024:.1f} KiB < {MAX_MEDIA_BYTES // 1024} KiB), "
        f"0 banned names/VIP/ToS APIs."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
