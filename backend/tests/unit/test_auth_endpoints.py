"""Unit tests for POST /auth/logout and GET /auth/me (US-005).

Covers AC-012: signing out revokes the session server-side, and any later
attempt to reuse that same token -- whether to call /auth/me or to log out
again -- is rejected as unauthenticated.
"""

import pytest
from rest_framework.test import APIRequestFactory

from app import auth_service
from app.api.api import auth_logout, auth_me
from app.models import SessionToken

factory = APIRequestFactory()


def _bearer_request(method: str, path: str, token: str):
    request_factory_method = getattr(factory, method)
    return request_factory_method(path, HTTP_AUTHORIZATION=f"Bearer {token}")


def _logout(token: str):
    return auth_logout(_bearer_request("post", "/auth/logout", token))


@pytest.mark.django_db
def test_ac012_logout_revokes_the_session():
    _, token = auth_service.signup("carol@example.com", "Secret123!")

    response = _logout(token)

    assert response.status_code == 200
    assert not SessionToken.objects.filter(token=token).exists()


@pytest.mark.django_db
def test_ac012_reusing_the_token_after_sign_out_is_rejected():
    _, token = auth_service.signup("carol2@example.com", "Secret123!")
    _logout(token)

    response = auth_me(_bearer_request("get", "/auth/me", token))

    assert response.status_code == 401
    assert "email" not in response.data


@pytest.mark.django_db
def test_ac012_logging_out_twice_with_the_same_token_is_rejected():
    _, token = auth_service.signup("carol3@example.com", "Secret123!")
    first = _logout(token)
    assert first.status_code == 200

    second = _logout(token)

    assert second.status_code == 401
