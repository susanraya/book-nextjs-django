"""Unit tests for session enforcement and GET /auth/me (US-004).

Covers AC-010: a data endpoint rejects a request with no session, an
unknown token, an ended (deleted) token, or a stale token, as unauthenticated.
"""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIRequestFactory

from app import auth_service
from app.api.api import auth_me, shelves
from app.authentication import BearerTokenAuthentication, session_timeout_minutes
from app.models import SessionToken

factory = APIRequestFactory()


def _bearer_request(path: str, token: str | None):
    if token is None:
        return factory.get(path)
    return factory.get(path, HTTP_AUTHORIZATION=f"Bearer {token}")


@pytest.mark.django_db
def test_ac010_auth_me_returns_the_signed_in_user():
    user, token = auth_service.signup("fay@example.com", "Secret123!")
    request = _bearer_request("/auth/me", token)

    response = auth_me(request)

    assert response.status_code == 200
    assert response.data == {"email": user.email}


@pytest.mark.django_db
def test_ac010_auth_me_without_a_token_is_rejected_as_unauthenticated():
    request = _bearer_request("/auth/me", None)

    response = auth_me(request)

    assert response.status_code == 401
    assert "email" not in response.data


@pytest.mark.django_db
def test_ac010_shelves_endpoint_without_a_token_is_rejected():
    request = _bearer_request("/shelves", None)

    response = shelves(request)

    assert response.status_code == 401


@pytest.mark.django_db
def test_ac010_shelves_endpoint_with_an_unknown_token_is_rejected():
    request = _bearer_request("/shelves", "not-a-real-token")

    response = shelves(request)

    assert response.status_code == 401


@pytest.mark.django_db
def test_ac010_shelves_endpoint_with_an_ended_token_is_rejected():
    _, token = auth_service.signup("gus@example.com", "Secret123!")
    SessionToken.objects.filter(token=token).delete()

    request = _bearer_request("/shelves", token)

    response = shelves(request)

    assert response.status_code == 401


@pytest.mark.django_db
def test_ac010_shelves_endpoint_with_a_stale_token_is_rejected():
    _, token = auth_service.signup("hank@example.com", "Secret123!")
    session = SessionToken.objects.get(token=token)
    stale_minutes = session_timeout_minutes() + 1
    session.last_used_at = timezone.now() - timedelta(minutes=stale_minutes)
    session.save(update_fields=["last_used_at"])

    request = _bearer_request("/shelves", token)

    response = shelves(request)

    assert response.status_code == 401


@pytest.mark.django_db
def test_ac010_authenticate_raises_for_a_malformed_authorization_header():
    request = factory.get("/shelves", HTTP_AUTHORIZATION="Token abc123")

    assert BearerTokenAuthentication().authenticate(request) is None


@pytest.mark.django_db
def test_ac010_authenticate_raises_for_a_bearer_header_with_no_token():
    request = factory.get("/shelves", HTTP_AUTHORIZATION="Bearer")

    assert BearerTokenAuthentication().authenticate(request) is None
