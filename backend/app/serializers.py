"""DRF serializers, one per request body and one per response.

Plain serializers.Serializer only: these describe the API's wire shape, not a model.
The error body is described once (ErrorOut) and reused by every error response.
"""

from rest_framework import serializers


class ErrorOut(serializers.Serializer):
    """The shared shape of every error response."""

    code = serializers.CharField()
    message = serializers.CharField()


class SignupIn(serializers.Serializer):
    """Request body of POST /auth/signup."""

    email = serializers.CharField()
    password = serializers.CharField()


class SignupOut(serializers.Serializer):
    """Response body of POST /auth/signup: the new, already signed-in session.

    Never carries the password, hashed or otherwise.
    """

    email = serializers.EmailField()
    session_token = serializers.CharField()


class LoginIn(serializers.Serializer):
    """Request body of POST /auth/login."""

    email = serializers.CharField()
    password = serializers.CharField()


class LoginOut(serializers.Serializer):
    """Response body of POST /auth/login: the signed-in session.

    Never carries the password, hashed or otherwise.
    """

    email = serializers.EmailField()
    session_token = serializers.CharField()


class LogoutOut(serializers.Serializer):
    """Response body of POST /auth/logout: confirms the session is ended."""

    detail = serializers.CharField()


class AuthMeOut(serializers.Serializer):
    """Response body of GET /auth/me: the signed-in user for the current session."""

    email = serializers.EmailField()


class ShelfOut(serializers.Serializer):
    """A single shelf, as returned by GET /shelves and POST /shelves."""

    id = serializers.IntegerField()
    name = serializers.CharField()


class ShelfListOut(serializers.Serializer):
    """Response body of GET /shelves: the signed-in user's own shelves."""

    shelves = ShelfOut(many=True)


class ShelfCreateIn(serializers.Serializer):
    """Request body of POST /shelves."""

    name = serializers.CharField(allow_blank=True, max_length=100)


class ShelfDeleteOut(serializers.Serializer):
    """Response body of DELETE /shelves/{shelf_id}: confirms the shelf and its books are gone."""

    detail = serializers.CharField()
