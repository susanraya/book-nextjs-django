"""Integration tests for US-006 (no password reset or email verification).

Covers AC-014 (no email verification step and no 'forgot password' /
password-reset-by-email flow offered anywhere).
"""

import secrets

import pytest


@pytest.mark.django_db
def test_tc001_signup_is_immediately_usable_for_login_with_no_email_verification_gate(client):
    """A newly signed-up account can log in and be recognized as fully
    active immediately, with no email verification step anywhere in the
    flow."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "noverify.int@example.com", "password": pw}

    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")

    assert signup_response.status_code == 200
    signup_payload = signup_response.json()
    assert "verification" not in signup_payload
    assert "verified" not in signup_payload
    assert "pending" not in signup_payload

    login_body = {"email": "noverify.int@example.com", "password": pw}
    login_response = client.post("/auth/login", login_body, content_type="application/json")

    assert login_response.status_code == 200
    login_payload = login_response.json()
    tok = login_payload["session_token"]
    assert isinstance(tok, str) and tok

    me_response = client.get("/auth/me", HTTP_AUTHORIZATION=f"Bearer {tok}")

    assert me_response.status_code == 200
    me_payload = me_response.json()
    assert me_payload["email"] == "noverify.int@example.com"
    assert "unverified" not in me_payload
    assert "pending" not in me_payload


@pytest.mark.django_db
def test_tc003_no_password_reset_by_email_endpoint_exists_or_is_reachable(client):
    """No endpoint accepts a forgot-password or reset-password-by-email
    request, and the account's original password still works."""
    original_pw = secrets.token_urlsafe(16)
    signup_body = {"email": "noverify.reset@example.com", "password": original_pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    forgot_body = {"email": "noverify.reset@example.com"}
    forgot_response = client.post(
        "/auth/forgot-password", forgot_body, content_type="application/json"
    )

    assert forgot_response.status_code in (404, 405)

    new_pw = secrets.token_urlsafe(16)
    reset_body = {"email": "noverify.reset@example.com", "new_password": new_pw}
    reset_response = client.post(
        "/auth/reset-password", reset_body, content_type="application/json"
    )

    assert reset_response.status_code in (404, 405)

    login_body = {"email": "noverify.reset@example.com", "password": original_pw}
    login_response = client.post("/auth/login", login_body, content_type="application/json")

    assert login_response.status_code == 200
    login_payload = login_response.json()
    tok = login_payload["session_token"]
    assert isinstance(tok, str) and tok
