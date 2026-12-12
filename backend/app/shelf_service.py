"""Shelf creation and listing logic for GET/POST /shelves.

Kept out of the view so it can be unit tested without going through HTTP.
"""

from __future__ import annotations

from app.errors import SHELF_NAME_TAKEN, ErrorCode
from app.errors import VALIDATION_ERROR as _VALIDATION_ERROR
from app.models import Shelf, User

_MAX_NAME_LENGTH = 100


class ShelfError(Exception):
    """Raised when a shelf request cannot be fulfilled.

    Carries the error code (and HTTP status) the view should return, plus a
    message tailored to what went wrong.
    """

    def __init__(self, error_code: ErrorCode, message: str | None = None) -> None:
        self.error_code = error_code
        self.message = message or error_code.message
        super().__init__(self.message)


def _clean_name(name: object) -> str:
    if not isinstance(name, str):
        raise ShelfError(_VALIDATION_ERROR)
    candidate = name.strip()
    if not candidate or len(candidate) > _MAX_NAME_LENGTH:
        raise ShelfError(_VALIDATION_ERROR)
    return candidate


def list_shelves(user: User) -> list[Shelf]:
    """The signed-in user's own shelves only."""
    return list(Shelf.objects.filter(user=user).order_by("id"))


def create_shelf(user: User, name: object) -> Shelf:
    """Create a shelf with a non-empty name up to 100 chars, unique for the user.

    Raises ShelfError(VALIDATION_ERROR) for an empty or too-long name, and
    ShelfError(SHELF_NAME_TAKEN) when the user already has a shelf with that
    name (case-insensitively).
    """
    clean_name = _clean_name(name)

    if Shelf.objects.filter(user=user, name__iexact=clean_name).exists():
        raise ShelfError(SHELF_NAME_TAKEN)

    return Shelf.objects.create(user=user, name=clean_name)
