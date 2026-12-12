"""Integration tests for GET and POST /shelves (US-009).

Covers AC-019 (valid unique name creates and lists a shelf), AC-020
(empty or over-length names are rejected with a validation message) and
AC-021 (duplicate shelf names for the same user are rejected).
"""

import secrets

import pytest


def _sign_up_mia(client):
    """Signs Mia up through the API and returns her session token."""
    pw = secrets.token_urlsafe(16)
    body = {"email": "mia@example.com", "password": pw}
    response = client.post("/auth/signup", body, content_type="application/json")
    assert response.status_code == 200
    return response.json()["session_token"]


@pytest.mark.django_db
def test_tc004_create_shelf_with_valid_unique_name(client):
    """A shelf with a valid, unused name is created and appears in Mia's
    list of shelves."""
    tok = _sign_up_mia(client)

    response = client.post(
        "/shelves",
        {"name": "Fiction"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )

    assert response.status_code == 201
    payload = response.json()
    assert payload["name"] == "Fiction"
    assert payload.get("id")

    list_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {tok}")

    assert list_response.status_code == 200
    names = [shelf.get("name") for shelf in list_response.json()]
    assert "Fiction" in names


@pytest.mark.django_db
def test_tc006_reject_shelf_creation_with_empty_name(client):
    """An empty shelf name is rejected and the response tells Mia to
    provide a valid name of at most 100 characters."""
    tok = _sign_up_mia(client)

    response = client.post(
        "/shelves",
        {"name": ""},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )

    assert response.status_code == 400
    payload = response.json()
    assert "message" in payload

    list_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert list_response.status_code == 200
    assert list_response.json() == []


@pytest.mark.django_db
def test_tc007_reject_shelf_creation_with_name_over_100_characters(client):
    """A shelf name longer than 100 characters is rejected and the response
    tells Mia to provide a valid name of at most 100 characters."""
    tok = _sign_up_mia(client)
    too_long_name = "A" * 101

    response = client.post(
        "/shelves",
        {"name": too_long_name},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )

    assert response.status_code == 400
    payload = response.json()
    assert "message" in payload

    list_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert list_response.status_code == 200
    assert list_response.json() == []


@pytest.mark.django_db
def test_tc010_reject_duplicate_shelf_name(client):
    """Creating a second shelf with a name Mia already uses is rejected
    with a message that the name is taken, and no second shelf is made."""
    tok = _sign_up_mia(client)

    first_response = client.post(
        "/shelves",
        {"name": "Classics"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )
    assert first_response.status_code == 201

    response = client.post(
        "/shelves",
        {"name": "Classics"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )

    assert response.status_code == 409
    payload = response.json()
    assert "message" in payload

    list_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert list_response.status_code == 200
    classics = [shelf for shelf in list_response.json() if shelf.get("name") == "Classics"]
    assert len(classics) == 1
