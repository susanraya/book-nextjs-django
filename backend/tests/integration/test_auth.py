"""Integration tests for POST /auth/login (US-002).

Covers AC-005 (correct credentials sign the user in and start a session) and
AC-006 (incorrect credentials fail with a generic, non-revealing message),
per NFR-004.
"""

import secrets

import pytest


@pytest.mark.django_db
def test_tc020_successful_login_returns_a_session_token(client):
    """Correct credentials sign the user in, a session token is returned, and
    that token identifies the user as signed in."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "alice@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    login_body = {"email": "alice@example.com", "password": pw}
    response = client.post("/auth/login", login_body, content_type="application/json")

    assert response.status_code == 200
    payload = response.json()
    tok = payload["session_token"]
    assert isinstance(tok, str) and tok

    me_response = client.get("/auth/me", HTTP_AUTHORIZATION=f"Bearer {tok}")

    assert me_response.status_code == 200
    assert me_response.json()["email"] == "alice@example.com"


@pytest.mark.django_db
def test_tc022_login_with_unregistered_email_fails_generically(client):
    """Logging in with an email that has no account fails without revealing
    the email is unregistered."""
    pw = secrets.token_urlsafe(16)
    body = {"email": "ghost@example.com", "password": pw}

    response = client.post("/auth/login", body, content_type="application/json")

    assert response.status_code == 401
    payload = response.json()
    assert "message" in payload
    assert "session_token" not in payload


@pytest.mark.django_db
def test_tc023_failure_message_is_identical_for_wrong_password_and_unregistered_email(client):
    """The sign-in failure message does not differ based on whether the email
    is registered, per NFR-004."""
    registered_pw = secrets.token_urlsafe(16)
    signup_body = {"email": "bob@example.com", "password": registered_pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    wrong_pw = secrets.token_urlsafe(16)
    first_body = {"email": "bob@example.com", "password": wrong_pw}
    first_response = client.post("/auth/login", first_body, content_type="application/json")

    assert first_response.status_code == 401
    first_payload = first_response.json()
    assert "message" in first_payload
    assert "session_token" not in first_payload

    other_wrong_pw = secrets.token_urlsafe(16)
    second_body = {"email": "ghost2@example.com", "password": other_wrong_pw}
    second_response = client.post("/auth/login", second_body, content_type="application/json")

    assert second_response.status_code == 401
    second_payload = second_response.json()
    assert "message" in second_payload
    assert "session_token" not in second_payload
    assert second_payload["message"] == first_payload["message"]
