"""Account creation and session logic for POST /auth/signup.

Kept out of the view so it can be unit tested without going through HTTP.
"""

from __future__ import annotations

import secrets

from django.contrib.auth.hashers import make_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.validators import validate_email
from django.db import transaction

from app.errors import EMAIL_ALREADY_REGISTERED, ErrorCode
from app.errors import VALIDATION_ERROR as _VALIDATION_ERROR
from app.models import SessionToken, User

# Session tokens are opaque and unguessable; 32 random bytes, urlsafe-encoded.
_TOKEN_BYTES = 32


class SignupError(Exception):
    """Raised when a signup request cannot be fulfilled.

    Carries the error code (and HTTP status) the view should return, plus a
    message tailored to what went wrong.
    """

    def __init__(self, error_code: ErrorCode, message: str | None = None) -> None:
        self.error_code = error_code
        self.message = message or error_code.message
        super().__init__(self.message)


def generate_session_token() -> str:
    """A new opaque, unguessable bearer token."""
    return secrets.token_urlsafe(_TOKEN_BYTES)


def _clean_email(email: object) -> str:
    if not isinstance(email, str) or not email.strip():
        raise SignupError(_VALIDATION_ERROR, "An email is required.")
    candidate = email.strip()
    try:
        validate_email(candidate)
    except DjangoValidationError as exc:
        raise SignupError(_VALIDATION_ERROR, "Enter a valid email address.") from exc
    return candidate.lower()


def _clean_password(password: object) -> str:
    if not isinstance(password, str) or not password:
        raise SignupError(_VALIDATION_ERROR, "A password is required.")
    return password


@transaction.atomic
def signup(email: object, password: object) -> tuple[User, str]:
    """Create an account and sign it in immediately.

    Validates the email and password, rejects an already-registered email, hashes
    the password (never stores it readable), and issues a session token. No email
    verification step exists: the account is usable the moment this returns.
    """
    clean_email = _clean_email(email)
    clean_password = _clean_password(password)

    if User.objects.filter(email__iexact=clean_email).exists():
        raise SignupError(EMAIL_ALREADY_REGISTERED)

    user = User.objects.create(
        email=clean_email,
        password_hash=make_password(clean_password),
    )
    token = generate_session_token()
    SessionToken.objects.create(token=token, user=user)
    return user, token
