"""Portable parameter/return types for function challenges, and how each maps to Python and Java."""
import json

# type -> (Python annotation, Java type)
TYPES = {
    "int": ("int", "int"),
    "long": ("int", "long"),  # whole numbers beyond the Java int range
    "float": ("float", "double"),
    "bool": ("bool", "boolean"),
    "str": ("str", "String"),
    "str?": ("str | None", "String"),
    "list[int]": ("list[int]", "List<Integer>"),
    "list[float]": ("list[float]", "List<Double>"),
    "list[str]": ("list[str]", "List<String>"),
    "list[list[int]]": ("list[list[int]]", "List<List<Integer>>"),
    "dict[str,int]": ("dict[str, int]", "Map<String, Integer>"),
    "dict[str,str]": ("dict[str, str]", "Map<String, String>"),
}


def java_literal(value, t: str) -> str:
    """A Java expression for a JSON value of the given type (inputs are embedded in the generated Main.java)."""
    if t == "int":
        return str(int(value))
    if t == "long":
        return f"{int(value)}L"
    if t == "float":
        return repr(float(value))
    if t == "bool":
        return "true" if value else "false"
    if t in ("str", "str?"):
        return "null" if value is None else json.dumps(value, ensure_ascii=True)
    if t == "list[int]":
        return "H.list(" + ", ".join(str(int(v)) for v in value) + ")"
    if t == "list[float]":
        return "H.list(" + ", ".join(repr(float(v)) for v in value) + ")"
    if t == "list[str]":
        return "H.list(" + ", ".join(java_literal(v, "str") for v in value) + ")"
    if t == "list[list[int]]":
        return "H.list(" + ", ".join(java_literal(v, "list[int]") for v in value) + ")"
    if t in ("dict[str,int]", "dict[str,str]"):
        vt = "int" if t.endswith("int]") else "str"
        return "H.map(" + ", ".join(f"{java_literal(k, 'str')}, {java_literal(v, vt)}" for k, v in value.items()) + ")"
    raise ValueError(f"unsupported type {t}")


def same(expected, actual, unordered: bool = False) -> bool:
    """JSON-level equality; floats within 1e-6; `unordered` compares top-level lists as multisets."""
    if unordered and isinstance(expected, list) and isinstance(actual, list):
        key = lambda v: json.dumps(v, sort_keys=True)  # noqa: E731
        return len(expected) == len(actual) and all(same(e, a) for e, a in zip(sorted(expected, key=key), sorted(actual, key=key)))
    if isinstance(expected, bool) or isinstance(actual, bool):
        return expected is actual
    if isinstance(expected, (int, float)) and isinstance(actual, (int, float)):
        return abs(expected - actual) <= 1e-6
    if isinstance(expected, list) and isinstance(actual, list):
        return len(expected) == len(actual) and all(same(e, a) for e, a in zip(expected, actual))
    if isinstance(expected, dict) and isinstance(actual, dict):
        return expected.keys() == actual.keys() and all(same(expected[k], actual[k]) for k in expected)
    return expected == actual
