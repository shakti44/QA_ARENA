"""Skill check (/skill-check): a placement quiz whose result is a real starting lesson, kept on this device."""
import re

from playwright.sync_api import expect


def test_skill_check_places_a_beginner_at_lesson_one(watched, base_url):
    watched.goto(base_url + "/skill-check")
    watched.wait_for_load_state("networkidle")
    watched.get_by_role("button", name="Git for Testers").click()
    expect(watched.get_by_text("1 of 3 courses · 6 questions")).to_be_visible()
    watched.get_by_role("button", name="Start the check").click()
    expect(watched.get_by_role("timer")).to_be_visible()
    for i in range(6):
        expect(watched.get_by_text(f"Question {i + 1} of 6")).to_be_visible()
        watched.get_by_role("button", name="I don't know").click()
    expect(watched.get_by_text("Here's where to start")).to_be_visible()
    expect(watched.get_by_text("New to this")).to_be_visible()
    lesson = watched.get_by_role("link", name="Why version control").first
    expect(lesson).to_have_attribute("href", "/learn/git/why-version-control")
    # the result survives a reload and the course list returns on retake
    watched.reload()
    expect(watched.get_by_text("Your starting points")).to_be_visible()
    watched.get_by_role("button", name="Take it again").click()
    expect(watched.get_by_role("button", name="Git for Testers")).to_have_attribute("aria-pressed", "true")
    assert watched.problems == []


def test_skill_check_limits_courses(watched, base_url):
    watched.goto(base_url + "/skill-check")
    watched.wait_for_load_state("networkidle")
    for name in ["Selenium WebDriver", "Playwright", "API Testing"]:
        watched.get_by_role("button", name=re.compile("^" + name + r"\s*\d")).click()
    expect(watched.get_by_role("button", name="Git for Testers")).to_be_disabled()
    assert watched.problems == []
