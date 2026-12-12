"""The project's DRF exception handler.

Turns DRF's built-in authentication/permission errors into the same ErrorOut
shape ({"code", "message"}) every other error response uses, with the
NOT_AUTHENTICATED code for anything that boils down to "you are not signed in".
"""

from __future__ import annotations

from rest_framework.exceptions import AuthenticationFailed, NotAuthenticated
from rest_framework.response import Response
from rest_framework.views import exception_handler as _default_exception_handler

from app.errors import NOT_AUTHENTICATED


def exception_handler(exc: Exception, context: dict) -> Response | None:
    response = _default_exception_handler(exc, context)
    if response is not None and isinstance(exc, (AuthenticationFailed, NotAuthenticated)):
        response.data = {"code": NOT_AUTHENTICATED.code, "message": NOT_AUTHENTICATED.message}
        response.status_code = NOT_AUTHENTICATED.status
    return response
