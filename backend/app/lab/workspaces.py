"""One private ShopLite instance per learner (or per anonymous browser), kept in memory.

State is a playground: it resets on request, after inactivity, or when the server restarts.
"""
import threading
import time
from collections import OrderedDict, deque
from dataclasses import dataclass, field

from .practice_api import PracticeAPI

MAX_WORKSPACES = 2000
IDLE_SECONDS = 6 * 3600


@dataclass
class Workspace:
    api: PracticeAPI = field(default_factory=PracticeAPI)
    log: deque = field(default_factory=lambda: deque(maxlen=200))
    used: float = field(default_factory=time.monotonic)
    lock: threading.Lock = field(default_factory=threading.Lock)
    recent: deque = field(default_factory=lambda: deque(maxlen=120))
    v2: object | None = None  # ShopLite v2 (buggy_api.BuggyAPI), made on first use


_spaces: "OrderedDict[str, Workspace]" = OrderedDict()
_guard = threading.Lock()


def get(key: str) -> Workspace:
    now = time.monotonic()
    with _guard:
        ws = _spaces.get(key)
        if ws is None or now - ws.used > IDLE_SECONDS:
            ws = _spaces[key] = Workspace()
        _spaces.move_to_end(key)
        ws.used = now
        while len(_spaces) > MAX_WORKSPACES:
            _spaces.popitem(last=False)
        return ws


def reset(key: str) -> None:
    with _guard:
        _spaces.pop(key, None)
