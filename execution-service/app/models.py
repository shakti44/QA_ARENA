from typing import Literal

from pydantic import BaseModel, Field, field_validator

NAME = r"^[A-Za-z_][A-Za-z0-9_]{0,40}\.(py|java)$"


class Limits(BaseModel):
    wall_s: float = Field(10, gt=0, le=30)
    cpu_s: int = Field(8, ge=1, le=25)
    mem_mb: int = Field(256, ge=64, le=1024)
    output_kb: int = Field(64, ge=1, le=256)


class Job(BaseModel):
    """One program run. `kind` decides the command; the caller can't pass arbitrary commands.
    `browser` is pytest with Selenium, Playwright and a headless Chromium available (still no internet)."""
    kind: Literal["python", "pytest", "java", "browser"]
    files: dict[str, str]
    main: str = Field("main.py", pattern=NAME)
    stdin: str = Field("", max_length=200_000)
    limits: Limits = Limits()

    @field_validator("files")
    @classmethod
    def check_files(cls, files: dict[str, str]) -> dict[str, str]:
        import re
        if not 1 <= len(files) <= 10:
            raise ValueError("between 1 and 10 files")
        for name, body in files.items():
            if not re.match(NAME, name):
                raise ValueError(f"bad file name {name!r}")
            if len(body) > 100_000:
                raise ValueError(f"{name} is larger than 100 KB")
        return files


class Result(BaseModel):
    status: Literal["ok", "error", "timeout", "memory", "compile_error", "output_limit", "internal"]
    exit_code: int | None
    stdout: str
    stderr: str
    duration_ms: int
    runner: str
