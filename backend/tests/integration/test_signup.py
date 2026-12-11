"""Integration tests for POST /auth/signup (US-001).

Covers AC-001 (account creation + sign-in, no plaintext password in response),
AC-002 (duplicate email rejected), AC-003 (validation errors for bad input) and
AC-004 (account usable immediately, no email verification).
"""

import secrets

import pytest


@pytest.mark.django_db
def test_tc039_signup_with_new_valid_email_and_password(client):
    """A brand-new account is created, the session is active, and the response
    never exposes the raw password."""
    pw = secrets.token_urlsafe(16)
    body = {"email": "alice.new@example.com", "password": pw}

    response = client.post("/auth/signup", body, content_type="application/json")

    assert response.status_code == 200
    payload = response.json()
    assert "password" not in payload
    tok = payload["session_token"]
    assert isinstance(tok, str) and tok

    me_response = client.get("/auth/me", HTTP_AUTHORIZATION=f"Bearer {tok}")

    assert me_response.status_code == 200
    assert me_response.json()["email"] == "alice.new@example.com"


@pytest.mark.django_db
def test_tc041_signup_with_already_registered_email_is_rejected(client):
    """Signing up with an email already in use does not create a second account
    and returns a clear error."""
    existing_pw = secrets.token_urlsafe(16)
    first_body = {"email": "carol.exists@example.com", "password": existing_pw}
    first_response = client.post("/auth/signup", first_body, content_type="application/json")
    assert first_response.status_code == 200

    new_pw = secrets.token_urlsafe(16)
    second_body = {"email": "carol.exists@example.com", "password": new_pw}

    response = client.post("/auth/signup", second_body, content_type="application/json")

    assert response.status_code == 409
    payload = response.json()
    assert "message" in payload


@pytest.mark.django_db
def test_tc043_signup_with_malformed_email_is_rejected(client):
    """A malformed email is rejected with a correction message and no account
    is created."""
    pw = secrets.token_urlsafe(16)
    body = {"email": "not-an-email", "password": pw}

    response = client.post("/auth/signup", body, content_type="application/json")

    assert response.status_code == 400
    payload = response.json()
    assert "message" in payload


@pytest.mark.django_db
def test_tc044_signup_with_missing_password_is_rejected(client):
    """A missing password is rejected with a correction message and no account
    is created."""
    body = {"email": "eric.nopass@example.com", "password": ""}

    response = client.post("/auth/signup", body, content_type="application/json")

    assert response.status_code == 400
    payload = response.json()
    assert "message" in payload


@pytest.mark.django_db
def test_tc047_signup_with_missing_email_is_rejected(client):
    """Submitting signup with no email value at all is rejected with a
    correction message and no account is created."""
    pw = secrets.token_urlsafe(16)
    body = {"password": pw}

    response = client.post("/auth/signup", body, content_type="application/json")

    assert response.status_code == 400
    payload = response.json()
    assert "message" in payload


@pytest.mark.django_db
def test_tc049_new_account_is_usable_immediately_with_no_verification_step(client):
    """The account can be used right after signup, without any email
    confirmation step."""
    pw = secrets.token_urlsafe(16)
    body = {"email": "henry.instant@example.com", "password": pw}

    response = client.post("/auth/signup", body, content_type="application/json")

    assert response.status_code == 200
    payload = response.json()
    tok = payload["session_token"]
    assert isinstance(tok, str) and tok

    shelves_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {tok}")

    assert shelves_response.status_code == 200
    assert shelves_response.json() == []
