"""Integration tests for DELETE /shelves/{shelf_id} (US-011).

Covers AC-025 (deleting a shelf removes it and all its books from the
account) and AC-026 (a deleted shelf no longer appears in the shelf list).
"""

import secrets

import pytest


@pytest.mark.django_db
def test_tc026_deleting_a_shelf_removes_the_shelf_and_all_its_books(client):
    """Deleting a shelf that contains books removes the shelf and makes its
    books inaccessible."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "alice@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200
    tok = signup_response.json()["session_token"]

    shelf_response = client.post(
        "/shelves",
        {"name": "Sci-Fi"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )
    assert shelf_response.status_code == 201
    shelf_id = shelf_response.json()["id"]

    first_book_response = client.post(
        f"/shelves/{shelf_id}/books",
        {"title": "Dune", "author": "Frank Herbert"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )
    assert first_book_response.status_code in (200, 201)

    second_book_response = client.post(
        f"/shelves/{shelf_id}/books",
        {"title": "Foundation", "author": "Isaac Asimov"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )
    assert second_book_response.status_code in (200, 201)

    delete_response = client.delete(f"/shelves/{shelf_id}", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert delete_response.status_code == 200

    list_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert list_response.status_code == 200
    names = [shelf.get("name") for shelf in list_response.json()]
    assert "Sci-Fi" not in names

    books_response = client.get(f"/shelves/{shelf_id}/books", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert books_response.status_code == 404


@pytest.mark.django_db
def test_tc028_deleting_another_users_shelf_is_rejected(client):
    """A user cannot delete a shelf they do not own, and the owner's shelf
    remains intact."""
    carol_pw = secrets.token_urlsafe(16)
    carol_signup_body = {"email": "carol@example.com", "password": carol_pw}
    carol_signup_response = client.post(
        "/auth/signup", carol_signup_body, content_type="application/json"
    )
    assert carol_signup_response.status_code == 200
    carol_tok = carol_signup_response.json()["session_token"]

    shelf_response = client.post(
        "/shelves",
        {"name": "Carol's Shelf"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {carol_tok}",
    )
    assert shelf_response.status_code == 201
    shelf_id = shelf_response.json()["id"]

    dave_pw = secrets.token_urlsafe(16)
    dave_signup_body = {"email": "dave@example.com", "password": dave_pw}
    dave_signup_response = client.post(
        "/auth/signup", dave_signup_body, content_type="application/json"
    )
    assert dave_signup_response.status_code == 200
    dave_tok = dave_signup_response.json()["session_token"]

    delete_response = client.delete(f"/shelves/{shelf_id}", HTTP_AUTHORIZATION=f"Bearer {dave_tok}")
    assert delete_response.status_code == 404

    carol_login_body = {"email": "carol@example.com", "password": carol_pw}
    carol_login_response = client.post(
        "/auth/login", carol_login_body, content_type="application/json"
    )
    assert carol_login_response.status_code == 200
    carol_tok_again = carol_login_response.json()["session_token"]

    list_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {carol_tok_again}")
    assert list_response.status_code == 200
    names = [shelf.get("name") for shelf in list_response.json()]
    assert "Carol's Shelf" in names


@pytest.mark.django_db
def test_tc029_shelf_list_excludes_a_deleted_shelf(client):
    """After deleting a shelf, the shelves list no longer includes it, while
    other shelves remain."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "erin@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200
    tok = signup_response.json()["session_token"]

    cookbooks_response = client.post(
        "/shelves",
        {"name": "Cookbooks"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )
    assert cookbooks_response.status_code == 201
    cookbooks_id = cookbooks_response.json()["id"]

    travel_response = client.post(
        "/shelves",
        {"name": "Travel"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )
    assert travel_response.status_code == 201

    delete_response = client.delete(f"/shelves/{cookbooks_id}", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert delete_response.status_code == 200

    list_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert list_response.status_code == 200
    names = [shelf.get("name") for shelf in list_response.json()]
    assert "Cookbooks" not in names
    assert "Travel" in names


@pytest.mark.django_db
def test_tc031_deleting_an_already_deleted_shelf_fails_and_list_stays_correct(client):
    """Deleting a shelf a second time is rejected and the shelf remains
    absent from the list."""
    pw = secrets.token_urlsafe(16)
    signup_body = {"email": "gina@example.com", "password": pw}
    signup_response = client.post("/auth/signup", signup_body, content_type="application/json")
    assert signup_response.status_code == 200
    tok = signup_response.json()["session_token"]

    shelf_response = client.post(
        "/shelves",
        {"name": "Poetry"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Bearer {tok}",
    )
    assert shelf_response.status_code == 201
    shelf_id = shelf_response.json()["id"]

    first_delete_response = client.delete(
        f"/shelves/{shelf_id}", HTTP_AUTHORIZATION=f"Bearer {tok}"
    )
    assert first_delete_response.status_code == 200

    second_delete_response = client.delete(
        f"/shelves/{shelf_id}", HTTP_AUTHORIZATION=f"Bearer {tok}"
    )
    assert second_delete_response.status_code == 404

    list_response = client.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {tok}")
    assert list_response.status_code == 200
    names = [shelf.get("name") for shelf in list_response.json()]
    assert "Poetry" not in names
