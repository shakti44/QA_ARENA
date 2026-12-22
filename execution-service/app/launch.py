"""Starts one sandboxed step: new session, resource limits, then exec (same process, so the limits stick).

Usage: python -I launch.py '<json limits>' -- argv...
Kept tiny and separate so the service never forks with preexec_fn from a threaded server.
"""
import json
import os
import resource
import sys

limits = json.loads(sys.argv[1])
argv = sys.argv[sys.argv.index("--") + 1:]
os.setsid()
for name, (soft, hard) in limits.items():
    resource.setrlimit(getattr(resource, name), (soft, hard))
os.execv(argv[0], argv)
