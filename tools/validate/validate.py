#!/usr/bin/env python3
"""Validate .mbmap.json maps against SPEC.md.

Files of the deprecated version 1 (.mbmap, legacy/v1/SPEC.md on the legacy branch) are also
read, so they can be checked before tools/migrate/migrate.py converts them.

Usage: python tools/validate/validate.py [PATH ...]   (defaults to maps/ and examples/)

Exits with 1 if any file has errors. Warnings are printed but do not fail.
Standard library only.
"""

from __future__ import annotations

import csv
import datetime
import json
import re
import sys
import unicodedata
from dataclasses import dataclass, replace
from pathlib import Path

AREAS = {"coil", "discrete", "input", "holding"}
BIT_AREAS = {"coil", "discrete"}
ACCESS_BY_AREA = {
    "coil": {"R", "W", "RW"},
    "discrete": {"R"},
    "input": {"R"},
    "holding": {"R", "W", "RW"},
}
TYPE_REGISTERS = {
    "bool": 0,
    "int16": 1, "uint16": 1,
    "int32": 2, "uint32": 2, "float32": 2,
    "int64": 4, "uint64": 4, "float64": 4,
    "string": None,
}
BYTE_ORDERS = {"ABCD", "CDAB", "BADC", "DCBA"}
SENTINEL_RANGES = {
    "int16": (-(2**15), 2**15 - 1),
    "uint16": (0, 2**16 - 1),
    "int32": (-(2**31), 2**31 - 1),
    "uint32": (0, 2**32 - 1),
    "int64": (-(2**63), 2**63 - 1),
    "uint64": (0, 2**64 - 1),
}
REQUIRED_META = ("mbmap", "vendor", "model")
REQUIRED_COLUMNS = ("name", "area", "address", "type")
KNOWN_COLUMNS = {
    "name", "group", "area", "address", "type", "length", "scale", "scale_factor", "offset",
    "write_min", "write_max", "reference",
    "unit", "access", "byte_order", "bit", "bits", "enum", "description",
}
META_KEY_RE = re.compile(r"^[a-z0-9_]+$")
SLUG_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def parse_int(text: str) -> int | None:
    """Decimal or 0x hex integer, as allowed in `address`."""
    try:
        if text.lower().startswith("0x"):
            return int(text[2:], 16)
        if re.fullmatch(r"[+-]?[0-9]+", text):
            return int(text, 10)
    except ValueError:
        pass
    return None


def int_in(lo: int, hi: int):
    def check(v: str) -> bool:
        n = parse_int(v) if not v.lower().startswith("0x") else None
        return n is not None and lo <= n <= hi
    return check


def one_of(*values: str):
    allowed = {v.lower() for v in values}
    return lambda v: v.lower() in allowed


WEBSITE = re.compile(r"(https?://)?[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+(:[0-9]+)?(/\S*)?")


def is_website(v: str) -> bool:
    return WEBSITE.fullmatch(v) is not None


META_RULES = {
    "mbmap": one_of("1"),
    "vendor_website": is_website,
    "protocol": one_of("tcp", "rtu", "tcp+rtu"),
    "unit_id": int_in(0, 255),
    "port": int_in(1, 65535),
    "baudrate": int_in(1, 10_000_000),
    "parity": one_of("N", "E", "O"),
    "databits": one_of("7", "8"),
    "stopbits": one_of("1", "2"),
    "byte_order": one_of(*BYTE_ORDERS),
    "address_base": one_of("0", "1"),
    "max_read_registers": int_in(1, 125),
    "max_read_bits": int_in(1, 2000),
}


def is_number(text: str) -> bool:
    try:
        float(text)
    except ValueError:
        return False
    return text.lower() not in {"nan", "inf", "-inf", "+inf", "infinity", "-infinity"}


def valid_sentinels(type_name: str, text: str) -> bool:
    if type_name not in SENTINEL_RANGES or not valid_enum(text):
        return False
    lo, hi = SENTINEL_RANGES[type_name]
    return all(lo <= parse_int(pair.partition("=")[0].strip()) <= hi for pair in text.split("|"))


def valid_reference(typ: str, bits: int | None, text: str, length: int | None) -> bool:
    """Whether `text` is a raw value that a row of this type can hold."""
    if bits is not None:
        n = parse_int(text)
        return n is not None and 0 <= n < (1 << bits)
    if typ == "bool":
        return text.lower() in {"0", "1", "true", "false"}
    if typ in SENTINEL_RANGES:
        n = parse_int(text)
        lo, hi = SENTINEL_RANGES[typ]
        return n is not None and lo <= n <= hi
    if typ in ("float32", "float64"):
        return is_number(text)
    if typ == "string":
        return length is None or len(text) <= 2 * length
    return False


def valid_enum(text: str) -> bool:
    for pair in text.split("|"):
        value, sep, label = pair.partition("=")
        if not sep or parse_int(value.strip()) is None or not label.strip():
            return False
    return True


@dataclass(frozen=True)
class Diagnostic:
    severity: str  # "error" | "warning"
    line: int | str | None  # line (version 1, or JSON syntax), JSON Pointer (version 2), or None
    code: str
    message: str


def describe(loc: int | str | None) -> str:
    if isinstance(loc, int):
        return f"line {loc}"
    return loc or "the file"


class Checker:
    def __init__(self) -> None:
        self.out: list[Diagnostic] = []

    def error(self, loc: int | str | None, code: str, msg: str) -> None:
        self.out.append(Diagnostic("error", loc, code, msg))

    def warn(self, loc: int | str | None, code: str, msg: str) -> None:
        self.out.append(Diagnostic("warning", loc, code, msg))

    def errors(self) -> int:
        return sum(d.severity == "error" for d in self.out)


# A row before the rules: where it is, and its cells as version 1 text.
Row = tuple[int | str, dict[str, str]]


def check_text(text: str) -> list[Diagnostic]:
    """All diagnostics for the contents of one map file, of either version."""
    ck = Checker()
    if text.startswith("﻿"):
        text = text[1:]
    # A version 2 file is a JSON object; a version 1 line never starts with '{'.
    v2 = text.lstrip().startswith("{")
    parsed = (read_v2 if v2 else read_v1)(text, ck)
    if parsed is not None:
        check_rows(ck, *parsed, v2=v2)
    if v2:
        # Version 2 names these codes after keys, not CSV cells.
        return [replace(d, code=V2_CODES.get(d.code, d.code)) for d in ck.out]
    return ck.out


V2_CODES = {"empty-cell": "missing-key", "missing-meta": "missing-key", "unknown-column": "unknown-key"}


def read_v1(text: str, ck: Checker) -> tuple[dict[str, str], list[Row]] | None:
    meta: dict[str, str] = {}
    header: list[str] | None = None
    sep = ","
    rows: list[Row] = []

    for lineno, raw in enumerate(text.splitlines(), start=1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue

        if line.startswith("@"):
            if header is not None:
                ck.error(lineno, "meta-after-header", "metadata after the header")
                continue
            key, eq, value = line[1:].partition("=")
            key, value = key.strip(), value.strip()
            if not eq or not META_KEY_RE.match(key):
                ck.error(lineno, "malformed-meta", f"malformed metadata line: {line!r}")
            elif key in meta:
                ck.error(lineno, "duplicate-meta", f"duplicate metadata key @{key}")
            else:
                meta[key] = value
                rule = META_RULES.get(key)
                if key.startswith("sentinel_"):
                    if not valid_sentinels(key[len("sentinel_"):], value):
                        ck.error(lineno, "bad-sentinel", f"invalid sentinel table @{key}")
                elif key.startswith("enum_") and len(key) > 5:
                    if not valid_enum(value):
                        ck.error(lineno, "bad-enum", f"malformed table @{key} (expected 0=Off|1=On)")
                elif rule and not rule(value):
                    ck.error(lineno, "bad-meta-value", f"invalid value for @{key}: {value!r}")
            continue

        if header is None:
            # A file saved with ';' is not valid; say so instead of a bare missing-column.
            semicolon_hint = ";" in line and "," not in line
            header = [c.strip().lower() for c in next(csv.reader([line], delimiter=sep))]
            seen: set[str] = set()
            for col in header:
                if col in seen:
                    ck.error(lineno, "duplicate-column", f"duplicate column {col!r}")
                seen.add(col)
            for col in REQUIRED_COLUMNS:
                if col not in header:
                    hint = " (fields are separated by commas; this line uses ';')" if semicolon_hint else ""
                    ck.error(lineno, "missing-column", f"header is missing required column {col!r}{hint}")
            continue

        fields = [f.strip() for f in next(csv.reader([line], delimiter=sep))]
        if len(fields) > len(header):
            ck.error(lineno, "too-many-fields", f"row has {len(fields)} fields, header has {len(header)}")
            continue
        fields += [""] * (len(header) - len(fields))
        # With a duplicated column, the first occurrence wins.
        row: dict[str, str] = {}
        for col, val in zip(header, fields):
            row.setdefault(col, val)
        rows.append((lineno, row))

    for key in REQUIRED_META:
        if key not in meta:
            ck.error(None, "missing-meta", f"missing required metadata @{key}")
    if header is None:
        ck.error(None, "no-header", "no header line")
        return None
    for col in dict.fromkeys(header):
        if col not in KNOWN_COLUMNS and not col.startswith("x_"):
            ck.warn(None, "unknown-column", f"unknown column {col!r} (custom columns should start with 'x_')")
    if any(col not in header for col in REQUIRED_COLUMNS):
        return None
    return meta, rows


# ---- version 2 (JSON, SPEC.md)

V2_ORDERS = {"big", "little"}
V2_TEXT_META = {"vendor", "model", "vendor_website", "description", "firmware", "source"}
V2_VERSION_KEYS = ("firmware_min", "firmware_max")
ROLES = {"model", "firmware", "serial"}
VERSION_RE = re.compile(r"^[0-9]+(\.[0-9]+)*$")
DATE_RE = re.compile(r"^[0-9]{4}(-[0-9]{2}(-[0-9]{2})?)?$")
URL_RE = re.compile(r"^https?://\S+$")


def parse_version(text: str) -> tuple[int, ...] | None:
    """A version string (SPEC.md 3.2) as numbers, or None."""
    return tuple(int(p) for p in text.split(".")) if VERSION_RE.match(text) else None


def max_before_min(hi: tuple[int, ...], lo: tuple[int, ...]) -> bool:
    """Whether every version up to `hi` is older than `lo`. A bound covers
    every version that starts with it, so max "2" still reaches 2.9."""
    for i, h in enumerate(hi):
        low = lo[i] if i < len(lo) else 0
        if h != low:
            return h < low
    return False


# A firmware range: (min, max), either side None when open.
FwRange = tuple[tuple[int, ...] | None, tuple[int, ...] | None]


def ranges_meet(a: FwRange, b: FwRange) -> bool:
    """Whether two firmware ranges have a version in common."""
    if a[1] is not None and b[0] is not None and max_before_min(a[1], b[0]):
        return False
    if b[1] is not None and a[0] is not None and max_before_min(b[1], a[0]):
        return False
    return True


def valid_date(text: str) -> bool:
    if not DATE_RE.match(text):
        return False
    parts = [int(p) for p in text.split("-")] + [1, 1]
    try:
        datetime.date(parts[0], parts[1], parts[2])
    except ValueError:
        return False
    return True
V2_INT_META = {"unit_id", "port", "baudrate", "databits", "stopbits", "address_base",
               "max_read_registers", "max_read_bits"}
V2_EXACT = {"protocol": {"tcp", "rtu", "tcp+rtu"}, "parity": {"N", "E", "O"}}
V2_TEXT_COLS = {"name", "group", "unit", "description", "scale_factor", "comment"}
V2_INT_COLS = {"address", "length", "bit", "bits"}
V2_NUM_COLS = {"scale", "offset", "write_min", "write_max"}
V2_KNOWN_COLS = KNOWN_COLUMNS | {"word_order", "comment"}
JOIN_ORDER = {("big", "big"): "ABCD", ("little", "big"): "BADC",
              ("big", "little"): "CDAB", ("little", "little"): "DCBA"}
ENUM_NAME_RE = re.compile(r"^[a-z0-9_]+$")


class DuplicateKey(ValueError):
    """Input Python's json module accepts but a map cannot hold: a repeated key, NaN or Infinity."""


def no_duplicates(pairs: list[tuple[str, object]]) -> dict:
    out: dict = {}
    for key, value in pairs:
        if key in out:
            raise DuplicateKey(f"duplicate key {key!r}")
        out[key] = value
    return out


def not_json_constant(name: str) -> None:
    """NaN and Infinity are accepted by Python's json module but are not JSON."""
    raise DuplicateKey(f"{name} is not a JSON number")


def child(pointer: str, key: object) -> str:
    return f"{pointer}/{str(key).replace('~', '~0').replace('/', '~1')}"


def json_kind(value: object) -> str:
    if value is None:
        return "null"
    return {bool: "a boolean", int: "a number", float: "a number", str: "a string",
            list: "an array", dict: "an object"}[type(value)]


def is_json_number(value: object) -> bool:
    return isinstance(value, (int, float)) and not isinstance(value, bool)


def as_text(value: object) -> str:
    """A JSON scalar as version 1 cell text."""
    if isinstance(value, bool):
        return "true" if value else "false"
    return str(value)


def v2_table(ck: Checker, at: str, value: object, code: str, lo: int | None = None, hi: int | None = None) -> bool:
    if not isinstance(value, dict) or not value:
        ck.error(at, code, "expected a non-empty object of value -> label")
        return False
    seen: set[int] = set()
    for key, label in value.items():
        n = parse_int(key)
        if (n is None or n in seen or not isinstance(label, str) or not label.strip()
                or (lo is not None and not lo <= n <= hi)):
            ck.error(child(at, key), code, f"{key!r} is not a valid value with a label, or repeats a value")
            return False
        seen.add(n)
    return True


IDENTIFY_TYPES = ("uint8", "uint16", "string")


def is_whole(value: object, low: int, high: int | None = None) -> bool:
    return (isinstance(value, int) and not isinstance(value, bool)
            and value >= low and (high is None or value <= high))


def check_identify(ck: Checker, at: str, value: object, meta: dict[str, str]) -> None:
    """The `identify` block: Report Slave ID (FC17) or Read Device Identification (FC43), SPEC.md 4.8."""
    if not isinstance(value, dict):
        ck.error(at, "bad-json-type", f"expected an object, found {json_kind(value)}")
        return
    function = value.get("function")
    if function not in (17, 43) or isinstance(function, bool):
        ck.error(child(at, "function"), "bad-identify", "function must be 17 (Report Slave ID) or 43 (Read Device Identification)")
        function = None
    fields = value.get("fields")
    if not isinstance(fields, list) or not fields:
        ck.error(child(at, "fields"), "bad-identify", "fields must be a non-empty array")
        return
    roles: set[str] = set()
    for i, field in enumerate(fields):
        here = child(child(at, "fields"), i)
        if not isinstance(field, dict):
            ck.error(here, "bad-identify", "a field must be an object")
            continue
        name = field.get("name")
        if not isinstance(name, str) or not name.strip():
            ck.error(child(here, "name"), "bad-identify", "a field needs a non-empty name")
        if function == 43:
            if not is_whole(field.get("object"), 0, 255):
                ck.error(child(here, "object"), "bad-identify", "object must be a whole number from 0 to 255")
            for key in ("offset", "type", "length"):
                if key in field:
                    ck.error(child(here, key), "bad-identify", f"{key} is only used with function 17")
        elif function == 17:
            if not is_whole(field.get("offset"), 0):
                ck.error(child(here, "offset"), "bad-identify", "offset must be a whole number from 0")
            typ = field.get("type")
            if typ not in IDENTIFY_TYPES:
                ck.error(child(here, "type"), "bad-identify", 'type must be "uint8", "uint16" or "string"')
            if typ == "string" and not is_whole(field.get("length"), 1):
                ck.error(child(here, "length"), "bad-identify", "a string field needs a length in bytes, from 1")
            if "object" in field:
                ck.error(child(here, "object"), "bad-identify", "object is only used with function 43")
        role = field.get("role")
        if role is not None:
            if role not in ROLES:
                ck.error(child(here, "role"), "bad-identify", 'role must be "model", "firmware" or "serial"')
            elif role in roles and role != "firmware":
                ck.error(child(here, "role"), "bad-identify", f'only one field can have the role "{role}"')
            roles.add(str(role))
        enum = field.get("enum")
        if enum is not None and function == 43:
            ck.error(child(here, "enum"), "bad-identify", "enum is only used with function 17")
        elif isinstance(enum, str):
            if f"enum_{enum}" not in meta:
                ck.error(child(here, "enum"), "bad-identify", f"no enum table named {enum!r}")
        elif isinstance(enum, dict):
            v2_table(ck, child(here, "enum"), enum, "bad-identify")
        elif enum is not None:
            ck.error(child(here, "enum"), "bad-identify", "enum must be a table name or an object")


# The functions `function_reads` may use. Each one only reads, takes no request
# data and has an answer whose length SPEC.md fixes. Add one only with all three.
READ_FUNCTIONS = {7: "Read Exception Status"}


def check_function_reads(ck: Checker, at: str, value: object, meta: dict[str, str]) -> None:
    """The `function_reads` list: reads with other function codes, SPEC.md 4.11."""
    code = "bad-function-read"
    if not isinstance(value, list):
        ck.error(at, "bad-json-type", f"expected an array, found {json_kind(value)}")
        return
    if not value:
        ck.error(at, code, "function_reads cannot be empty; leave it out")
        return
    seen: set[int] = set()

    def check_texts(here: str, item: dict, what: str) -> None:
        name = item.get("name")
        if not isinstance(name, str) or not name.strip():
            ck.error(child(here, "name"), code, f"{what} needs a non-empty name")
        if "description" in item and not isinstance(item["description"], str):
            ck.error(child(here, "description"), code, "description must be a string")

    for i, read in enumerate(value):
        here = child(at, i)
        if not isinstance(read, dict):
            ck.error(here, code, "a read must be an object")
            continue
        check_texts(here, read, "a read")
        function = read.get("function")
        if not is_whole(function, 0) or function not in READ_FUNCTIONS:
            ck.error(child(here, "function"), code, "function must be 7 (Read Exception Status)")
        elif function in seen:
            ck.error(child(here, "function"), code, f"function {function} is listed twice")
        else:
            seen.add(function)
        if "request" in read:
            ck.error(child(here, "request"), code, "a read takes no request data")
        fields = read.get("fields")
        if not isinstance(fields, list) or not fields:
            ck.error(child(here, "fields"), code, "fields must be a non-empty array")
            continue
        for j, field in enumerate(fields):
            there = child(child(here, "fields"), j)
            if not isinstance(field, dict):
                ck.error(there, code, "a field must be an object")
                continue
            check_texts(there, field, "a field")
            bit = field.get("bit")
            if "bit" in field and not is_whole(bit, 0, 7):
                ck.error(child(there, "bit"), code, "bit must be a whole number from 0 to 7")
            if "bits" in field:
                bits = field["bits"]
                if "bit" not in field:
                    ck.error(child(there, "bits"), code, "bits needs a bit")
                elif not is_whole(bits, 1, 8) or (is_whole(bit, 0, 7) and bit + bits > 8):
                    ck.error(child(there, "bits"), code, "bit + bits must stay within the 8 bits of the byte")
            if "enum" in field:
                enum = field["enum"]
                if isinstance(enum, str):
                    if f"enum_{enum}" not in meta:
                        ck.error(child(there, "enum"), code, f"no enum table named {enum!r}")
                elif isinstance(enum, dict):
                    v2_table(ck, child(there, "enum"), enum, code)
                else:
                    ck.error(child(there, "enum"), code, "enum must be a table name or an object")


PART_BIT_WIDTHS = {"uint16": 16, "uint32": 32, "uint64": 64}


def check_bit_parts(ck: Checker, at: str, value: list, width: int, meta: dict[str, str]) -> None:
    """The parts of an unsigned integer register (SPEC.md 4.10): bit fields of one word."""
    used: list[tuple[int, int, str]] = []  # first bit, end bit, name
    for i, part in enumerate(value):
        here = child(at, i)
        if not isinstance(part, dict):
            ck.error(here, "bad-json-type", f"expected an object, found {json_kind(part)}")
            continue
        name = part.get("name")
        if not isinstance(name, str):
            ck.error(child(here, "name"), "bad-json-type" if "name" in part else "bad-parts",
                     "a part needs a name" if "name" not in part else f"expected a string, found {json_kind(name)}")
            continue
        if not name.strip():
            ck.error(child(here, "name"), "bad-parts", "a part needs a non-empty name")
        stray = next((k for k in ("offset", "length", "type") if k in part), None)
        if stray is not None:
            ck.error(child(here, stray), "bad-parts", f"a part of a numeric register is a bit field and has no {stray!r}")
            continue
        if "bit" not in part:
            ck.error(here, "bad-parts", f"part {name!r} needs a bit")
            continue
        fields: dict[str, int] = {}
        for key, default in (("bit", None), ("bits", 1)):
            raw = part.get(key, default)
            if not is_json_number(raw):
                ck.error(child(here, key), "bad-json-type", f"expected an integer, found {json_kind(raw)}")
                break
            if not isinstance(raw, int) or isinstance(raw, bool) or raw < (0 if key == "bit" else 1):
                ck.error(child(here, key), "bad-parts", f"{key} must be a whole number from {0 if key == 'bit' else 1}, not {raw!r}")
                break
            fields[key] = raw
        else:
            first, count = fields["bit"], fields["bits"]
            enum = part.get("enum")
            if enum is not None:
                if not isinstance(enum, str):
                    ck.error(child(here, "enum"), "bad-json-type", f"expected a table name, found {json_kind(enum)}")
                elif f"enum_{enum}" not in meta:
                    ck.error(child(here, "enum"), "unknown-enum", f"no enum table named {enum!r}")
            if first + count > width:
                ck.error(here, "bad-parts", f"part {name!r} ends at bit {first + count}, beyond the {width} bits of the register")
                continue
            clash = next((n for s0, e0, n in used if first < e0 and s0 < first + count), None)
            if clash is not None:
                ck.error(here, "bad-parts", f"part {name!r} overlaps part {clash!r}")
                continue
            used.append((first, first + count, name))


def check_parts(ck: Checker, at: str, value: object, row: dict[str, str], meta: dict[str, str]) -> None:
    """The parts of a register (SPEC.md 4.10): named values inside one block or one word."""
    if not isinstance(value, list):
        ck.error(at, "bad-json-type", f"expected an array of objects, found {json_kind(value)}")
        return
    if not value:
        ck.error(at, "bad-parts", "parts cannot be empty")
        return
    reg_type = row.get("type", "").lower()
    if reg_type in PART_BIT_WIDTHS:
        check_bit_parts(ck, at, value, PART_BIT_WIDTHS[reg_type], meta)
        return
    size = parse_int(row.get("length", "")) if reg_type == "string" else None
    if size is None or size < 1:
        ck.error(at, "bad-parts", "parts are only for a string register with a valid length, or an unsigned integer register")
        return
    used: list[tuple[int, int, str]] = []  # start, end, name
    for i, part in enumerate(value):
        here = child(at, i)
        if not isinstance(part, dict):
            ck.error(here, "bad-json-type", f"expected an object, found {json_kind(part)}")
            continue
        name = part.get("name")
        if not isinstance(name, str):
            ck.error(child(here, "name"), "bad-json-type" if "name" in part else "bad-parts",
                     "a part needs a name" if "name" not in part else f"expected a string, found {json_kind(name)}")
            continue
        if not name.strip():
            ck.error(child(here, "name"), "bad-parts", "a part needs a non-empty name")
        offset = part.get("offset")
        if "offset" not in part:
            ck.error(here, "bad-parts", f"part {name!r} needs an offset")
            continue
        if not is_json_number(offset):
            ck.error(child(here, "offset"), "bad-json-type", f"expected an integer, found {json_kind(offset)}")
            continue
        if not isinstance(offset, int) or isinstance(offset, bool) or offset < 0:
            ck.error(child(here, "offset"), "bad-parts", f"offset must be a whole number from 0, not {offset!r}")
            continue
        typ = part.get("type", "string")
        if not isinstance(typ, str):
            ck.error(child(here, "type"), "bad-json-type", f"expected a string, found {json_kind(typ)}")
            continue
        if typ == "bool" or typ not in TYPE_REGISTERS:
            ck.error(child(here, "type"), "bad-parts", f"unknown or unsupported part type {typ!r}")
            continue
        count = TYPE_REGISTERS[typ]
        if typ == "string":
            length = part.get("length")
            if "length" not in part:
                ck.error(here, "bad-parts", f"string part {name!r} needs a length")
                continue
            if not is_json_number(length):
                ck.error(child(here, "length"), "bad-json-type", f"expected an integer, found {json_kind(length)}")
                continue
            if not isinstance(length, int) or isinstance(length, bool) or length < 1:
                ck.error(child(here, "length"), "bad-parts", f"length must be a whole number from 1, not {length!r}")
                continue
            count = length
        if offset + count > size:
            ck.error(here, "bad-parts", f"part {name!r} ends at register {offset + count}, beyond the {size} of the block")
            continue
        clash = next((n for s0, e0, n in used if offset < e0 and s0 < offset + count), None)
        if clash is not None:
            ck.error(here, "bad-parts", f"part {name!r} overlaps part {clash!r}")
            continue
        used.append((offset, offset + count, name))


def read_v2(text: str, ck: Checker) -> tuple[dict[str, str], list[Row]] | None:
    try:
        doc = json.loads(text, object_pairs_hook=no_duplicates, parse_constant=not_json_constant)
    except DuplicateKey as exc:
        ck.error(None, "not-json", f"not a valid JSON document: {exc}")
        return None
    except json.JSONDecodeError as exc:
        # Parsers place syntax errors differently, so the position is only in the message.
        ck.error(None, "not-json", f"not a valid JSON document: {exc.msg} (line {exc.lineno}, column {exc.colno})")
        return None
    if not isinstance(doc, dict):
        ck.error(None, "not-json", "the document is not a JSON object")
        return None

    def wrong_type(at: str, expected: str, value: object) -> None:
        ck.error(at, "bad-json-type", f"expected {expected}, found {json_kind(value)}")

    # Metadata in version 1 spelling, so check_rows applies the same rules.
    meta: dict[str, str] = {}
    order = {"byte_order": "big", "word_order": "big"}
    for key, value in doc.items():
        at = child("", key)
        if key == "$schema":
            continue
        if key == "model" and isinstance(value, str) and " / " in value:
            ck.warn(at, "model-list", "model is the name shown to people: give a family or series name "
                    "and list each device in models")
        if key == "mbmap":
            if value != 2 or isinstance(value, bool):
                ck.error(at, "bad-meta-value", f"this validator supports mbmap 2, found {value!r}")
            meta[key] = "2"
        elif key in V2_TEXT_META or key in V2_EXACT:
            if not isinstance(value, str):
                wrong_type(at, "a string", value)
                continue
            meta[key] = value
            rule = META_RULES.get(key)
            if (key in V2_EXACT and value not in V2_EXACT[key]) or (rule and not rule(value)):
                ck.error(at, "bad-meta-value", f"invalid value for {key}: {value!r}")
        elif key in V2_INT_META:
            if not (isinstance(value, str) or is_json_number(value)):
                wrong_type(at, "an integer", value)
                continue
            meta[key] = as_text(value)
            if not META_RULES[key](meta[key]):
                ck.error(at, "bad-meta-value", f"invalid value for {key}: {value!r}")
        elif key in order:
            if not isinstance(value, str):
                wrong_type(at, "a string", value)
            elif value not in V2_ORDERS:
                ck.error(at, "bad-meta-value", f'{key} must be "big" or "little", not {value!r}')
            else:
                order[key] = value
        elif key == "enums":
            if not isinstance(value, dict):
                wrong_type(at, "an object", value)
                continue
            for name, table in value.items():
                if not ENUM_NAME_RE.match(name):
                    ck.error(child(at, name), "bad-enum", f"invalid enum name {name!r} (a-z, 0-9, _)")
                v2_table(ck, child(at, name), table, "bad-enum")
                meta[f"enum_{name}"] = "(table)"  # defined, so rows using it are not reported twice
        elif key == "sentinels":
            if not isinstance(value, dict):
                wrong_type(at, "an object", value)
                continue
            for type_name, table in value.items():
                lo, hi = SENTINEL_RANGES.get(type_name, (None, None))
                if lo is None:
                    ck.error(child(at, type_name), "bad-sentinel", f"no sentinels for type {type_name!r}")
                else:
                    v2_table(ck, child(at, type_name), table, "bad-sentinel", lo, hi)
        elif key == "notes":
            if not isinstance(value, list) or not all(isinstance(n, str) for n in value):
                wrong_type(at, "an array of strings", value)
        elif key == "models":
            if not isinstance(value, list):
                wrong_type(at, "an array of strings", value)
                continue
            for i, item in enumerate(value):
                if not isinstance(item, str):
                    wrong_type(child(at, i), "a string", item)
                elif not item.strip():
                    ck.error(child(at, i), "bad-meta-value", "a model name cannot be empty")
            if not value:
                ck.error(at, "bad-meta-value", "models cannot be empty; leave it out to use model")
        elif key == "revision":
            if not is_json_number(value):
                wrong_type(at, "an integer", value)
            elif not isinstance(value, int) or value < 1:
                ck.error(at, "bad-meta-value", f"revision must be a whole number from 1, not {value!r}")
        elif key == "revised":
            if not isinstance(value, str):
                wrong_type(at, "a string", value)
            elif len(value) != 10 or not valid_date(value):
                ck.error(at, "bad-meta-value", f"revised must be a date YYYY-MM-DD, not {value!r}")
        elif key in V2_VERSION_KEYS:
            if not isinstance(value, str):
                wrong_type(at, "a version string", value)
            elif parse_version(value) is None:
                ck.error(at, "bad-version", f"{key} {value!r} is not a version like 2.1")
            else:
                meta[key] = value
        elif key == "sources":
            if not isinstance(value, list):
                wrong_type(at, "an array of objects", value)
                continue
            for i, source in enumerate(value):
                check_source(ck, child(at, i), source)
        elif key == "registers":
            if not isinstance(value, list):
                wrong_type(at, "an array", value)
        elif key in ("identify", "function_reads"):
            pass  # checked after the loop, once every enum table is known
        else:
            meta[key] = as_text(value)  # x_ and unknown keys
    meta["byte_order"] = JOIN_ORDER[order["byte_order"], order["word_order"]]
    if "identify" in doc:
        check_identify(ck, "/identify", doc["identify"], meta)
    if "function_reads" in doc:
        check_function_reads(ck, "/function_reads", doc["function_reads"], meta)
    lo, hi = (parse_version(meta.get(k, "")) for k in V2_VERSION_KEYS)
    if lo and hi and max_before_min(hi, lo):
        ck.error("/firmware_min", "bad-firmware-range",
                 f"firmware_min {meta['firmware_min']} is after firmware_max {meta['firmware_max']}")

    for key in ("mbmap", "vendor", "model", "registers"):
        if key not in doc:
            ck.error(None, "missing-meta", f"missing required key {key!r}")
    registers = doc.get("registers")
    if not isinstance(registers, list):
        return None

    warned: set[str] = set()
    rows: list[Row] = []
    for i, reg in enumerate(registers):
        at = f"/registers/{i}"
        if not isinstance(reg, dict):
            wrong_type(at, "an object", reg)
            continue
        row: dict[str, str] = {}
        reg_order: dict[str, str] = {}
        for key, value in reg.items():
            here = child(at, key)
            if key in V2_TEXT_COLS:
                if isinstance(value, str):
                    row[key] = value
                else:
                    wrong_type(here, "a string", value)
            elif key in ("area", "type", "access"):
                if not isinstance(value, str):
                    wrong_type(here, "a string", value)
                    continue
                exact = value.upper() if key == "access" else value.lower()
                if value != exact:
                    code = {"area": "bad-area", "type": "bad-type", "access": "bad-access"}[key]
                    ck.error(here, code, f"{key} {value!r} must be written {exact!r}")
                row[key] = value
            elif key in V2_INT_COLS:
                if isinstance(value, str) or is_json_number(value):
                    row[key] = as_text(value)
                else:
                    wrong_type(here, "an integer", value)
            elif key in V2_NUM_COLS:
                if is_json_number(value):
                    row[key] = as_text(value)
                else:
                    wrong_type(here, "a number", value)
            elif key == "reference":
                if isinstance(value, (str, bool)) or is_json_number(value):
                    row[key] = as_text(value)
                else:
                    wrong_type(here, "a number, boolean or string", value)
            elif key in ("byte_order", "word_order"):
                if not isinstance(value, str):
                    wrong_type(here, "a string", value)
                elif value not in V2_ORDERS:
                    ck.error(here, "bad-byte-order", f'{key} must be "big" or "little", not {value!r}')
                else:
                    reg_order[key] = value
            elif key == "read_alone":
                if isinstance(value, bool):
                    row[key] = "true" if value else "false"
                else:
                    wrong_type(here, "a boolean", value)
            elif key == "read_group":
                if not isinstance(value, str):
                    wrong_type(here, "a string", value)
                elif not value.strip():
                    ck.error(here, "bad-read", "read_group must not be empty")
                else:
                    row[key] = value
            elif key == "parts":
                pass  # checked after the keys of the register, once its type and length are known
            elif key in V2_VERSION_KEYS or key == "role":
                if isinstance(value, str):
                    row[key] = value
                else:
                    wrong_type(here, "a string", value)
            elif key == "enum":
                if isinstance(value, str):
                    row[key] = f"@{value}"
                elif isinstance(value, dict):
                    v2_table(ck, here, value, "bad-enum")
                else:
                    wrong_type(here, "a table name or an object", value)
            else:
                if not key.startswith("x_") and key not in warned:
                    warned.add(key)
                    ck.warn(here, "unknown-column", f"unknown key {key!r} (custom keys should start with 'x_')")
                row[key] = as_text(value)
        if "parts" in reg:
            check_parts(ck, child(at, "parts"), reg["parts"], row, meta)
        if reg_order:
            row["byte_order"] = JOIN_ORDER[
                reg_order.get("byte_order", order["byte_order"]),
                reg_order.get("word_order", order["word_order"]),
            ]
        rows.append((at, row))
    return meta, rows


def check_source(ck: Checker, at: str, source: object) -> None:
    """One item of `sources` (SPEC.md 3.3)."""
    if not isinstance(source, dict):
        ck.error(at, "bad-source", "a source must be an object with a title")
        return
    title = source.get("title")
    if not isinstance(title, str) or not title.strip():
        ck.error(child(at, "title"), "bad-source", "a source needs a non-empty title")
    for key in ("version", "note"):
        if key in source and not isinstance(source[key], str):
            ck.error(child(at, key), "bad-source", f"{key} must be a string")
    date = source.get("date")
    if date is not None and not (isinstance(date, str) and valid_date(date)):
        ck.error(child(at, "date"), "bad-source", f"date must be YYYY, YYYY-MM or YYYY-MM-DD, not {date!r}")
    url = source.get("url")
    if url is not None and not (isinstance(url, str) and URL_RE.match(url)):
        ck.error(child(at, "url"), "bad-source", f"url must be an http(s):// URL, not {url!r}")
    accessed = source.get("accessed")
    if accessed is not None and not (isinstance(accessed, str) and len(accessed) == 10 and valid_date(accessed)):
        ck.error(child(at, "accessed"), "bad-source", f"accessed must be a date YYYY-MM-DD, not {accessed!r}")
    sha = source.get("sha256")
    if sha is not None and not (isinstance(sha, str) and re.fullmatch(r"[0-9A-Fa-f]{64}", sha)):
        ck.error(child(at, "sha256"), "bad-source", "sha256 must be 64 hex digits")


# ---- rules shared by both versions

def check_rows(ck: Checker, meta: dict[str, str], rows: list[Row], v2: bool = False) -> None:
    if not rows:
        ck.warn(None, "no-rows", "no register rows")

    base = 1 if meta.get("address_base") == "1" else 0
    names: dict[str, list[tuple[int | str, FwRange]]] = {}
    spans: list[tuple[str, int, int, int, str]] = []  # area, start, end, row index, name
    ranges: dict[int, FwRange] = {}  # row index -> its firmware range (version 2)
    file_range: FwRange = (
        (parse_version(meta.get("firmware_min", "")), parse_version(meta.get("firmware_max", "")))
        if v2 else (None, None))
    roles_seen: set[str] = set()
    locs: list[int | str] = [loc for loc, _ in rows]
    valid: dict[str, tuple[str, bool, str]] = {}  # name -> type, bit field, scale_factor
    scaled: list[tuple[int | str, str, str]] = []  # location, type, scale_factor

    for index, (lineno, row) in enumerate(rows):
        get = lambda col: row.get(col, "")  # noqa: E731
        name, area, typ = get("name"), get("area").lower(), get("type").lower()
        errors_before = ck.errors()

        empty = [c for c in REQUIRED_COLUMNS if not get(c)]
        if empty:
            for col in empty:
                ck.error(lineno, "empty-cell", f"missing or empty required field {col!r}")
            continue

        fw: FwRange = (None, None)
        if v2:
            fw = check_firmware(ck, lineno, row, file_range)
            ranges[index] = fw

        # Registers of different firmware versions may share a name.
        same = next((loc for loc, other in names.get(name, []) if ranges_meet(fw, other)), None)
        if same is not None:
            ck.warn(lineno, "duplicate-name", f"name {name!r} already used at {describe(same)}")
        names.setdefault(name, []).append((lineno, fw))

        if area not in AREAS:
            ck.error(lineno, "bad-area", f"unknown area {row['area']!r}")
            continue
        if typ not in TYPE_REGISTERS:
            ck.error(lineno, "bad-type", f"unknown type {row['type']!r}")
            continue
        address = parse_int(row["address"])
        if address is None:
            ck.error(lineno, "bad-address", f"invalid address {row['address']!r}")
            continue
        if area in BIT_AREAS and typ != "bool":
            ck.error(lineno, "type-area", f"area {area!r} only holds bool values")
            continue

        bit = get("bit")
        bits = get("bits")
        bitfield = False
        if bits:
            if not int_in(1, 16)(bits) or typ != "uint16" or area in BIT_AREAS or not bit:
                ck.error(lineno, "bad-bits", f"invalid bit field: bits={bits!r}")
            elif not int_in(0, 15)(bit):
                ck.error(lineno, "bad-bit", f"invalid bit {bit!r}")
            elif int(bit) + int(bits) > 16:
                ck.error(lineno, "bad-bits", f"bit {bit} + bits {bits} exceeds 16")
            else:
                bitfield = True
        elif typ == "bool" and area not in BIT_AREAS:
            if not bit:
                ck.error(lineno, "missing-bit", "bool in a register area needs a 'bit' (0-15)")
            elif not int_in(0, 15)(bit):
                ck.error(lineno, "bad-bit", f"invalid bit {bit!r}")
        elif bit:
            ck.warn(lineno, "unused-bit", "'bit' is only used for bool in input/holding; ignored")

        count = TYPE_REGISTERS[typ]
        length = get("length")
        length_ok = True
        if typ == "string":
            if not length:
                ck.error(lineno, "missing-length", "string needs a 'length' (registers)")
                length_ok = False
            elif not int_in(1, 65536)(length):
                ck.error(lineno, "bad-length", f"invalid length {length!r}")
                length_ok = False
            else:
                count = int(length)
        count = max(count or 0, 1)

        wire = address - base
        if wire < 0:
            ck.error(lineno, "address-range", f"address {address} is below address_base={base}")
        elif length_ok and wire + count > 65536:
            ck.error(lineno, "address-range", "value goes beyond address 65535")

        access = (get("access") or "R").upper()
        if access not in ACCESS_BY_AREA[area]:
            ck.error(lineno, "bad-access", f"access {access!r} is not allowed for area {area!r}")

        order = get("byte_order").upper()
        if order and order not in BYTE_ORDERS:
            ck.error(lineno, "bad-byte-order", f"invalid byte_order {row['byte_order']!r}")

        for col in ("scale", "offset", "write_min", "write_max"):
            if get(col) and not is_number(row[col]):
                ck.error(lineno, "bad-number", f"{col} is not a number: {row[col]!r}")

        lo, hi = get("write_min"), get("write_max")
        if lo and hi and is_number(lo) and is_number(hi) and float(lo) > float(hi):
            ck.error(lineno, "bad-write-limit", f"write_min {lo} is greater than write_max {hi}")
        if (lo or hi) and (typ in ("bool", "string") or access == "R"):
            ck.warn(lineno, "unused-write-limit", "write_min/write_max have no effect on this row")

        ref = get("reference")
        if ref:
            if access == "W":
                ck.error(lineno, "bad-reference", "reference on a row that cannot be read")
            elif not valid_reference(typ, int(bits) if bitfield else None, ref, int(length) if typ == "string" and length_ok and length else None):
                ck.error(lineno, "bad-reference", f"invalid reference {ref!r} for type {typ}")

        role = get("role") if v2 else ""
        if role:
            if role not in ROLES:
                ck.error(lineno, "bad-role", f'role must be "model", "firmware" or "serial", not {role!r}')
            elif access == "W":
                ck.error(lineno, "bad-role", "a register with a role must be readable")
            elif role in roles_seen and role != "firmware":
                ck.error(lineno, "bad-role", f'only one register can have the role "{role}"')
            roles_seen.add(role)

        enum = get("enum")
        if enum.startswith("@"):
            if f"enum_{enum[1:]}" not in meta:
                ck.error(lineno, "unknown-enum", f"no enum table named {enum[1:]!r}")
        elif enum and not valid_enum(enum):
            ck.error(lineno, "bad-enum", f"malformed enum {enum!r} (expected 0=Off|1=On)")

        # Rows with errors are left out of the overlap check. Bits of the same
        # register (bool + bit) are meant to share it.
        row_ok = ck.errors() == errors_before
        if row_ok and not (typ == "bool" and area not in BIT_AREAS) and not bitfield:
            spans.append((area, wire, wire + count, index, name))
        if row_ok:
            sf = get("scale_factor")
            valid.setdefault(name, (typ, bitfield, sf))
            if sf:
                scaled.append((lineno, typ, sf))

    # A scale factor names an integer register of the file that does not
    # itself depend on a scale factor.
    for lineno, typ, sf in scaled:
        if sf not in valid:
            ck.error(lineno, "unknown-scale-factor", f"no register named {sf!r} for the scale factor")
            continue
        sf_type, sf_bitfield, sf_sf = valid[sf]
        if typ in ("bool", "string"):
            ck.error(lineno, "bad-scale-factor", f"{typ} values cannot have a scale factor")
        elif sf_type in ("bool", "string", "float32", "float64") or sf_bitfield:
            ck.error(lineno, "bad-scale-factor", f"scale factor {sf!r} must be a whole integer register")
        elif sf_sf:
            ck.error(lineno, "bad-scale-factor", f"scale factor {sf!r} has a scale factor itself")

    spans.sort()
    for i, (a2, s2, _e2, i2, n2) in enumerate(spans):
        for a1, s1, e1, i1, n1 in reversed(spans[:i]):
            # Rows that start at the same address are alternative readings
            # of the same data, not an overlap.
            if (a1 == a2 and s1 != s2 and s2 < e1
                    and ranges_meet(ranges.get(i1, (None, None)), ranges.get(i2, (None, None)))):
                ck.warn(locs[i2], "overlap", f"{n2!r} overlaps {n1!r} ({describe(locs[i1])})")
                break


def check_firmware(ck: Checker, loc: int | str, row: dict[str, str], file_range: FwRange) -> FwRange:
    """A register's firmware range (SPEC.md 3.2); an invalid one counts as open."""
    bounds = []
    for key in V2_VERSION_KEYS:
        text = row.get(key, "")
        version = parse_version(text) if text else None
        if text and version is None:
            ck.error(loc, "bad-version", f"{key} {text!r} is not a version like 2.1")
        bounds.append(version)
    lo, hi = bounds
    if lo and hi and max_before_min(hi, lo):
        ck.error(loc, "bad-firmware-range", f"firmware_min {row['firmware_min']} is after firmware_max {row['firmware_max']}")
        return (None, None)
    if (lo or hi) and not ranges_meet((lo, hi), file_range):
        ck.warn(loc, "firmware-outside-map", "this register's firmware range is outside the map's, so it never applies")
    return (lo, hi)


def check_file(path: Path) -> list[Diagnostic]:
    try:
        text = path.read_bytes().decode("utf-8")
    except UnicodeDecodeError:
        return [Diagnostic("error", None, "not-utf8", "file is not valid UTF-8")]
    return check_text(text)


def check_location(path: Path) -> list[Diagnostic]:
    """Files in maps/ must live at maps/<vendor>/<model>.mbmap.json with lowercase slugs."""
    parts = path.as_posix().split("/")
    if "maps" not in parts:
        return []
    rel = parts[parts.index("maps") + 1:]
    if len(rel) == 2 and rel[1].endswith(".mbmap.json") and all(
            SLUG_RE.match(p) for p in (rel[0], rel[1].removesuffix(".mbmap.json"))):
        return []
    return [Diagnostic("error", None, "bad-location",
                       "maps must be at maps/<vendor-slug>/<model-slug>.mbmap.json (lowercase, a-z 0-9 -)")]


def vendor_key(name: str) -> str:
    """Vendor name without case, accents, spaces or punctuation ("DENT Instruments" == "Dent Instruments")."""
    plain = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]", "", plain)


def check_vendor_folders(files: list[Path]) -> list[tuple[Path, Diagnostic]]:
    """Across the library: one folder per vendor, and one spelling of the vendor per folder."""
    folders: dict[str, dict[str, list[Path]]] = {}   # folder -> vendor -> files
    keys: dict[str, set[str]] = {}                   # vendor key -> folders
    for f in files:
        parts = f.as_posix().split("/")
        if "maps" not in parts or len(parts) - parts.index("maps") != 3:
            continue
        try:
            vendor = json.loads(f.read_text(encoding="utf-8")).get("vendor")
        except (ValueError, OSError):
            continue
        if not isinstance(vendor, str) or not vendor.strip():
            continue
        folder = parts[parts.index("maps") + 1]
        folders.setdefault(folder, {}).setdefault(vendor, []).append(f)
        keys.setdefault(vendor_key(vendor), set()).add(folder)
    out: list[tuple[Path, Diagnostic]] = []
    for folder, vendors in sorted(folders.items()):
        if len(vendors) > 1:
            names = ", ".join(f'"{v}"' for v in sorted(vendors))
            for f in sorted(p for ps in vendors.values() for p in ps):
                out.append((f, Diagnostic("error", "vendor", "bad-vendor-folder",
                                          f"maps/{folder}/ holds more than one vendor name ({names}): use one spelling")))
    for key, fs in sorted(keys.items()):
        if len(fs) > 1:
            where = ", ".join(f"maps/{x}/" for x in sorted(fs))
            for folder in sorted(fs):
                for f in sorted(p for ps in folders[folder].values() for p in ps):
                    out.append((f, Diagnostic("error", "vendor", "bad-vendor-folder",
                                              f"the same vendor is in more than one folder ({where}): keep its maps in one folder")))
    return out


def main(argv: list[str]) -> int:
    targets = [Path(a) for a in argv] or [Path("maps"), Path("examples")]
    files: list[Path] = []
    for t in targets:
        if t.is_dir():
            files += sorted(f for f in t.rglob("*") if f.name.endswith((".mbmap", ".mbmap.json")))
        elif t.is_file():
            files.append(t)
        else:
            print(f"warning: {t} not found", file=sys.stderr)

    errors = warnings = 0
    library: dict[Path, list[Diagnostic]] = {}
    for f, d in check_vendor_folders(files):
        library.setdefault(f, []).append(d)
    for f in files:
        diags = check_file(f) + check_location(f) + library.get(f, [])
        diags.sort(key=lambda d: (isinstance(d.line, str), d.line or 0, d.severity))
        for d in diags:
            where = f"{f}:{d.line}" if isinstance(d.line, int) else f"{f}#{d.line}" if d.line else str(f)
            print(f"{d.severity}: {where}: {d.message} [{d.code}]")
        errors += sum(d.severity == "error" for d in diags)
        warnings += sum(d.severity == "warning" for d in diags)

    print(f"\n{len(files)} file(s), {errors} error(s), {warnings} warning(s)")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
