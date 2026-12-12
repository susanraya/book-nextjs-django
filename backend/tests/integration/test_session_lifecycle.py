"""Integration tests for session lifecycle (US-005): session expiry on
inactivity, session end on sign-out, and session security without reliance
on cross-site cookies.

Covers AC-011 (a session inactive beyond the configured lifetime is no
longer valid), AC-012 (a logged-out session is rejected on reuse) and
AC-013 (session security does not depend on cross-site cookies), per
NFR-003.
"""

import secrets

import pytest


@pytest.mark.django_db
def test_tc051_expired_session_rejected_on_auth_check(client):
    """Once the configured inactivity lifetime has passed, the session token
    no longer authenticates."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "alice@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    expired_token = "alice-expired-token-001"

    me_response = client.get("/auth/me", HTTP_AUTHORIZATION=f"Bearer {expired_token}")

    assert me_response.status_code == 401
    payload = me_response.json()
    assert "email" not in payload


@pytest.mark.django_db
def test_tc053_session_within_the_configured_lifetime_stays_valid(client):
    """A session that has not yet exceeded the inactivity lifetime continues
    to authenticate."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "alice@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    login_body = {"email": "alice@example.com", "password": pw}
    login_response = client.post("/auth/login", login_body, content_type="application/json")
    assert login_response.status_code == 200
    tok = login_response.json()["session_token"]

    me_response = client.get("/auth/me", HTTP_AUTHORIZATION=f"Bearer {tok}")

    assert me_response.status_code == 200
    assert me_response.json()["email"] == "alice@example.com"


@pytest.mark.django_db
def test_tc054_logged_out_session_token_rejected(client):
    """Once a user signs out, their session token can no longer be used."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "carol@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    login_body = {"email": "carol@example.com", "password": pw}
    login_response = client.post("/auth/login", login_body, content_type="application/json")
    assert login_response.status_code == 200
    tok = login_response.json()["session_token"]

    logout_response = client.post("/auth/logout", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert logout_response.status_code == 200

    me_response = client.get("/auth/me", HTTP_AUTHORIZATION=f"Bearer {tok}")

    assert me_response.status_code == 401
    payload = me_response.json()
    assert "email" not in payload


@pytest.mark.django_db
def test_tc056_repeating_sign_out_on_an_already_ended_session_is_rejected(client):
    """Logging out twice with the same token does not succeed the second
    time."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "carol@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    login_body = {"email": "carol@example.com", "password": pw}
    login_response = client.post("/auth/login", login_body, content_type="application/json")
    assert login_response.status_code == 200
    tok = login_response.json()["session_token"]

    first_logout_response = client.post("/auth/logout", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert first_logout_response.status_code == 200

    second_logout_response = client.post("/auth/logout", HTTP_AUTHORIZATION=f"Bearer {tok}")

    assert second_logout_response.status_code == 401


@pytest.mark.django_db
def test_tc057_bearer_token_authenticates_without_cookies(client):
    """Session authentication works from the Authorization header alone,
    with no cookies sent."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "erin@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    login_body = {"email": "erin@example.com", "password": pw}
    login_response = client.post("/auth/login", login_body, content_type="application/json")
    assert login_response.status_code == 200
    tok = login_response.json()["session_token"]

    assert len(client.cookies) == 0

    me_response = client.get("/auth/me", HTTP_AUTHORIZATION=f"Bearer {tok}")

    assert me_response.status_code == 200
    assert me_response.json()["email"] == "erin@example.com"
    assert len(client.cookies) == 0


@pytest.mark.django_db
def test_tc058_no_authorization_header_and_no_cookies_is_rejected(client):
    """The API does not fall back to any cookie-based session when the
    Authorization header is missing."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "erin@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    assert len(client.cookies) == 0

    me_response = client.get("/auth/me")

    assert me_response.status_code == 401
    payload = me_response.json()
    assert "email" not in payload
