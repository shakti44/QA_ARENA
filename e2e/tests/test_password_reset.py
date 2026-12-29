"""Forgot password (/forgot-password) and set a new password (/reset-password).

The Supabase reset call is stubbed so the tests never send real email.
"""
from playwright.sync_api import expect


def test_sign_in_links_to_forgot_password(watched, base_url):
    watched.goto(base_url + "/login")
    watched.get_by_role("link", name="Forgot password?").click()
    expect(watched).to_have_url(base_url + "/forgot-password")
    expect(watched.get_by_role("heading", name="Forgot your password?")).to_be_visible()
    assert watched.problems == []


def test_forgot_password_asks_supabase_and_confirms(watched, base_url):
    calls = []

    def recover(route):
        calls.append(route.request)
        route.fulfill(status=200, content_type="application/json", body="{}")

    watched.route("**/auth/v1/recover**", recover)
    watched.goto(base_url + "/forgot-password")
    watched.get_by_label("Email").fill("learner@example.com")
    watched.get_by_role("button", name="Send reset link").click()
    expect(watched.get_by_text("Check your inbox")).to_be_visible()
    expect(watched.get_by_text("learner@example.com")).to_be_visible()
    assert len(calls) == 1
    req = calls[0]
    assert "redirect_to=" in req.url and "reset-password" in req.url
    assert req.post_data_json["email"] == "learner@example.com"
    assert watched.problems == []


def test_forgot_password_shows_supabase_errors(watched, base_url):
    watched.route("**/auth/v1/recover**", lambda r: r.fulfill(
        status=429, content_type="application/json",
        body='{"code":429,"error_code":"over_email_send_rate_limit","msg":"email rate limit exceeded"}'))
    watched.goto(base_url + "/forgot-password")
    watched.get_by_label("Email").fill("learner@example.com")
    watched.get_by_role("button", name="Send reset link").click()
    expect(watched.get_by_text("Too many emails have been sent recently")).to_be_visible()


def test_expired_reset_link_offers_a_new_one(watched, base_url):
    watched.goto(base_url + "/reset-password#error=access_denied&error_code=otp_expired"
                 "&error_description=Email+link+is+invalid+or+has+expired")
    expect(watched.get_by_text("This reset link doesn't work")).to_be_visible()
    expect(watched.get_by_text("Email link is invalid or has expired")).to_be_visible()
    expect(watched.get_by_role("link", name="Send a new link")).to_have_attribute("href", "/forgot-password")


def test_reset_page_without_a_link_session_is_refused(watched, base_url):
    watched.goto(base_url + "/reset-password")
    expect(watched.get_by_text("This reset link doesn't work")).to_be_visible(timeout=8000)
    expect(watched.get_by_label("New password")).to_have_count(0)
