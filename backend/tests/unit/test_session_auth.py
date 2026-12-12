"""Unit tests for session expiry and header-only authentication (US-005).

Covers AC-011 (a session goes stale after the configured inactivity lifetime
and must be renewed by signing in again) and AC-013 (session security relies
only on the Authorization header, never on cross-site cookies).
"""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.test import APIRequestFactory

from app import auth_service
from app.api.api import auth_me
from app.authentication import session_timeout_minutes
from app.models import SessionToken

factory = APIRequestFactory()


def _bearer_request(token: str | None):
    if token is None:
        return factory.get("/auth/me")
    return factory.get("/auth/me", HTTP_AUTHORIZATION=f"Bearer {token}")


@pytest.mark.django_db
def test_ac011_rejects_a_session_past_the_inactivity_lifetime():
    user, token = auth_service.signup("alice@example.com", "Secret123!")
    session = SessionToken.objects.get(token=token)
    stale_minutes = session_timeout_minutes() + 1
    session.last_used_at = timezone.now() - timedelta(minutes=stale_minutes)
    session.save(update_fields=["last_used_at"])

    response = auth_me(_bearer_request(token))

    assert response.status_code == 401
    assert not SessionToken.objects.filter(token=token).exists()


@pytest.mark.django_db
def test_ac011_accepts_a_session_within_the_inactivity_lifetime():
    user, token = auth_service.signup("alice2@example.com", "Secret123!")
    session = SessionToken.objects.get(token=token)
    fresh_minutes = max(session_timeout_minutes() - 1, 0)
    session.last_used_at = timezone.now() - timedelta(minutes=fresh_minutes)
    session.save(update_fields=["last_used_at"])

    response = auth_me(_bearer_request(token))

    assert response.status_code == 200
    assert response.data == {"email": user.email}


@pytest.mark.django_db
def test_ac013_authenticates_from_the_authorization_header_alone():
    user, token = auth_service.signup("erin@example.com", "Secret123!")

    request = _bearer_request(token)
    # No cookie is attached anywhere: the header is the only credential sent.
    assert not request.META.get("HTTP_COOKIE")

    response = auth_me(request)

    assert response.status_code == 200
    assert response.data == {"email": user.email}


@pytest.mark.django_db
def test_ac013_no_authorization_header_and_no_cookies_is_rejected():
    request = _bearer_request(None)
    assert not request.META.get("HTTP_COOKIE")

    response = auth_me(request)

    assert response.status_code == 401
    assert "email" not in response.data
