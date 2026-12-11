"""Sign-in logic for POST /auth/login.

Kept out of the view so it can be unit tested without going through HTTP.

Per AC-006 / NFR-004, a login failure never reveals whether the email is
registered: an unregistered email and a wrong password both raise the same
LoginError with the same generic message.
"""

from __future__ import annotations

from django.contrib.auth.hashers import check_password

from app.auth_service import generate_session_token
from app.errors import SIGN_IN_FAILED, ErrorCode
from app.models import SessionToken, User


class LoginError(Exception):
    """Raised when a login request cannot be fulfilled.

    Always carries SIGN_IN_FAILED: the message never varies with the reason,
    so it cannot be used to tell whether an email is registered.
    """

    def __init__(self, error_code: ErrorCode, message: str | None = None) -> None:
        self.error_code = error_code
        self.message = message or error_code.message
        super().__init__(self.message)


def login(email: object, password: object) -> tuple[User, str]:
    """Verify email/password and start a session.

    Returns the user and a new opaque session token on success. Raises
    LoginError(SIGN_IN_FAILED) on any mismatch: missing fields, an
    unregistered email, or a wrong password all look identical to the caller.
    """
    if not isinstance(email, str) or not email.strip():
        raise LoginError(SIGN_IN_FAILED)
    if not isinstance(password, str) or not password:
        raise LoginError(SIGN_IN_FAILED)

    clean_email = email.strip().lower()

    try:
        user = User.objects.get(email__iexact=clean_email)
    except User.DoesNotExist as exc:
        raise LoginError(SIGN_IN_FAILED) from exc

    if not check_password(password, user.password_hash):
        raise LoginError(SIGN_IN_FAILED)

    token = generate_session_token()
    SessionToken.objects.create(token=token, user=user)
    return user, token
