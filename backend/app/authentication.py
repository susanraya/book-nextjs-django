"""Bearer-token authentication shared by every protected endpoint.

Looks the token up in session_tokens, rejects a missing or unknown one, and
rejects one that has gone stale from inactivity (NFR-003) the same way: both
cases surface to the view as "not authenticated". A live token's activity
stamp is refreshed on every call that uses it.
"""

from __future__ import annotations

from datetime import timedelta

from django.conf import settings
from django.utils import timezone
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.request import Request

from app.models import SessionToken, User

_DEFAULT_TIMEOUT_MINUTES = 30


def session_timeout_minutes() -> int:
    """The configured period of inactivity after which a session goes stale."""
    raw = getattr(settings, "SESSION_TIMEOUT_MINUTES", _DEFAULT_TIMEOUT_MINUTES)
    try:
        return int(raw)
    except (TypeError, ValueError):
        return _DEFAULT_TIMEOUT_MINUTES


class BearerTokenAuthentication(BaseAuthentication):
    """Authenticates requests carrying `Authorization: Bearer <session_token>`."""

    keyword = "Bearer"

    def authenticate(self, request: Request) -> tuple[User, SessionToken] | None:
        header = request.headers.get("Authorization", "")
        parts = header.split()
        if not parts:
            return None
        if len(parts) != 2 or parts[0] != self.keyword:
            return None

        token_value = parts[1]
        try:
            session = SessionToken.objects.select_related("user").get(token=token_value)
        except SessionToken.DoesNotExist as exc:
            raise AuthenticationFailed("Sign in to continue.") from exc

        if timezone.now() - session.last_used_at > timedelta(minutes=session_timeout_minutes()):
            session.delete()
            raise AuthenticationFailed("Sign in to continue.")

        session.last_used_at = timezone.now()
        session.save(update_fields=["last_used_at"])
        return session.user, session

    def authenticate_header(self, request: Request) -> str:
        return self.keyword
