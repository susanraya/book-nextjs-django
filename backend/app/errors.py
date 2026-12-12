"""Error codes the API returns, one constant per error, each with its HTTP status.

Each endpoint's @extend_schema responses map references these by status code; the
error body itself is always ErrorOut (see serializers.py).
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class ErrorCode:
    code: str
    status: int
    message: str


EMAIL_ALREADY_REGISTERED = ErrorCode(
    code="email_already_registered",
    status=409,
    message="This email is already registered.",
)

VALIDATION_ERROR = ErrorCode(
    code="validation_error",
    status=400,
    message="Check the highlighted fields and try again.",
)

SIGN_IN_FAILED = ErrorCode(
    code="sign_in_failed",
    status=401,
    message="Incorrect email or password.",
)

NOT_AUTHENTICATED = ErrorCode(
    code="not_authenticated",
    status=401,
    message="Sign in to continue.",
)

INVALID_SHELF_NAME = ErrorCode(
    code="invalid_shelf_name",
    status=400,
    message="Provide a valid name of at most 100 characters.",
)

SHELF_NAME_TAKEN = ErrorCode(
    code="shelf_name_taken",
    status=409,
    message="You already have a shelf with this name.",
)

SHELF_NOT_FOUND = ErrorCode(
    code="shelf_not_found",
    status=404,
    message="This shelf does not exist.",
)
