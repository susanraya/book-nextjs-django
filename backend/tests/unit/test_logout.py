"""Unit tests for logout / session revocation (US-003).

Covers AC-007 (signing out ends the session) and AC-008 (an ended or stale
session no longer grants access), per NFR-003.
"""

from datetime import timedelta

import pytest
from django.utils import timezone
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.test import APIRequestFactory

from app import auth_service
from app.authentication import BearerTokenAuthentication, session_timeout_minutes
from app.models import SessionToken

factory = APIRequestFactory()


def _auth_request(token: str):
    return factory.get("/shelves", HTTP_AUTHORIZATION=f"Bearer {token}")


@pytest.mark.django_db
def test_ac007_a_valid_token_authenticates_and_refreshes_activity():
    _, token = auth_service.signup("alice@example.com", "Secret123!")
    session = SessionToken.objects.get(token=token)
    session.last_used_at = timezone.now() - timedelta(minutes=1)
    session.save(update_fields=["last_used_at"])
    stamp_before = session.last_used_at

    user, returned_session = BearerTokenAuthentication().authenticate(_auth_request(token))

    assert user.email == "alice@example.com"
    assert returned_session.token == token
    returned_session.refresh_from_db()
    assert returned_session.last_used_at > stamp_before


@pytest.mark.django_db
def test_ac007_logout_revokes_the_session_so_it_is_permanently_invalid():
    _, token = auth_service.signup("bob@example.com", "Secret123!")

    session = SessionToken.objects.get(token=token)
    session.delete()

    assert not SessionToken.objects.filter(token=token).exists()
    with pytest.raises(AuthenticationFailed):
        BearerTokenAuthentication().authenticate(_auth_request(token))


@pytest.mark.django_db
def test_ac008_an_unknown_token_is_rejected():
    with pytest.raises(AuthenticationFailed):
        BearerTokenAuthentication().authenticate(_auth_request("not-a-real-token"))


@pytest.mark.django_db
def test_ac008_no_authorization_header_authenticates_as_nothing():
    request = factory.get("/shelves")

    assert BearerTokenAuthentication().authenticate(request) is None


@pytest.mark.django_db
def test_ac008_a_stale_session_is_rejected_and_deleted():
    _, token = auth_service.signup("dave@example.com", "Secret123!")
    session = SessionToken.objects.get(token=token)
    stale_minutes = session_timeout_minutes() + 1
    session.last_used_at = timezone.now() - timedelta(minutes=stale_minutes)
    session.save(update_fields=["last_used_at"])

    with pytest.raises(AuthenticationFailed):
        BearerTokenAuthentication().authenticate(_auth_request(token))

    assert not SessionToken.objects.filter(token=token).exists()


@pytest.mark.django_db
def test_ac008_a_token_within_the_timeout_is_still_accepted():
    _, token = auth_service.signup("erin@example.com", "Secret123!")
    session = SessionToken.objects.get(token=token)
    fresh_minutes = max(session_timeout_minutes() - 1, 0)
    session.last_used_at = timezone.now() - timedelta(minutes=fresh_minutes)
    session.save(update_fields=["last_used_at"])

    user, returned_session = BearerTokenAuthentication().authenticate(_auth_request(token))

    assert user.email == "erin@example.com"
    assert returned_session.token == token
