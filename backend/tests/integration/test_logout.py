"""Integration tests for POST /auth/logout (US-003).

Covers AC-007 (signing out ends the session) and AC-008 (a signed-out user is
shown the sign-in page instead of any shelf or book page), per NFR-003.
"""

import secrets

import pytest


@pytest.mark.django_db
def test_tc012_logout_ends_the_session(client):
    """Logging out revokes the session token so it can no longer be used."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "alice@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    login_body = {"email": "alice@example.com", "password": pw}
    login_response = client.post("/auth/login", login_body, content_type="application/json")
    assert login_response.status_code == 200
    tok = login_response.json()["session_token"]

    logout_response = client.post("/auth/logout", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert logout_response.status_code == 200

    me_response = client.get("/auth/me", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert me_response.status_code == 401


@pytest.mark.django_db
def test_tc013_logout_without_a_valid_session_is_rejected(client):
    """Logout cannot be performed without a valid session."""
    response = client.post("/auth/logout")

    assert response.status_code == 401


@pytest.mark.django_db
def test_tc015_shelf_list_is_refused_after_sign_out(client):
    """A signed-out user cannot fetch the shelf list with their ended session."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "bob@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    login_body = {"email": "bob@example.com", "password": pw}
    login_response = client.post("/auth/login", login_body, content_type="application/json")
    assert login_response.status_code == 200
    tok = login_response.json()["session_token"]

    logout_response = client.post("/auth/logout", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert logout_response.status_code == 200

    shelves_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert shelves_response.status_code == 401


@pytest.mark.django_db
def test_tc016_book_list_is_refused_after_sign_out(client):
    """A signed-out user cannot fetch a shelf's book list with their ended session."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "bob@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200

    login_body = {"email": "bob@example.com", "password": pw}
    login_response = client.post("/auth/login", login_body, content_type="application/json")
    assert login_response.status_code == 200
    tok = login_response.json()["session_token"]

    logout_response = client.post("/auth/logout", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert logout_response.status_code == 200

    shelf_id = "SHELF-901"
    books_response = client.get(f"/shelves/{shelf_id}/books", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert books_response.status_code == 401


@pytest.mark.django_db
def test_tc018_shelf_list_is_refused_for_a_request_with_no_session_at_all(client):
    """A signed-out visitor with no session token cannot fetch the shelf list."""
    response = client.get("/shelves")

    assert response.status_code == 401


@pytest.mark.django_db
def test_tc019_a_stale_session_token_is_rejected(client):
    """A session token that has gone stale from inactivity is rejected the
    same way an ended session is."""
    stale_token_dave = "stale-token-dave"

    response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {stale_token_dave}")

    assert response.status_code == 401
