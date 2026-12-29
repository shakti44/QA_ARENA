"""Challenge write-ups stay locked until a full solve (the unlock itself is covered by backend/tests/test_writeups.py)."""
from playwright.sync_api import expect


def test_writeup_tab_is_locked_when_signed_out(watched, base_url):
    watched.goto(base_url + "/challenges/two-sum")
    watched.get_by_role("button", name="Write-up").click()
    expect(watched.get_by_text("Solve it to unlock the write-up")).to_be_visible()
    expect(watched.get_by_text("Reference solution")).to_have_count(0)
    assert watched.problems == []
