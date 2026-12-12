"""Views for API.

Endpoints the approved API spec declares without naming a component that owns them.

Every view is a stub returning a placeholder. The shape comes from the approved
API spec; the behaviour does not exist yet.
"""

from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.response import Response

from app import auth, auth_service, shelf_service
from app.authentication import BearerTokenAuthentication
from app.serializers import (
    AuthMeOut,
    ErrorOut,
    LoginIn,
    LoginOut,
    LogoutOut,
    ShelfCreateIn,
    ShelfDeleteOut,
    ShelfListOut,
    ShelfOut,
    SignupIn,
    SignupOut,
)
from app.stubs import not_implemented


@extend_schema(
    methods=["POST"],
    operation_id="post_auth_signup",
    request=SignupIn,
    responses={200: SignupOut, 400: ErrorOut, 409: ErrorOut},
)
@api_view(["POST"])
def auth_signup(request: Request) -> Response:
    """POST: Create an account with email and password, then sign in. Rejects malformed/missing email, missing password, and already-registered email."""
    payload = request.data if isinstance(request.data, dict) else {}
    serializer = SignupIn(data=payload)
    serializer.is_valid()

    try:
        user, token = auth_service.signup(payload.get("email"), payload.get("password"))
    except auth_service.SignupError as exc:
        error = ErrorOut(data={"code": exc.error_code.code, "message": exc.message})
        error.is_valid()
        return Response(error.data, status=exc.error_code.status)

    out = SignupOut(data={"email": user.email, "session_token": token})
    out.is_valid()
    return Response(out.data, status=200)


@extend_schema(
    methods=["POST"],
    operation_id="post_auth_login",
    request=LoginIn,
    responses={200: LoginOut, 401: ErrorOut},
)
@api_view(["POST"])
def auth_login(request: Request) -> Response:
    """POST: Sign in with email and password; returns an opaque session token in the body. Failure message does not reveal whether the email exists."""
    payload = request.data if isinstance(request.data, dict) else {}
    serializer = LoginIn(data=payload)
    serializer.is_valid()

    try:
        user, token = auth.login(payload.get("email"), payload.get("password"))
    except auth.LoginError as exc:
        error = ErrorOut(data={"code": exc.error_code.code, "message": exc.message})
        error.is_valid()
        return Response(error.data, status=exc.error_code.status)

    out = LoginOut(data={"email": user.email, "session_token": token})
    out.is_valid()
    return Response(out.data, status=200)


@extend_schema(
    methods=["POST"],
    operation_id="post_auth_logout",
    request=None,
    responses={200: LogoutOut, 401: ErrorOut},
)
@api_view(["POST"])
@authentication_classes([BearerTokenAuthentication])
@permission_classes([IsAuthenticated])
def auth_logout(request: Request) -> Response:
    """POST: End the current session by revoking the bearer token server-side."""
    session = request.auth
    session.delete()
    out = LogoutOut(data={"detail": "Signed out."})
    out.is_valid()
    return Response(out.data, status=200)


@extend_schema(
    methods=["GET"],
    operation_id="get_auth_me",
    request=None,
    responses={200: AuthMeOut, 401: ErrorOut},
)
@api_view(["GET"])
@authentication_classes([BearerTokenAuthentication])
@permission_classes([IsAuthenticated])
def auth_me(request: Request) -> Response:
    """GET: Return the signed-in user; used by the frontend to confirm a valid session."""
    out = AuthMeOut(data={"email": request.user.email})
    out.is_valid()
    return Response(out.data, status=200)


@extend_schema(
    methods=["GET"],
    operation_id="get_shelves",
    request=None,
    responses={200: ShelfListOut, 401: ErrorOut},
)
@extend_schema(
    methods=["POST"],
    operation_id="post_shelves",
    request=ShelfCreateIn,
    responses={201: ShelfOut, 400: ErrorOut, 401: ErrorOut, 409: ErrorOut},
)
@api_view(["GET", "POST"])
@authentication_classes([BearerTokenAuthentication])
@permission_classes([IsAuthenticated])
def shelves(request: Request) -> Response:
    """GET: List the signed-in user's shelves only. POST: Create a shelf with a non-empty name up to 100 chars, unique for the user."""
    if request.method == "POST":
        payload = request.data if isinstance(request.data, dict) else {}
        serializer = ShelfCreateIn(data=payload)
        serializer.is_valid()

        try:
            shelf = shelf_service.create_shelf(request.user, payload.get("name"))
        except shelf_service.ShelfError as exc:
            error = ErrorOut(data={"code": exc.error_code.code, "message": exc.message})
            error.is_valid()
            return Response(error.data, status=exc.error_code.status)

        out = ShelfOut(data={"id": shelf.id, "name": shelf.name})
        out.is_valid()
        return Response(out.data, status=201)

    shelf_list = shelf_service.list_shelves(request.user)
    out = ShelfListOut(
        data={"shelves": [{"id": shelf.id, "name": shelf.name} for shelf in shelf_list]}
    )
    out.is_valid()
    return Response(out.data, status=200)


@extend_schema(
    methods=["PATCH"],
    operation_id="patch_shelves_by_shelf_id",
    request=OpenApiTypes.OBJECT,
    responses=OpenApiTypes.OBJECT,
)
@extend_schema(
    methods=["DELETE"],
    operation_id="delete_shelves_by_shelf_id",
    request=None,
    responses={200: ShelfDeleteOut, 401: ErrorOut, 404: ErrorOut},
)
@api_view(["PATCH", "DELETE"])
@authentication_classes([BearerTokenAuthentication])
@permission_classes([IsAuthenticated])
def shelves_by_shelf_id(request: Request, shelf_id: str) -> Response:
    """PATCH: Rename a shelf owned by the user under the same name rules. DELETE: Delete a shelf owned by the user and all books it contains."""
    if request.method == "DELETE":
        try:
            shelf_service.delete_shelf(request.user, shelf_id)
        except shelf_service.ShelfError as exc:
            error = ErrorOut(data={"code": exc.error_code.code, "message": exc.message})
            error.is_valid()
            return Response(error.data, status=exc.error_code.status)

        out = ShelfDeleteOut(data={"detail": "Shelf deleted."})
        out.is_valid()
        return Response(out.data, status=200)

    return Response(not_implemented(request, "/shelves/{shelf_id}"))


@extend_schema(
    methods=["GET"], operation_id="get_shelves_by_shelf_id_books", responses=OpenApiTypes.OBJECT
)
@extend_schema(
    methods=["POST"],
    operation_id="post_shelves_by_shelf_id_books",
    request=OpenApiTypes.OBJECT,
    responses=OpenApiTypes.OBJECT,
)
@api_view(["GET", "POST"])
@authentication_classes([BearerTokenAuthentication])
@permission_classes([IsAuthenticated])
def shelves_by_shelf_id_books(request: Request, shelf_id: str) -> Response:
    """GET: List the shelf's books newest-first with title, author and read status. 404 if the shelf is not the user's. POST: Add a book with required title and author (defaults to not-read). Rejects a full shelf with 'shelf is full'."""
    return Response(not_implemented(request, "/shelves/{shelf_id}/books"))


@extend_schema(
    methods=["PATCH"],
    operation_id="patch_books_by_book_id",
    request=OpenApiTypes.OBJECT,
    responses=OpenApiTypes.OBJECT,
)
@extend_schema(
    methods=["DELETE"], operation_id="delete_books_by_book_id", responses=OpenApiTypes.OBJECT
)
@api_view(["PATCH", "DELETE"])
@authentication_classes([BearerTokenAuthentication])
@permission_classes([IsAuthenticated])
def books_by_book_id(request: Request, book_id: str) -> Response:
    """PATCH: Edit a book's title/author (both must stay non-empty) and/or toggle is_read. 404 if not the user's book. DELETE: Delete a book owned by the user."""
    return Response(not_implemented(request, "/books/{book_id}"))
