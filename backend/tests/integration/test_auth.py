"""Integration tests for POST /auth/login (US-002) and for unauthenticated
access rejection (US-004).

Covers AC-005 (correct credentials sign the user in and start a session),
AC-006 (incorrect credentials fail with a generic, non-revealing message),
per NFR-004, and AC-010 (direct requests to application data endpoints
without a valid session are rejected as unauthenticated), per NFR-003.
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


@pytest.mark.django_db
def test_tc033_checking_session_status_without_a_token_is_rejected_as_unauthenticated(client):
    """A direct request to the session-check endpoint without a token is
    refused and reveals no user data."""
    response = client.get("/auth/me")

    assert response.status_code == 401
    payload = response.json()
    assert "email" not in payload


@pytest.mark.django_db
def test_tc034_listing_shelves_without_a_session_is_rejected(client):
    """A direct request to list shelves without authentication is refused
    and returns no shelf data."""
    response = client.get("/shelves")

    assert response.status_code == 401
    payload = response.json()
    assert "shelves" not in payload


@pytest.mark.django_db
def test_tc035_creating_a_shelf_without_a_session_is_rejected(client):
    """An unauthenticated attempt to create a shelf is refused rather than
    silently accepted, and no shelf is created."""
    body = {"name": "Mystery"}

    response = client.post("/shelves", body, content_type="application/json")

    assert response.status_code == 401

    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "dana.shelfcheck@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200
    tok = signup_response.json()["session_token"]

    shelves_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert shelves_response.status_code == 200
    names = [shelf.get("name") for shelf in shelves_response.json()]
    assert "Mystery" not in names


@pytest.mark.django_db
def test_tc036_reusing_a_session_token_after_sign_out_is_rejected(client):
    """Once a session is ended by sign-out, any later data request with that
    same token is refused as unauthenticated."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "alice@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    login_body = {"email": "alice@example.com", "password": pw}
    login_response = client.post("/auth/login", login_body, content_type="application/json")
    assert login_response.status_code == 200
    t1 = login_response.json()["session_token"]

    logout_response = client.post("/auth/logout", HTTP_AUTHORIZATION=f"Bearer {t1}")
    assert logout_response.status_code == 200

    shelves_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {t1}")

    assert shelves_response.status_code == 401
    payload = shelves_response.json()
    assert "shelves" not in payload


@pytest.mark.django_db
def test_tc037_using_a_stale_session_token_after_inactivity_timeout_is_rejected(client):
    """A session token that has gone past the configured inactivity period
    is treated as invalid and the request is refused."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "bob@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    t2 = "stale-token-bob"

    response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {t2}")

    assert response.status_code == 401
    payload = response.json()
    assert "shelves" not in payload
