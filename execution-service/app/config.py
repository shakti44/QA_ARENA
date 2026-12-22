from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    exec_token: str = ""
    exec_runner: Literal["docker", "macos-sandbox"] = "docker"
    exec_python_image: str = "qa-arena-exec-python:1"
    exec_java_image: str = "qa-arena-exec-java:1"
    exec_browser_image: str = "qa-arena-exec-browser:1"
    exec_python_runtime: str = ".runtime"
    exec_java_home: str = ""
    # macos-sandbox browser runs: Playwright's browser folder, and a Chrome build plus the chromedriver that matches it
    exec_playwright_browsers: str = ""
    exec_chrome_bin: str = ""
    exec_chromedriver: str = ""
    max_concurrent: int = 2


@lru_cache
def settings() -> Settings:
    return Settings()
